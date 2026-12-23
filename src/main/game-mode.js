// === Game mode: the main-process half ========================================
//
// While a game runs, Vex gets out of its way. The renderer decides WHEN (the
// user's choice, js/game-session.js); this file holds the two things only main
// can do:
//
//   Notice a game by its process name. The full-screen watch (game-watch.js)
//   sees a game that has the screen; this sees one the user NAMED in Settings,
//   whether it is full screen or not. It reads the list of running program
//   names — what Task Manager shows — and nothing else: it never opens, reads,
//   attaches to or touches the game's process.
//
//   Lower Vex's own appetite. Vex's page processes (and its graphics process)
//   are set to "below normal" priority for the length of the game and put back
//   exactly as they were when it ends. Only Vex's own processes: that is the
//   OS call every program may make on itself. A page that is playing sound is
//   left at its normal priority, so music never stutters.
//
// Everything here lives in memory. Nothing is written to disk, so a crash or a
// forced close leaves nothing to undo — a new Vex process starts at Windows'
// default priority, and a fresh session starts with no holds.

const MISSES_TO_END = 2;         // polls without the game before it counts as over
const LOWERED_TYPES = new Set(['Tab', 'GPU']);

// "C:\Games\Foo\FooClient.EXE", "fooclient.exe" and "FooClient" are one name.
function normalizeExe(value) {
  return String(value || '').trim().toLowerCase().replace(/^.*[\\/]/, '').replace(/\.exe$/, '');
}

// `tasklist /FO CSV /NH` lines look like: "Code.exe","1234","Console","1","50,000 K"
function parseTasklist(csv) {
  const names = new Set();
  for (const line of String(csv || '').split(/\r?\n/)) {
    const m = /^"([^"]+)"/.exec(line);
    if (m) names.add(normalizeExe(m[1]));
  }
  return names;
}

// -> Promise<Set<string>> of the running program names. Vex's own helper (game-watch.js, "names") gives them in under a
// tenth of a second. tasklist.exe, used when there is no helper, took 93 s on a busy PC with 480 programs (2026-12-23),
// so the game was never noticed. `spawn` starts it off the main thread (spawn-thread.js): this runs every 10 s.
// A helper that will not run (an antivirus took it away after it was built) must not leave the games unnoticed: tasklist is asked instead.
function runningPrograms({ spawn, helper, tasklist, timeoutMs = 15000, log = () => {} }) {
  if (helper) return askPrograms({ spawn, helper, timeoutMs }).catch((err) => { log('[GameMode] the helper failed, asking tasklist: ' + err.message); return askPrograms({ spawn, tasklist, timeoutMs }); });
  return askPrograms({ spawn, tasklist, timeoutMs });
}
function askPrograms({ spawn, helper, tasklist, timeoutMs }) {
  return new Promise((resolve, reject) => {
    const child = spawn(helper || tasklist, helper ? ['names'] : ['/FO', 'CSV', '/NH'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
    let out = '';
    const late = setTimeout(() => { child.kill(); reject(new Error('no answer within ' + timeoutMs / 1000 + ' s')); }, timeoutMs);
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (d) => { out += d; });
    child.on('error', (err) => { clearTimeout(late); reject(err); });
    child.on('exit', (code) => {
      clearTimeout(late);
      if (code !== 0) reject(new Error('ended with code ' + code));
      else resolve(helper ? new Set(out.split(/\r?\n/).map(normalizeExe).filter(Boolean)) : parseTasklist(out));
    });
  });
}

function cleanGames(list) {
  if (!Array.isArray(list)) throw new Error('The game list must be a list');
  const out = [];
  for (const g of list) {
    if (!g || typeof g !== 'object') throw new Error('Each game needs a name and a program name');
    const exe = normalizeExe(g.exe);
    if (!exe) throw new Error('A game in the list has no program name');
    // A launcher (Steam, Epic ...) is watched for by name like a game, but is not a game:
    // it starts only the pre-launch warm-down (js/game-warmdown.js).
    out.push({ id: String(g.id || exe), name: String(g.name || exe), exe, ...(g.launcher === true ? { launcher: true } : {}) });
  }
  return out;
}

// → { setGames, start, stop, poll, state }
//   list()      → Promise<Set<string>> of normalized running program names
//   onChange    → called with { game, app, id } when a listed game starts or ends
function createProcessWatch({ list, onChange, intervalMs = 10000, setTimer = setTimeout, clearTimer = clearTimeout, log = () => {} }) {
  if (typeof list !== 'function') throw new TypeError('createProcessWatch: list is required');
  let games = [];
  let timer = null;
  let running = false;          // between start() and stop()
  let polling = null;
  let misses = 0;
  let current = { game: false, app: '', id: '' };

  const idle = (lhit) => (lhit ? { game: false, app: '', id: '', launcher: true, launcherApp: lhit.name } : { game: false, app: '', id: '' });

  function publish(next) {
    const changed = next.game !== current.game || next.id !== current.id || !!next.launcher !== !!current.launcher || (next.launcherApp || '') !== (current.launcherApp || '');
    current = next;
    if (changed && typeof onChange === 'function') {
      try { onChange({ ...current }); } catch (err) { log('[GameMode] listener failed: ' + err.message); }
    }
  }

  async function pollOnce() {
    if (!games.length) { misses = 0; publish({ game: false, app: '', id: '' }); return current; }
    let names;
    try { names = await list(); }
    catch (err) { log('[GameMode] could not read the running programs: ' + err.message); return current; }   // state unknown: keep what it was
    // A launcher is not a game: a game that is running wins, and a launcher only
    // says "a launcher is open" next to it. Same list, same poll: no new process reading.
    const hit = games.find(g => !g.launcher && names.has(g.exe));
    const lhit = games.find(g => g.launcher && names.has(g.exe));
    if (hit) { misses = 0; publish({ game: true, app: hit.name, id: hit.id, ...(lhit ? { launcher: true, launcherApp: lhit.name } : {}) }); }
    else if (current.game) { if (++misses >= MISSES_TO_END) { misses = 0; publish(idle(lhit)); } }
    else publish(idle(lhit));
    return current;
  }

  function poll() {
    if (polling) return polling;
    polling = pollOnce().finally(() => { polling = null; });
    return polling;
  }

  function arm() {
    if (timer) clearTimer(timer);
    timer = null;
    if (!running || !games.length) return;
    timer = setTimer(async () => { timer = null; await poll(); arm(); }, intervalMs);
    if (timer && typeof timer.unref === 'function') timer.unref();
  }

  return {
    // Replacing the list re-checks at once: a game added while it is running
    // is noticed now, not ten seconds from now.
    setGames(next) {
      games = cleanGames(next);
      if (running) poll().then(arm).catch((err) => log('[GameMode] ' + err.message));
      return games.length;
    },
    start() { if (running) return poll(); running = true; return poll().then(() => { arm(); return current; }); },
    stop() {
      running = false;
      if (timer) clearTimer(timer);
      timer = null;
      misses = 0;
      publish({ game: false, app: '', id: '' });
    },
    poll,
    state: () => ({ ...current }),
    games: () => games.map(g => ({ ...g })),
  };
}

// → { begin, end, rescan, active, held, state }
//   os           { setPriority(pid, level), getPriority(pid), constants.priority }
//   processes()  → [{ pid, type }]   (app.getAppMetrics())
//   audiblePids()→ Set<number>       pages playing sound right now
function createGameModeSession({ os, processes, audiblePids = () => new Set(), ownPid = process.pid, rescanMs = 20000, setTimer = setTimeout, clearTimer = clearTimeout, log = () => {} }) {
  for (const k of ['setPriority', 'getPriority']) if (typeof os[k] !== 'function') throw new TypeError('createGameModeSession: os.' + k + ' is required');
  if (typeof processes !== 'function') throw new TypeError('createGameModeSession: processes is required');
  const LOW = os.constants.priority.PRIORITY_BELOW_NORMAL;
  let active = false;
  let app = '';
  let holds = new Set();
  let timer = null;
  let warmHolds = new Set();        // pre-launch warm-down: holds only, no priority change
  const lowered = new Map();        // pid → the priority it had before
  let failed = 0;

  function lower() {
    const skip = audiblePids();
    for (const p of processes()) {
      if (!p || !LOWERED_TYPES.has(p.type) || p.pid === ownPid || lowered.has(p.pid) || skip.has(p.pid)) continue;
      try {
        const before = os.getPriority(p.pid);
        os.setPriority(p.pid, LOW);
        lowered.set(p.pid, before);
      } catch (err) {
        failed++;
        log('[GameMode] could not lower the priority of ' + p.type + ' process ' + p.pid + ': ' + err.message);
      }
    }
  }

  function arm() {
    if (timer) clearTimer(timer);
    timer = null;
    if (!active) return;
    // Pages open during the game are lowered too; ones that started making
    // sound are put back so they never stutter.
    timer = setTimer(() => { timer = null; rescan(); arm(); }, rescanMs);
    if (timer && typeof timer.unref === 'function') timer.unref();
  }

  function raiseAudible() {
    const sound = audiblePids();
    for (const pid of [...lowered.keys()]) {
      if (!sound.has(pid)) continue;
      try { os.setPriority(pid, lowered.get(pid)); } catch (err) { if (!/ESRCH|no such process/i.test(err.message)) log('[GameMode] could not restore process ' + pid + ': ' + err.message); }
      lowered.delete(pid);
    }
  }

  function rescan() {
    if (!active) return state();
    raiseAudible();
    lower();
    return state();
  }

  function begin({ app: name = '', holds: kinds = [] } = {}) {
    app = String(name || '');
    holds = new Set(kinds);
    warmHolds = new Set();          // the game is here: the warm-down is over
    if (active) { rescan(); return state(); }
    active = true;
    failed = 0;
    lower();
    arm();
    return state();
  }

  function end() {
    if (timer) clearTimer(timer);
    timer = null;
    const wasActive = active;
    active = false;
    app = '';
    holds = new Set();
    warmHolds = new Set();
    for (const [pid, before] of lowered) {
      try { os.setPriority(pid, before); }
      catch (err) { if (!/ESRCH|no such process/i.test(err.message)) log('[GameMode] could not restore process ' + pid + ': ' + err.message); }
    }
    lowered.clear();
    return { ...state(), wasActive };
  }

  // A launcher has started and the game has not yet: only the holds apply (extension
  // update checks wait). Vex's process priority is not touched until a game runs.
  function warm(on, kinds = []) {
    warmHolds = on ? new Set(kinds) : new Set();
    return { warming: warmHolds.size > 0, holds: [...warmHolds] };
  }

  function state() { return { active, app, lowered: lowered.size, failed, holds: [...holds], ...(warmHolds.size ? { warm: [...warmHolds] } : {}) }; }

  return { begin, end, rescan, warm, active: () => active, held: (kind) => (active && holds.has(kind)) || warmHolds.has(kind), state };
}

module.exports = { createProcessWatch, createGameModeSession, normalizeExe, parseTasklist, runningPrograms, cleanGames, MISSES_TO_END, LOWERED_TYPES };

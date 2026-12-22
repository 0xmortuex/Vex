// === Vex EasyList-backed block engine ===
//
// Wraps @ghostery/adblocker (the FULL prebuilt list set — EasyList, EasyPrivacy,
// Peter Lowe's, the uBlock Origin filters + badware/privacy/unbreak/quick-fixes,
// and annoyances) and exposes:
//   - a synchronous match() (engineBlocks) that Vex's EXISTING webRequest
//     handlers call for NETWORK blocking. We do NOT use the library's
//     enableBlockingInSession() for the network side: Electron allows only one
//     webRequest listener per event, so handing it the session would clobber
//     Vex's frame-ancestors stripping, tracker counter, and per-partition wiring.
//   - COSMETIC filtering (enableCosmeticFiltering): element hiding + scriptlet
//     injection, wired the same way enableBlockingInSession does its cosmetic
//     half (a frame preload + two ipcMain handlers) but WITHOUT its network half,
//     so it stacks cleanly on top of Vex's own network blocker. This is what
//     catches the visible ads that network blocking alone leaves behind
//     (first-party ad slots, leftover placeholders) — reliably, in-process,
//     rather than depending on an extension's content scripts reaching guests.
//
// engineBlocks(details) returns:
//   true  → block this request (engine matched a filter)
//   false → engine is ready and did not match (caller still ORs the legacy list)
//   null  → engine not ready yet → caller falls back to the legacy domain list

const fsp = require('fs/promises');

let _engine = null;       // { blocker, fromElectronDetails } once ready

// An engine built from the lists holds all of them parsed: about 110 MB of the main process's heap, against about 10 MB for the same engine
// read back from its serialized bytes (measured 2026-10-28 on a fresh profile: 123 MB of heap in use 30 s after start with no cache, 24 MB with
// one). So whatever BUILT the engine, the one that blocks is the one read back from the bytes that were cached. `deserialize` is for tests.
function _compact(bytes, deserialize) {
  const read = deserialize || ((b) => require('@ghostery/adblocker-electron').ElectronBlocker.deserialize(b));
  return read(bytes);
}
let _initStarted = false;

// Reading the lists into an engine takes about two seconds of pure work, and it froze every Vex window when it ran here (1.7 s, measured
// 2026-12-22: at the first start, and once a week in the middle of whatever you were doing). It runs on a worker thread, which hands back the
// serialized engine and ends. The worker downloads nothing itself: it asks for each list and listFetch gets it, so the route for all of Vex and
// the blocker's switch still decide.
const BUILD_CODE = `
const { parentPort, workerData } = require('worker_threads');
const { FiltersEngine } = require(workerData.lib);
const waiting = new Map();
parentPort.on('message', (m) => { const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w.reject(new Error(m.error)); else w.resolve({ text: async () => m.text }); });
let n = 0;
const fetch = (url) => new Promise((resolve, reject) => { const id = ++n; waiting.set(id, { resolve, reject }); parentPort.postMessage({ id, url }); });
FiltersEngine.fromPrebuiltFull(fetch).then((engine) => { parentPort.postMessage({ bytes: engine.serialize() }); parentPort.close(); });
`;
function _buildBytes(listFetch) {
  const { Worker } = require('worker_threads');
  // The copy the Electron package itself uses, so the bytes are ones its deserialize reads.
  const lib = require.resolve('@ghostery/adblocker', { paths: [require.resolve('@ghostery/adblocker-electron')] });
  return new Promise((resolve, reject) => {
    const worker = new Worker(BUILD_CODE, { eval: true, workerData: { lib } });
    worker.unref();
    worker.on('message', async (m) => {
      if (m.bytes) { resolve(m.bytes); return; }
      try { worker.postMessage({ id: m.id, text: await (await listFetch(m.url)).text() }); }
      catch (err) { worker.postMessage({ id: m.id, error: (err && err.message) || String(err) }); }
    });
    worker.on('error', reject);                      // also a list that could not be downloaded
    worker.on('exit', () => reject(new Error('the thread that builds the ad blocker ended early')));
  });
}

// listFetch: how the lists are downloaded (main/adblock-lists.js): through
// Vex's default session, and only while the blocker is on. Node's own fetch
// went around every route.
async function initEngine(cachePath, { fetch: listFetch } = {}) {
  if (_engine) return true;
  if (_initStarted) return false;
  if (typeof listFetch !== 'function') throw new Error('initEngine needs the fetch the filter lists are downloaded with');
  _initStarted = true;
  try {
    const { ElectronBlocker, fromElectronDetails } = require('@ghostery/adblocker-electron');
    // Full list set (cosmetic + network filters), so enableCosmeticFiltering() below has real cosmetic rules to serve.
    let blocker;
    try { blocker = ElectronBlocker.deserialize(await fsp.readFile(cachePath)); }
    catch {                                          // no cache yet, or one that another version of the library wrote
      const bytes = await _buildBytes(listFetch);
      await fsp.writeFile(cachePath, bytes);
      blocker = _compact(bytes);
    }
    _engine = { blocker, fromElectronDetails };
    return true;
  } catch (e) {
    console.error('[Vex adblock-engine] init failed:', e && e.message);
    _engine = null;
    // Tried again when the blocker is next switched on (main.js).
    _initStarted = false;
    return false;
  }
}

// Decide a verdict for one Electron webRequest `details` object. Never blocks
// main-frame navigations (mirrors the library's own onBeforeRequest behaviour).
function engineBlocks(details) {
  if (!_engine) return null;
  try {
    const request = _engine.fromElectronDetails(details);
    if (request.isMainFrame && request.isMainFrame()) return false;
    const { match } = _engine.blocker.match(request);
    return !!match;
  } catch {
    return null;
  }
}

function isReady() { return !!_engine; }

// --- Keeping the lists fresh (PE3) -------------------------------------------
// The library builds the engine once and then only ever reads its cache, so
// the lists were never downloaded again after the first start (the owner's
// were from 2026-08-28 on 2026-10-10). A cache older than a week is built
// again in the background: the engine in use keeps blocking meanwhile, and
// stays if the download or the build fails. Never on the way to a page.
const LISTS_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
let _refreshing = null;

// deps.fetch: how the lists are downloaded, as for initEngine.
// deps (for tests): build() → a new blocker, now(), stat(), write(path, buf).
async function refreshIfStale(cachePath, deps = {}) {
  if (!_engine) return 'not-ready';
  const listFetch = deps.fetch;
  if (!deps.build && typeof listFetch !== 'function') throw new Error('refreshIfStale needs the fetch the filter lists are downloaded with');
  if (_refreshing) return _refreshing;
  const now = deps.now || Date.now;
  const stat = deps.stat || ((p) => fsp.stat(p));
  let age;
  try { age = now() - (await stat(cachePath)).mtimeMs; }
  catch (e) { if (e && e.code === 'ENOENT') age = Infinity; else throw e; }
  if (age < LISTS_MAX_AGE_MS) return 'fresh';
  _refreshing = (async () => {
    try {
      const blocker = deps.build ? await deps.build() : null;
      const write = deps.write || (async (p, buf) => { await fsp.writeFile(p + '.new', buf); await fsp.rename(p + '.new', p); });
      const bytes = blocker ? blocker.serialize() : await _buildBytes(listFetch);
      await write(cachePath, bytes);
      // The one in use is read back from the saved bytes (see _compact). A test that hands in its own build keeps what it built.
      _engine = { ..._engine, blocker: (blocker && !deps.deserialize) ? blocker : _compact(bytes, deps.deserialize) };
      console.log('[Vex adblock-engine] filter lists updated');
      return 'updated';
    } catch (e) {
      console.error('[Vex adblock-engine] could not update the filter lists; the ones in use stay:', e && e.message);
      return 'failed';
    } finally { _refreshing = null; }
  })();
  return _refreshing;
}

// The cache an older Vex wrote under another name (6.6 MB), read by nothing
// since the full lists took over (PE4). Deleted once at start.
async function removeOrphanCache(file) {
  try { await fsp.unlink(file); return true; }
  catch (e) { if (e && e.code === 'ENOENT') return false; throw e; }
}

// Tests only: the engine in use.
function _setEngineForTests(e) { _engine = e; }

// --- Cosmetic filtering (element hiding + scriptlets) --------------------------
// The @ghostery cosmetic preload (added to Vex's GUEST_PRELOADS so it loads in
// every webview) asks main, per page, for the element-hiding rules to apply.
// This registers the two ipcMain handlers it calls (once). isEnabled() gates
// injection so cosmetic filtering follows the ad-blocker on/off toggle live.
// Returns true if the handlers are in place.
let _cosmeticHandlersWired = false;
// Register the two ipc handlers the guest cosmetic preload calls. This is
// deliberately NOT gated on the engine being ready: the preload starts calling
// as soon as the first page loads, which races the async engine build — if the
// handlers aren't registered yet, every early page throws "No handler registered
// for '@ghostery/adblocker/inject-cosmetic-filters'". So we wire the handlers up
// front (call this at startup) and just no-op inside until the engine exists.
// The library injects each scriptlet with its own executeJavaScript, and
// assembleScript() puts the scriptlet's dependencies (uBO's `class JSONPath`,
// for one) at the page's top level. YouTube gets several scriptlets that share
// JSONPath, so every one after the first died with "Identifier 'JSONPath' has
// already been declared" and never ran; the rejected executeJavaScript promise
// was never caught, so main logged an UnhandledPromiseRejection for each
// (walkthrough M1, 2026-10-07). A block makes class/let/const declarations
// local to that one scriptlet; `var scriptletGlobals` and sloppy-mode function
// declarations still reach the page scope exactly as before.
function wrapScriptlet(code) {
  return '{\n' + code + '\n}';
}

// A scriptlet that still fails is logged once per site and message, with the
// page it was for — not once per page load, and never as an unhandled rejection.
const _loggedScriptletFailures = new Set();
function _logScriptletFailure(kind, url, err) {
  let host = '';
  try { host = new URL(url).hostname; } catch { host = String(url || '').slice(0, 60); }
  const msg = (err && err.message) || String(err);
  const key = kind + '|' + host + '|' + msg;
  if (_loggedScriptletFailures.has(key)) return;
  _loggedScriptletFailures.add(key);
  console.error(`[Vex adblock-engine] ${kind} failed on ${host}:`, msg);
}

// The event handed to the library: same frame ids, but its insertCSS and
// executeJavaScript go to the frame that asked, wrap each scriptlet in a
// block, and catch what the library left uncaught.
function _cosmeticEvent(event, url) {
  const sender = event.sender;
  const frame = event.senderFrame;
  return {
    frameId: event.frameId,
    processId: event.processId,
    sender: {
      insertCSS(css, opts) {
        const p = sender.insertCSS(css, opts);
        if (p && typeof p.catch === 'function') p.catch(e => _logScriptletFailure('cosmetic CSS', url, e));
        return p;
      },
      executeJavaScript(code, userGesture) {
        const target = (frame && !frame.isDestroyed?.() && typeof frame.executeJavaScript === 'function') ? frame : sender;
        const p = target.executeJavaScript(wrapScriptlet(code), userGesture);
        if (p && typeof p.catch === 'function') p.catch(e => _logScriptletFailure('scriptlet', url, e));
        return p;
      },
    },
  };
}

// isOwnPage(event): true for Vex's own interface (the window, the New Tab page).
// The guest preload is on the default session, which the interface itself runs
// in, so it ran there too: a MutationObserver over every class and id change
// of Vex's own DOM, a message to main for each batch, and element-hiding rules
// matched against Vex's own class names. Told "no" it does none of that.
function enableCosmeticFiltering(isEnabled, isOwnPage) {
  if (_cosmeticHandlersWired) return true;
  try {
    const { ipcMain } = require('electron');
    ipcMain.handle('@ghostery/adblocker/inject-cosmetic-filters', async (event, url, msg) => {
      // isEnabled is told which page asks: a site whose blocking is switched
      // off in its site panel gets no element hiding either.
      if (!_engine || (isOwnPage && isOwnPage(event)) || (isEnabled && !isEnabled(event, url))) return;
      try {
        await _engine.blocker.onInjectCosmeticFilters(_cosmeticEvent(event, url), url, msg);
      } catch (e) {
        _logScriptletFailure('cosmetic filters', url, e);
      }
    });
    ipcMain.handle('@ghostery/adblocker/is-mutation-observer-enabled', (event) => {
      try {
        if (isOwnPage && isOwnPage(event)) return false;
        return _engine ? _engine.blocker.onIsMutationObserverEnabled(event) : false;
      } catch { return false; }
    });
    _cosmeticHandlersWired = true;
    return true;
  } catch (e) {
    console.error('[Vex adblock-engine] cosmetic handlers failed:', e && e.message);
    return false;
  }
}

module.exports = { _buildBytes, initEngine, engineBlocks, isReady, enableCosmeticFiltering, wrapScriptlet, _cosmeticEvent,
  refreshIfStale, removeOrphanCache, LISTS_MAX_AGE_MS, _setEngineForTests };

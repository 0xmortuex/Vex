// @vitest-environment node
//
// The one hold everything Vex does at quit goes through (src/main/quit-hold.js). Two faults, both found 2026-11-18:
//
//   - Closing for an update left Vex running with no window and the installer never started (the owner's installed
//     57.97.3: "installing 58.7.3 over 57.97.3" in the update log, twice, with no "installer started"). A will-quit
//     handler asked for the quit again from its promise; Electron ignores app.quit() while it is still inside the quit
//     being held back. Measured on Electron 42.11 with a bare window whose 'closed' handler calls app.quit(): asked again
//     from a settled promise the app stays up (will-quit once); from setImmediate it quits (will-quit twice).
//   - The first handler to finish let Vex quit while the others were still working: a downloaded update that was put off
//     was not installed at a normal close (measured on Vex from source with a stand-in installer: it did not run).
//
// Both measurements need real Electron; here the hold's rules are tested and the wiring is pinned.
import { describe, it, expect } from 'vitest';
const fs = require('fs'), path = require('path');
const { createQuitHold, DEFAULT_LIMIT_MS } = require('../../src/main/quit-hold.js');
const main = fs.readFileSync(path.join(__dirname, '../../src/main.js'), 'utf8');

// A hold with hand-run deferral and timer, and a will-quit event that records preventDefault().
function make(opts = {}) {
  const t = { quits: 0, deferred: [], timers: [], cleared: [], gaveUp: null };
  const hold = createQuitHold({
    quit: () => { t.quits += 1; },
    defer: (fn) => { t.deferred.push(fn); },
    setTimer: (fn, ms) => { t.timers.push({ fn, ms }); return t.timers.length; },
    clearTimer: (id) => { t.cleared.push(id); },
    onGiveUp: (names, limitMs) => { t.gaveUp = { names, limitMs }; },
    ...opts,
  });
  t.runDeferred = () => { for (const fn of t.deferred.splice(0)) fn(); };
  return { hold, t };
}
const event = () => { const e = { prevented: 0, preventDefault() { e.prevented += 1; } }; return e; };

describe('the quit hold', () => {
  it('holds the quit back and asks for it again, deferred, when the work has finished', () => {
    const { hold, t } = make();
    const e = event();
    const done = hold.hold(e, 'the page index');
    expect(e.prevented).toBe(1);
    expect(hold.waiting()).toEqual(['the page index']);
    done();
    // Not from inside the caller: Electron would ignore it there.
    expect(t.quits).toBe(0);
    expect(t.deferred.length).toBe(1);
    t.runDeferred();
    expect(t.quits).toBe(1);
    expect(hold.waiting()).toEqual([]);
  });

  it('waits for ALL the work: the first to finish does not let Vex quit', () => {
    const { hold, t } = make();
    const quick = hold.hold(event(), 'the forget-a-site sweep and the clear at quit');
    const slow = hold.hold(event(), 'the downloaded update');
    quick();
    t.runDeferred();
    expect(t.quits).toBe(0);
    expect(hold.waiting()).toEqual(['the downloaded update']);
    slow();
    t.runDeferred();
    expect(t.quits).toBe(1);
  });

  it('holds back a quit that is asked for while work is still running, and lets it through afterwards', () => {
    const { hold, t } = make();
    const before = event();
    hold.guard(before);
    expect(before.prevented).toBe(0);
    const done = hold.hold(event(), 'the knowledge index');
    const during = event();
    hold.guard(during);
    expect(during.prevented).toBe(1);
    done();
    t.runDeferred();
    const after = event();
    hold.guard(after);
    expect(after.prevented).toBe(0);
  });

  it('asks for the quit once, however many times done() is called', () => {
    const { hold, t } = make();
    const done = hold.hold(event(), 'the page index');
    done(); done(); done();
    t.runDeferred();
    expect(t.quits).toBe(1);
  });

  it('starts one limit for the whole quit and stops it when the work has finished', () => {
    const { hold, t } = make();
    const a = hold.hold(event(), 'the page index');
    const b = hold.hold(event(), 'the knowledge index');
    expect(t.timers.length).toBe(1);
    expect(t.timers[0].ms).toBe(DEFAULT_LIMIT_MS);
    expect(DEFAULT_LIMIT_MS).toBe(30000);
    a(); b();
    expect(t.cleared).toEqual([1]);
    expect(t.gaveUp).toBe(null);
  });

  it('gives up after the limit: says what it stopped waiting for, quits, and holds nothing again', () => {
    const { hold, t } = make({ limitMs: 5000 });
    const never = hold.hold(event(), 'stopping the local services');
    const done = hold.hold(event(), 'the page index');
    done();
    t.runDeferred();
    expect(t.quits).toBe(0);
    t.timers[0].fn();
    expect(t.gaveUp).toEqual({ names: ['stopping the local services'], limitMs: 5000 });
    t.runDeferred();
    expect(t.quits).toBe(1);
    // The quit that follows is not held back by anything, and work that ends late does not ask again.
    const again = event();
    hold.guard(again);
    hold.hold(again, 'the page index')();
    expect(again.prevented).toBe(0);
    never();
    t.runDeferred();
    expect(t.quits).toBe(1);
  });

  it('refuses a hold with no name, and a hold with nothing to quit with', () => {
    const { hold } = make();
    expect(() => hold.hold(event(), '')).toThrow(/needs a name/);
    expect(() => createQuitHold({})).toThrow(/needs quit/);
  });

  it('defers with setImmediate when not told otherwise', async () => {
    let quits = 0;
    const hold = createQuitHold({ quit: () => { quits += 1; } });
    hold.hold(event(), 'the page index')();
    await Promise.resolve();   // a settled promise is too early
    expect(quits).toBe(0);
    await new Promise(resolve => setImmediate(resolve));
    expect(quits).toBe(1);
  });
});

// The body of every app.on('will-quit', (event) => { ... }) handler: the ones that can hold the quit back.
function holdingHandlers(src) {
  const out = [];
  const start = /app\.on\('will-quit', \(event\) => \{/g;
  let m;
  while ((m = start.exec(src))) {
    const end = src.indexOf('\n});', m.index);
    if (end < 0) throw new Error('A will-quit handler has no end at offset ' + m.index);
    out.push(src.slice(m.index, end));
  }
  return out;
}

describe('wiring in main.js', () => {
  it('makes one hold, with app.quit() to quit with, and its guard listens to will-quit', () => {
    expect(main.match(/createQuitHold\(/g).length).toBe(1);
    expect(main).toMatch(/const _quitHold = require\('\.\/main\/quit-hold'\)\.createQuitHold\(\{\s*quit: \(\) => app\.quit\(\),/);
    expect(main).toMatch(/app\.on\('will-quit', \(event\) => _quitHold\.guard\(event\)\);/);
  });

  it('records work it stopped waiting for where the owner can find it', () => {
    const block = main.slice(main.indexOf('const _quitHold ='), main.indexOf("app.on('will-quit', (event) => _quitHold.guard(event));"));
    expect(block).toMatch(/onGiveUp: \(names, limitMs\) => \{/);
    expect(block).toMatch(/console\.error\('\[Quit\] ' \+ line\)/);
    expect(block).toMatch(/_crashLog\.add\('Vex quit before its work at quit finished', names\.join\(', '\), 'vex'\)/);
    expect(block).toMatch(/if \(names\.includes\('the downloaded update'\)\) _updateLog\.add\('PROBLEM: ' \+ line\)/);
  });

  it('is what every will-quit handler that holds the quit back uses, and none does it on its own', () => {
    const handlers = holdingHandlers(main);
    expect(handlers.length).toBe(5);
    for (const body of handlers) {
      expect(body).toMatch(/const done = _quitHold\.hold\(event, '[^']+'\);/);
      expect(body).toMatch(/\.finally\(done\)/);
      expect(body).not.toMatch(/event\.preventDefault\(\)/);
      expect(body).not.toMatch(/app\.quit\(\)/);
    }
    // The name the give-up line looks for is the one the update's handler holds under.
    expect(handlers.filter(b => /_quitHold\.hold\(event, 'the downloaded update'\)/.test(b)).length).toBe(1);
  });

  it('leaves no will-quit listener in main.js that holds the quit back by itself', () => {
    const listeners = main.match(/app\.on\('will-quit'[\s\S]*?\n(?=\S)/g) || [];
    expect(listeners.length).toBeGreaterThan(15);
    for (const l of listeners) expect(l).not.toMatch(/preventDefault/);
    expect(main).not.toMatch(/\.(then|catch|finally)\(\(\) => app\.quit\(\)\)/);
  });
});

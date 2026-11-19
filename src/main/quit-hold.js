// === Vex quits when everything it does at quit has finished ====================
//
// Several things have work to do when Vex quits: the page index and the knowledge index are saved, the forget-a-site
// sweep and the opt-in clear run, local services are stopped, and a downloaded update that was put off is armed so its
// installer starts as Vex goes. Each one holds the quit back in 'will-quit' (event.preventDefault()) and the quit is
// asked for again afterwards. Two things went wrong while every handler did that on its own (found 2026-11-18):
//
//   1. The first one to finish asked for the quit, and the others, still working, did not hold it a second time. The
//      forget-a-site sweep with no rule finishes at once, so Vex quit with the rest unfinished: a downloaded update
//      was never installed at a normal close (measured with a stand-in installer: it did not run).
//   2. Electron ignores app.quit() while it is still inside the quit being held back, and work with nothing to do
//      settles before that quit has returned. Closing for an update reaches will-quit that way: Vex stayed running
//      with no window and the installer never started (measured on Electron 42.11: the quit is lost from a settled
//      promise, kept from setImmediate).
//
// So there is one hold. `const done = hold(event, name)` keeps the quit back until done() is called; the quit is asked
// for again once, through `defer`, when NOTHING is being waited for any more; and guard(event) holds back any quit that
// is asked for in between (the tray's Quit, another window closing).
//
// A limit: work that never calls done() would leave Vex running with no window for good, which is the very fault in 2.
// After `limitMs` the names still waited for are handed to onGiveUp (main.js logs them as a problem) and Vex quits; from
// then on nothing holds the quit again.
'use strict';

const DEFAULT_LIMIT_MS = 30 * 1000;

function createQuitHold({
  quit, defer = setImmediate, setTimer = setTimeout, clearTimer = clearTimeout,
  limitMs = DEFAULT_LIMIT_MS, onGiveUp = () => {},
}) {
  if (typeof quit !== 'function') throw new Error('createQuitHold needs quit');
  const waiting = new Map();   // id -> name
  let nextId = 1;
  let timer = null;
  let gaveUp = false;

  function giveUp() {
    timer = null;
    gaveUp = true;
    const names = [...waiting.values()];
    waiting.clear();
    onGiveUp(names, limitMs);
    defer(() => quit());
  }

  // Called from a 'will-quit' handler. -> done(): call it when the work has finished, whether it worked or not.
  function hold(event, name) {
    if (typeof name !== 'string' || !name) throw new Error('A quit hold needs a name');
    if (gaveUp) return () => {};
    event.preventDefault();
    const id = nextId++;
    waiting.set(id, name);
    if (timer == null) timer = setTimer(giveUp, limitMs);
    return function done() {
      if (!waiting.delete(id)) return;   // called twice, or given up on in the meantime
      if (waiting.size > 0) return;
      clearTimer(timer);
      timer = null;
      defer(() => quit());
    };
  }

  // A 'will-quit' listener of its own: a quit asked for while work is still running waits for it too.
  function guard(event) {
    if (waiting.size > 0) event.preventDefault();
  }

  return { hold, guard, waiting: () => [...waiting.values()] };
}

module.exports = { createQuitHold, DEFAULT_LIMIT_MS };

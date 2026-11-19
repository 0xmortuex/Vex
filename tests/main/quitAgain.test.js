// @vitest-environment node
//
// Closing for an update left Vex running with no window, and the installer never started (found 2026-11-18 in the
// owner's installed 57.97.3: "installing 58.7.3 over 57.97.3" in the update log, twice, with no "installer started").
// A will-quit handler held the quit back and asked for it again from its promise. Electron ignores app.quit() while it
// is still inside the quit being held back, and the forget-a-site sweep with no rule settles before that quit returns.
// Measured on Electron 42.11 with a bare window whose 'closed' handler calls app.quit(): asked again from a settled
// promise the app stays up (will-quit fired once); asked again from setImmediate it quits (will-quit fired twice).
// That measurement needs real Electron; here the wiring is pinned.
import { describe, it, expect } from 'vitest';
const fs = require('fs'), path = require('path');
const main = fs.readFileSync(path.join(__dirname, '../../src/main.js'), 'utf8');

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

describe('asking for the quit again after holding it back', () => {
  it('goes through setImmediate, past the quit that is being held back', () => {
    expect(main).toMatch(/function _quitAgain\(\) \{ setImmediate\(\(\) => app\.quit\(\)\); \}/);
  });

  it('is what every will-quit handler that holds the quit back uses', () => {
    const handlers = holdingHandlers(main);
    expect(handlers.length).toBe(5);
    for (const body of handlers) {
      expect(body).toMatch(/event\.preventDefault\(\);/);
      expect(body).toMatch(/\.finally\(_quitAgain\)/);
      expect(body).not.toMatch(/app\.quit\(\)/);
    }
  });

  it('leaves no promise in main.js that calls app.quit() as it settles', () => {
    expect(main).not.toMatch(/\.(then|catch|finally)\(\(\) => app\.quit\(\)\)/);
  });
});

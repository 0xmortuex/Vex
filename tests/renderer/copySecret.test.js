// @vitest-environment jsdom
//
// A password or a one-time code left in the clipboard goes into the next thing
// you paste into — a chat box, an address bar, a page listening for paste.
// One implementation for every secret Vex copies: the renderer hands it to the
// main process (main/secret-clipboard.js), which writes it with Electron's
// clipboard and empties it after 30 s if it is still there — even when Vex no
// longer has the focus, where the old in-page read-back was refused.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
const { createSecretClipboard, registerSecretClipboard } = require('../../src/main/secret-clipboard.js');
const { createQuitHold } = require('../../src/main/quit-hold.js');
require('../../src/renderer/js/vex-utils.js');

let clip, service, clipboard;
beforeEach(() => {
  vi.useFakeTimers();
  clip = { text: '', reads: 0 };
  // As Electron 44 and later answer: promises, except clear() (measured on 45.5.0).
  clipboard = {
    writeText: vi.fn(async (t) => { clip.text = t; }),
    readText: vi.fn(async () => { clip.reads++; return clip.text; }),
    clear: vi.fn(() => { clip.text = ''; }),
  };
  service = createSecretClipboard({ clipboard });
  // What preload.js exposes: an IPC round trip to the main process.
  window.vex = { copySecret: vi.fn(async (text, seconds) => service.write(text, seconds)) };
  // The renderer's own clipboard is never used for a secret any more.
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: vi.fn(), readText: vi.fn() } });
  window.showToast = vi.fn();
});
afterEach(() => vi.useRealTimers());

describe('copying a secret', () => {
  it('copies it through the main process, says when it will go, and empties the clipboard', async () => {
    await window.vexCopySecret('hunter2', 'Password copied');
    expect(window.vex.copySecret).toHaveBeenCalledWith('hunter2', 30);
    expect(clip.text).toBe('hunter2');
    expect(navigator.clipboard.writeText).not.toHaveBeenCalled();
    expect(window.showToast).toHaveBeenCalledWith('Password copied — clears in 30s if unchanged');
    await vi.advanceTimersByTimeAsync(29000);
    expect(clip.text).toBe('hunter2');
    await vi.advanceTimersByTimeAsync(1000);
    expect(clip.text).toBe('');
  });

  it('leaves alone whatever the user copied since — overwriting that would be worse', async () => {
    await window.vexCopySecret('123456', 'Code copied');
    clip.text = 'something the user copied afterwards';
    await vi.advanceTimersByTimeAsync(30000);
    expect(clip.text).toBe('something the user copied afterwards');
  });

  it('a second secret copied before the first expires is cleared on its own clock', async () => {
    await window.vexCopySecret('first-secret', 'Copied');
    await vi.advanceTimersByTimeAsync(20000);
    await window.vexCopySecret('second-secret', 'Copied');
    await vi.advanceTimersByTimeAsync(10000); // the first timer: clipboard holds the second
    expect(clip.text).toBe('second-secret');
    await vi.advanceTimersByTimeAsync(20000);
    expect(clip.text).toBe('');
  });

  it('refuses to "copy" nothing', async () => {
    await expect(window.vexCopySecret('', 'x')).rejects.toThrow(/nothing to copy/);
    await expect(service.write('')).rejects.toThrow(/nothing to copy/);
  });

  it('says so instead of copying nowhere when the bridge is missing', async () => {
    window.vex = {};
    await expect(window.vexCopySecret('x', 'Copied')).rejects.toThrow(/not available/);
  });

  it('both the vault and the authenticator go through it', () => {
    const fs = require('fs'), path = require('path');
    const pw = fs.readFileSync(path.join(__dirname, '../../src/renderer/js/passwords.js'), 'utf8');
    const auth = fs.readFileSync(path.join(__dirname, '../../src/renderer/js/authenticator.js'), 'utf8');
    expect(pw).toContain('window.vexCopySecret(password');
    expect(auth).toContain('window.vexCopySecret(code');
  });
});

describe('the main-process clipboard service', () => {
  it('keeps only a keyed hash of the secret while it waits', async () => {
    await service.write('do-not-keep-me');
    const src = require('fs').readFileSync(require('path').join(__dirname, '../../src/main/secret-clipboard.js'), 'utf8');
    expect(src).toMatch(/const entry = \{ hash: digest\(secret\), timer: null \};/);
    expect(service.pendingCount()).toBe(1);
  });

  it('clears what is still waiting when Vex quits, and only if unchanged', async () => {
    await service.write('quit-secret');
    expect(await service.flush()).toBe(1);
    expect(clip.text).toBe('');
    await service.write('quit-secret-2');
    clip.text = 'mine';
    expect(await service.flush()).toBe(0);
    expect(clip.text).toBe('mine');
    expect(service.pendingCount()).toBe(0);
  });

  it('does not wipe a secret copied while the check on the one before it is reading', async () => {
    await service.write('first-secret');
    let answer;
    clipboard.readText.mockImplementationOnce(() => { const seen = clip.text; return new Promise((resolve) => { answer = () => resolve(seen); }); });
    await vi.advanceTimersByTimeAsync(30000);
    const second = service.write('second-secret');
    answer();
    await second;
    expect(clip.text).toBe('second-secret');
    await vi.advanceTimersByTimeAsync(30000);
    expect(clip.text).toBe('');
  });

  it('a copy that fails says so, and the next one still works', async () => {
    clipboard.writeText.mockRejectedValueOnce(new Error('locked'));
    await expect(service.write('a')).rejects.toThrow('locked');
    expect(service.pendingCount()).toBe(0);
    expect((await service.write('b')).ok).toBe(true);
  });

  it('accepts only a sensible wait', async () => {
    expect((await service.write('a', 2)).seconds).toBe(30);
    expect((await service.write('a', 60)).seconds).toBe(60);
  });
});

describe('quitting with a copied secret still waiting', () => {
  function vex() {
    const handlers = new Map(), listeners = [];
    const app = { on: (name, fn) => { if (name === 'will-quit') listeners.push(fn); } };
    const quit = vi.fn();
    const hold = createQuitHold({ quit, defer: (fn) => fn() });
    registerSecretClipboard({ ipcMain: { handle: (c, fn) => handlers.set(c, fn) }, clipboard, app, holdQuit: hold.hold });
    const willQuit = () => { const event = { preventDefault: vi.fn() }; for (const fn of listeners) fn(event); return event; };
    return { copy: (text) => handlers.get('clipboard:write-secret')({}, text), willQuit, quit };
  }

  it('holds the quit back until the clipboard is empty, then quits', async () => {
    const v = vex();
    await v.copy('quit-secret');
    expect(v.willQuit().preventDefault).toHaveBeenCalledTimes(1);
    expect(v.quit).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(0);
    expect(clip.text).toBe('');
    expect(v.quit).toHaveBeenCalledTimes(1);
    expect(v.willQuit().preventDefault).not.toHaveBeenCalled();   // nothing left: the second quit goes through
  });

  it('waits for a check that had already started when Vex quit', async () => {
    const v = vex();
    await v.copy('quit-secret');
    let answer;
    clipboard.readText.mockImplementation(() => new Promise((resolve) => { answer = () => resolve(clip.text); }));
    await vi.advanceTimersByTimeAsync(30000);
    const first = answer;
    expect(v.willQuit().preventDefault).toHaveBeenCalledTimes(1);
    first();
    await vi.advanceTimersByTimeAsync(0);
    expect(clip.text).toBe('');
    expect(v.quit).toHaveBeenCalledTimes(1);
  });

  it('still quits when the clipboard cannot be read, and does not hold a quit with nothing waiting', async () => {
    const v = vex();
    expect(v.willQuit().preventDefault).not.toHaveBeenCalled();
    await v.copy('quit-secret');
    clipboard.readText.mockRejectedValue(new Error('denied'));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    v.willQuit();
    await vi.advanceTimersByTimeAsync(0);
    expect(v.quit).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });
});

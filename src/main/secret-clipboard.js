// === Copying a secret (password, one-time code) — cleared by the main process ===
//
// The renderer used to write the secret with navigator.clipboard and, 30 s
// later, read it back to see whether it was still there. Chromium refuses that
// read once Vex has lost the focus — and switching to the app you paste into
// is exactly what people do — so the clear silently never happened and the
// password stayed in the clipboard.
//
// Here Electron's clipboard does both, focus or no focus. Only a keyed hash of
// the secret is kept while it waits (the key is random per run, so the hash
// cannot be checked against a list of guesses), and the clipboard is emptied
// only if it still holds that same text: something the person copied since is
// never overwritten. Whatever is still waiting when Vex quits is checked and
// cleared then, and the quit is held back until that is done: since Electron 44
// the clipboard answers with promises (clear() alone is still immediate).
const crypto = require('crypto');

function createSecretClipboard({ clipboard, schedule = setTimeout, cancel = clearTimeout }) {
  if (!clipboard || typeof clipboard.writeText !== 'function' || typeof clipboard.readText !== 'function') throw new Error('secret clipboard needs Electron’s clipboard');
  const key = crypto.randomBytes(32);
  const digest = (text) => crypto.createHmac('sha256', key).update(String(text), 'utf8').digest();
  const pending = new Set();
  // One at a time: a secret copied between a check's read and its clear() would be emptied with the old one.
  let last = Promise.resolve();
  function inTurn(work) {
    const run = last.then(work);
    last = run.catch(() => { /* vex-allow-empty-catch: the caller of inTurn gets this error */ });
    return run;
  }

  // The entry stays in `pending` until its check is over, so a quit in the middle of one still waits for it.
  const clearIfUnchanged = (entry) => inTurn(async () => {
    if (!pending.has(entry)) return false;
    try {
      const now = await clipboard.readText();
      if (!now || !crypto.timingSafeEqual(digest(now), entry.hash)) return false;
      clipboard.clear();
      return true;
    } catch (err) {
      console.error('[secret-clipboard] could not check and clear the clipboard:', err.message);
      return false;
    } finally { pending.delete(entry); }
  });

  // Puts `text` on the clipboard; empties it after `seconds` if unchanged.
  async function write(text, seconds = 30) {
    const secret = String(text == null ? '' : text);
    if (!secret) throw new Error('There is nothing to copy');
    const wait = Number.isInteger(seconds) && seconds >= 5 && seconds <= 300 ? seconds : 30;
    return inTurn(async () => {
      await clipboard.writeText(secret);
      const entry = { hash: digest(secret), timer: null };
      entry.timer = schedule(() => clearIfUnchanged(entry), wait * 1000);
      if (entry.timer && typeof entry.timer.unref === 'function') entry.timer.unref();
      pending.add(entry);
      return { ok: true, seconds: wait };
    });
  }

  // Paste-and-run tripwire (T3-121): empty the clipboard only if it
  // still holds exactly `text`, which a page put there. Something the person copied
  // since is never touched. -> true when it was cleared.
  async function clearIf(text) {
    const want = String(text == null ? '' : text);
    if (!want) throw new Error('There is nothing to compare the clipboard with');
    return inTurn(async () => {
      let now;
      try { now = await clipboard.readText(); }
      catch (err) { throw new Error('Could not read the clipboard: ' + err.message, { cause: err }); }
      if (now !== want) return false;
      clipboard.clear();
      return true;
    });
  }

  // Vex is quitting: a secret still waiting is cleared now, not left behind.
  async function flush() {
    let cleared = 0;
    for (const entry of [...pending]) { cancel(entry.timer); if (await clearIfUnchanged(entry)) cleared++; }
    return cleared;
  }

  return { write, flush, clearIf, pendingCount: () => pending.size };
}

// holdQuit(event, name) -> done(): main/quit-hold.js. Needed with `app`.
function registerSecretClipboard({ ipcMain, clipboard, app, holdQuit }) {
  if (app && typeof holdQuit !== 'function') throw new Error('clearing a copied secret at quit needs holdQuit');
  const service = createSecretClipboard({ clipboard });
  // Policy: Vex's own windows only (ipc-policy.js, UI_ONLY_CHANNELS).
  ipcMain.handle('clipboard:write-secret', (_e, text, seconds) => service.write(text, seconds));
  // The clipboard tripwire's "clear it" button (js/clipboard-tripwire.js).
  ipcMain.handle('clipboard:clear-if', async (_e, text) => ({ ok: true, cleared: await service.clearIf(text) }));
  if (app) app.on('will-quit', (event) => {
    if (!service.pendingCount()) return;
    const done = holdQuit(event, 'clearing the copied password');
    service.flush().finally(done)
      .catch((err) => console.error('[secret-clipboard] could not clear the copied password at quit:', err.message));
  });
  return service;
}

module.exports = { createSecretClipboard, registerSecretClipboard };

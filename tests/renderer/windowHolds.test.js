// @vitest-environment jsdom
//
// "I move around fast, then X, minimize and maximize are dead for seconds" (2026-12-22). The window draws those buttons itself, so
// anything that holds its script holds them. Each test here is one thing that did, found by clicking through a test copy.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const fresh = (p) => { delete require.cache[require.resolve(p)]; return require(p); };
const webview = (url) => {
  const wv = document.createElement('webview');
  wv.getURL = vi.fn(() => url);
  wv.isLoading = vi.fn(() => false);
  document.body.appendChild(wv);
  return wv;
};
const fire = (el, type, props) => el.dispatchEvent(Object.assign(new Event(type), props));

beforeEach(() => { localStorage.clear(); document.body.innerHTML = ''; });
afterEach(() => { delete globalThis.IntersectionObserver; delete globalThis.MouseGestures; delete globalThis.CommandBar; });

describe('the address of a tab, without stopping the window to ask main', () => {
  const { vexKnownUrl, vexGuestEval } = fresh('../../src/renderer/js/vex-utils.js');

  it('is what the page last announced', () => {
    const wv = webview('https://live.example/');
    fire(wv, 'did-navigate', { url: 'https://a.example/' });
    fire(wv, 'did-navigate-in-page', { url: 'https://a.example/#b', isMainFrame: true });
    fire(wv, 'did-navigate-in-page', { url: 'https://frame.example/', isMainFrame: false });
    expect(vexKnownUrl(wv)).toBe('https://a.example/#b');
    expect(wv.getURL).not.toHaveBeenCalled();
  });

  it('is the failed address on an error page, and stays when a load was only given up on', () => {
    const wv = webview('');
    fire(wv, 'did-navigate', { url: 'https://a.example/' });
    fire(wv, 'did-fail-load', { isMainFrame: true, errorCode: -3, validatedURL: 'https://file.example/x.zip' });
    expect(vexKnownUrl(wv)).toBe('https://a.example/');
    fire(wv, 'did-fail-load', { isMainFrame: true, errorCode: -105, validatedURL: 'https://gone.example/' });
    expect(vexKnownUrl(wv)).toBe('https://gone.example/');
  });

  it('asks only when nothing was announced and the caller does not know either', () => {
    const wv = webview('https://live.example/');
    expect(vexKnownUrl(wv, 'https://opening.example/')).toBe('https://opening.example/');
    expect(wv.getURL).not.toHaveBeenCalled();
    expect(vexKnownUrl(wv)).toBe('https://live.example/');
  });

  it('follows a tab put to sleep, and a replaced page component does not inherit the old address', () => {
    const wv = webview('https://a.example/');
    fire(wv, 'did-navigate', { url: 'https://a.example/' });
    fire(wv, 'did-navigate', { url: 'about:blank' });
    expect(vexKnownUrl(wv, 'https://a.example/')).toBe('about:blank');
    const next = webview('https://b.example/');
    wv.replaceWith(next);
    expect(vexKnownUrl(next)).toBe('https://b.example/');
  });

  it('reading a page does not ask either', async () => {
    const wv = webview('https://a.example/');
    wv.executeJavaScript = async () => 7;
    fire(wv, 'did-navigate', { url: 'https://a.example/' });
    expect(await vexGuestEval(wv, '7')).toBe(7);
    expect(wv.getURL).not.toHaveBeenCalled();
    expect(wv.isLoading).not.toHaveBeenCalled();
  });
});

describe('the password vault', () => {
  it('asks a page where it is only for a message of its own', () => {
    const { PasswordVault } = fresh('../../src/renderer/js/passwords.js');
    const wv = webview('https://a.example/');
    PasswordVault.attach(wv);
    fire(wv, 'ipc-message', { channel: 'vex-pip-geometry', args: [{}] });
    expect(wv.getURL).not.toHaveBeenCalled();
    fire(wv, 'ipc-message', { channel: 'vex-login-user', args: [{ host: 'a.example', username: 'me' }] });
    expect(wv.getURL).toHaveBeenCalledTimes(1);
    expect(wv._vexLoginUser.username).toBe('me');
  });
});

describe('the interface language', () => {
  const { VexI18nUI } = fresh('../../src/renderer/js/i18n-ui.js');

  it('is written on the page only when it changes (each write restyles every element)', () => {
    VexI18nUI.apply();
    const set = vi.spyOn(document.documentElement, 'lang', 'set');
    VexI18nUI.apply();
    expect(set).not.toHaveBeenCalled();
    localStorage.setItem('vex.lang', '"tr"');
    VexI18nUI.apply();
    VexI18nUI.apply();
    expect(set).toHaveBeenCalledTimes(1);
    set.mockRestore();
  });

  it('a text with no translation gets one when words are added later', () => {
    localStorage.setItem('vex.lang', '"tr"');
    const text = 'Zorbled 3 quibbets';
    VexI18nUI.apply();
    expect(VexI18nUI.lookup(text)).toBe(null);
    VexI18nUI.TABLE.tr['Zorbled {1} quibbets'] = '{1} quibbet zorblandı';
    VexI18nUI.resetTemplates();
    expect(VexI18nUI.lookup(text)).toBe('3 quibbet zorblandı');
    delete VexI18nUI.TABLE.tr['Zorbled {1} quibbets'];
    VexI18nUI.resetTemplates();
  });
});

describe('the mouse gesture editor', () => {
  it('lists every command only in the list being used, and keeps the choice', () => {
    globalThis.MouseGestures = fresh('../../src/renderer/js/gestures.js').MouseGestures;
    globalThis.CommandBar = { commands: Array.from({ length: 700 }, (_, i) => ({ id: 'c' + i, label: 'Command ' + i, action() {} })) };
    MouseGestures.setBinding('L', 'cmd:c5');
    MouseGestures.setBinding('R', 'cmd:not-there');
    const { VexGestureEditor } = fresh('../../src/renderer/js/gesture-editor.js');
    const body = document.createElement('div');
    document.body.appendChild(body);
    VexGestureEditor.render(body);
    expect(body.querySelectorAll('option').length).toBe(MouseGestures.DIRS.length);
    const [left, right] = body.querySelectorAll('select');
    expect(left.selectedOptions[0].textContent).toBe('Command 5');
    left.dispatchEvent(new Event('mousedown'));
    right.dispatchEvent(new Event('focus'));
    expect(left.value).toBe('cmd:c5');
    expect(right.value).toBe('cmd:not-there');
    expect(left.options.length).toBeGreaterThan(700);
    left.value = 'cmd:c9';
    left.dispatchEvent(new Event('change'));
    expect(MouseGestures.actionFor('L')).toBe('cmd:c9');
  });
});

describe('the knowledge base in Settings', () => {
  it('reads its size when it comes on screen, not when the page around it changes', async () => {
    let seen;
    globalThis.IntersectionObserver = class { constructor(cb) { seen = cb; } observe() {} };
    const { Knowledge } = fresh('../../src/renderer/js/knowledge.js');
    document.body.innerHTML = '<div class="c"><div class="setting-group" id="g"><div id="recall-panel-content"></div></div></div>';
    Knowledge._injectSettings();
    const box = document.getElementById('kb-settings-group');
    Object.defineProperty(box, 'offsetParent', { get: () => document.body });
    await Promise.resolve();
    const line = box.querySelector('[role="status"]');
    line.textContent = 'untouched';
    document.getElementById('g').classList.add('changed');
    await new Promise(r => setTimeout(r, 20));
    expect(line.textContent).toBe('untouched');
    seen([{ isIntersecting: true }]);
    await Promise.resolve();
    expect(line.textContent).toBe('Off. Nothing is being indexed.');
  });
});

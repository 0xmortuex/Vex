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

// Each of these is one question to the main process that stops the window until it is answered.
const SYNC = ['getURL', 'getTitle', 'isLoading', 'canGoBack', 'canGoForward', 'getZoomFactor', 'setZoomFactor', 'isAudioMuted', 'isCurrentlyAudible'];

describe('a tab loading a page', () => {
  const { _isTrustedStartPage } = require('../../src/renderer/js/start-page-trust.js');
  let WM, wv, tab, live;
  const asked = () => SYNC.filter(m => wv[m].mock.calls.length);
  const load = (url) => {
    live = url;
    fire(wv, 'did-start-loading');
    fire(wv, 'did-navigate', { url });
    fire(wv, 'dom-ready');
    fire(wv, 'did-finish-load');
    fire(wv, 'did-stop-loading');
  };
  beforeEach(() => {
    vi.useFakeTimers();
    window.VexDataContracts = require('../../src/renderer/js/data-contracts.js');
    fresh('../../src/renderer/js/vex-utils.js');
    globalThis._isTrustedStartPage = _isTrustedStartPage;
    WM = fresh('../../src/renderer/js/webview.js').WebviewManager;
    document.body.innerHTML = '<div id="webviews-container"></div>';
    tab = { id: 't1', url: 'https://a.example/', title: '', partition: 'persist:main' };
    globalThis.isStartPage = () => false;
    globalThis.TabManager = { tabs: [tab], activeTabId: 't1', updateTab: vi.fn((id, p) => Object.assign(tab, p)), renderTabUpdate: vi.fn(), windowMayAsk: () => true };
    globalThis.VexLinkBar = { update: vi.fn(), hide: vi.fn() };
    globalThis.TotpAutofill = { autofill: vi.fn() };
    WM.createWebview(tab);
    wv = WM.webviews.get('t1');
    for (const m of SYNC) wv[m] = vi.fn(() => (m === 'getURL' ? live : 1));
    wv.executeJavaScript = vi.fn(async () => null);
    wv.insertCSS = vi.fn(async () => '');
  });
  afterEach(() => {
    vi.useRealTimers();
    for (const k of ['_isTrustedStartPage', 'isStartPage', 'TabManager', 'VexLinkBar', 'TotpAutofill']) delete globalThis[k];
  });

  it('asks main nothing, from the first event to the last and as the pointer goes over links', () => {
    const told = vi.fn();
    document.addEventListener('vex:tab-navigated', told, { once: true });
    load('https://a.example/');
    fire(wv, 'update-target-url', { url: 'https://b.example/' });
    fire(wv, 'did-navigate-in-page', { url: 'https://a.example/#code', isMainFrame: true });
    expect(asked()).toEqual([]);
    expect(told.mock.calls[0][0].detail.url).toBe('https://a.example/');
    expect(VexLinkBar.update).toHaveBeenCalledWith('https://b.example/', 't1', 'https://a.example/');
    expect(TotpAutofill.autofill.mock.calls.pop()).toEqual([wv, 'https://a.example/#code']);
  });

  it('still asks the page itself before it is treated as Vex\'s own New Tab page', () => {
    const pushed = () => wv.executeJavaScript.mock.calls.some(c => /data-gui-style/.test(c[0]));
    fire(wv, 'did-navigate', { url: 'vex://start/' });
    live = 'https://moved-on.example/';
    fire(wv, 'dom-ready');
    expect(wv.getURL).toHaveBeenCalled();
    expect(pushed()).toBe(false);
    live = 'vex://start/';
    fire(wv, 'dom-ready');
    expect(pushed()).toBe(true);
  });

  it('a load whose "stopped" never came ends when the page answers, but not a load that began since', async () => {
    let answer;
    wv.executeJavaScript = vi.fn(() => new Promise((r) => { answer = r; }));
    fire(wv, 'did-start-loading');
    await vi.advanceTimersByTimeAsync(60000);
    expect(tab.loading).toBe(true);               // no answer: it really is loading
    const first = answer;
    fire(wv, 'did-start-loading');
    first();
    await vi.advanceTimersByTimeAsync(7000);
    expect(tab.loading).toBe(true);
    await vi.advanceTimersByTimeAsync(1000);
    answer();
    await vi.advanceTimersByTimeAsync(0);
    expect(tab.loading).toBe(false);
    expect(wv.isLoading).not.toHaveBeenCalled();
  });
});

describe('what looks at every panel or tab on a timer', () => {
  afterEach(() => { for (const k of ['VexJobs', 'SidebarManager', 'TabManager', 'WebviewManager', 'VexTabPolicy']) delete globalThis[k]; });

  it('the unread badges ask a panel its title once a page, and follow what it announces', () => {
    globalThis.VexJobs = { every: vi.fn() };
    fresh('../../src/renderer/js/panel-badges.js');
    const wv = webview('https://discord.com/app');
    wv.getTitle = vi.fn(() => '(4) Discord');
    globalThis.SidebarManager = { panelWebviews: { discord: wv } };
    const count = () => { PanelBadges.sweep(); return PanelBadges.counts.discord; };
    fire(wv, 'did-navigate', { url: 'https://discord.com/app' });
    expect([count(), count()]).toEqual([4, 4]);
    fire(wv, 'page-title-updated', { title: '(7) Discord' });
    expect(count()).toBe(7);
    expect(wv.getTitle).toHaveBeenCalledTimes(1);
    expect(wv.getURL).not.toHaveBeenCalled();
    fire(wv, 'did-navigate', { url: 'https://discord.com/app' });   // reloaded, with the title it had
    expect(count()).toBe(4);
  });

  it('the "playing" mark asks only a panel in which something plays, and a muted clip is not playing', async () => {
    const { PanelState } = fresh('../../src/renderer/js/panel-state.js');
    const wv = webview('https://chat.example/');
    // Picture-in-Picture (js/pip-manager.js) keeps a yes or no of its own on the page, on the same two events.
    for (const n of ['media-started-playing', 'media-paused']) wv.addEventListener(n, () => { wv._vexMediaPlaying = n === 'media-started-playing'; });
    let audible = false;
    wv.isCurrentlyAudible = vi.fn(() => audible);
    window.vexGuestEval = vi.fn(async () => ({ title: 'Song', artist: '' }));
    let now = 1e6;
    const poll = (ms = 5000) => PanelState._pollPlaying('chat', wv, now += ms);
    await poll(); await poll(20000); await poll(20000);
    expect(wv.isCurrentlyAudible).toHaveBeenCalledTimes(1);
    fire(wv, 'media-started-playing');           // a muted clip
    expect(await poll()).toBe(false);
    fire(wv, 'media-started-playing');           // and a song
    audible = true;
    expect(await poll(15000)).toBe(true);
    fire(wv, 'media-paused');                    // the clip ends, the song goes on
    expect(await poll()).toBe(true);
    fire(wv, 'media-paused');
    expect(await poll()).toBe(false);
    expect(wv.isCurrentlyAudible).toHaveBeenCalledTimes(3);
  });

  it('crash-proof tabs go by the tab\'s own loading state', () => {
    const { TabSnapshots } = fresh('../../src/renderer/js/tab-snapshots.js');
    const wv = webview('https://a.example/');
    expect(TabSnapshots._ready({ loading: false }, wv)).toBe(false);   // no page attached yet
    wv._attached = true;
    expect(TabSnapshots._ready({ loading: true }, wv)).toBe(false);
    expect(TabSnapshots._ready({ loading: false }, wv)).toBe(true);
    expect(wv.isLoading).not.toHaveBeenCalled();
  });

  it('panel sleep asks whether it makes a sound only of a panel that is due', () => {
    const { SidebarManager } = fresh('../../src/renderer/js/sidebar.js');
    const mk = (on) => ({ isCurrentlyAudible: vi.fn(() => on) });
    const now = Date.now();
    SidebarManager.panelWebviews = { claude: mk(false), spotify: mk(true), gemini: mk(false) };
    localStorage.setItem('vex.panelUsage', JSON.stringify({ gemini: now }));
    expect(SidebarManager.panelsDueToSleep(now)).toEqual(['claude']);   // Spotify is due, but playing
    expect(SidebarManager.panelWebviews.gemini.isCurrentlyAudible).not.toHaveBeenCalled();
  });
});

describe('Wake All Tabs', () => {
  it('wakes one tab at a time, and draws the strip and saves the tabs once, at the end', async () => {
    vi.useFakeTimers();
    globalThis.WebviewManager = { webviews: new Map(), createWebview: vi.fn() };
    const { TabManager } = fresh('../../src/renderer/js/tabs.js');
    globalThis.HorizontalTabs = { render: vi.fn() };
    TabManager.persistTabs = vi.fn();
    TabManager.tabs = [1, 2, 3, 4].map(n => ({ id: 't' + n, url: 'https://' + n + '.example/', sleeping: n !== 2 }));
    const done = TabManager.wakeAllTabs();
    expect(WebviewManager.createWebview).toHaveBeenCalledTimes(1);
    TabManager.tabs.splice(2, 1);                // closed meanwhile
    await vi.runAllTimersAsync();
    await done;
    expect(WebviewManager.createWebview.mock.calls.map(c => c[0].id)).toEqual(['t1', 't4']);
    expect(HorizontalTabs.render).toHaveBeenCalledTimes(1);
    expect(TabManager.persistTabs).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
    delete globalThis.WebviewManager; delete globalThis.HorizontalTabs;
  });
});

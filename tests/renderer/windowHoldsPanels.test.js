// @vitest-environment jsdom
//
// The window draws its own X, minimize and maximize, so work nobody can see makes them dead (see windowHolds.test.js). This file is the
// panels' share: closed Settings, the Library's catalogue, the Toolbox, and the Turkish pass over panels that are not shown.
// jsdom has no layout: that the browser really skips the off-screen sections is checked in the real app.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

require('../../src/renderer/js/vex-utils.js');
const { VexIcons } = require('../../src/renderer/js/vex-icons.js');
const { VexSettingsGroups } = require('../../src/renderer/js/vex-settings-groups.js');
const { SettingsUI } = require('../../src/renderer/js/settings-ui.js');
const { SettingsOrganize } = require('../../src/renderer/js/settings-organize.js');
const { SettingsPane } = require('../../src/renderer/js/settings-pane.js');
const { VexI18nUI } = require('../../src/renderer/js/i18n-ui.js');

const wait = (ms) => new Promise(r => setTimeout(r, ms));
const show = (panel) => {
  globalThis.SidebarManager.activePanel = panel;
  document.querySelectorAll('#panels-container > .panel').forEach((p) => { p.style.display = p.id === 'panel-' + panel ? '' : 'none'; });
  document.dispatchEvent(new CustomEvent('vex:panel-changed', { detail: { panel, beside: null } }));
};

beforeEach(() => {
  localStorage.clear();
  Object.assign(globalThis, { VexIcons, VexSettingsGroups, SettingsUI, SettingsOrganize, SettingsPane });
  globalThis.SidebarManager = { activePanel: null, sidePanel: null };
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  VexSettingsGroups._owed.clear();
  for (const k of ['SidebarManager', 'VexI18nUI', 'ResizeObserver', 'FeatureDetails', 'FeatureFaq', 'FeatureIntents']) delete globalThis[k];
  delete window.VexLazy;
});

describe('Settings while it is closed', () => {
  let root;
  beforeEach(() => {
    globalThis.ResizeObserver = class { observe() {} };
    document.body.innerHTML = '<div id="panels-container"><div class="panel" id="panel-settings" data-pane="1"><div class="settings-content"><div class="setting-group" id="g"></div></div></div></div>';
    root = document.querySelector('.settings-content');
    show('settings');
    SettingsPane._watch(root, root.parentElement);
    SettingsUI._watchLayout(root);
    SettingsOrganize._watcher = null;
    SettingsOrganize._watch(root);
  });
  const spies = () => ['refresh', 'apply', '_layout'].map((fn, i) => vi.spyOn([SettingsPane, SettingsOrganize, SettingsUI][i], fn).mockReturnValue(false));

  it('does none of its three passes, and each owed one once when it is shown again', async () => {
    await wait(250);
    show(null);
    const all = spies();
    for (let i = 0; i < 4; i++) { root.appendChild(document.createElement('div')).className = 'setting-group'; await wait(5); }
    await wait(250);
    expect(all.map(s => s.mock.calls.length)).toEqual([0, 0, 0]);
    show('settings');
    await wait(250);
    expect(all.map(s => s.mock.calls.length)).toEqual([1, 1, 1]);
  });

  it('a pass asked for just before leaving waits too', async () => {
    await wait(250);
    const all = spies();
    root.appendChild(document.createElement('div')).className = 'setting-group';
    await Promise.resolve();   // the watchers have heard of it; their frame and their timer have not come
    show(null);
    await wait(250);
    expect(all.map(s => s.mock.calls.length)).toEqual([0, 0, 1]);   // the placement was done at once, for the open page
    show('settings');
    await wait(250);
    expect(all.map(s => s.mock.calls.length)).toEqual([1, 1, 1]);
  });
});

describe('coming back to Settings after its sections were released', () => {
  it('builds each released section as a step of its own, once, and has the menu made again', () => {
    document.body.innerHTML = '<div id="panel-settings"><div class="settings-content"></div></div>';
    const built = [];
    VexSettingsGroups._defs.clear();
    for (const id of ['one', 'two', 'three']) VexSettingsGroups._defs.set(id, { title: id, keywords: '', before: id === 'three' ? 'one' : '', build: null, render: () => built.push(id) });
    VexSettingsGroups.inject();
    expect(VexSettingsGroups.steps()).toEqual([]);                 // all there: nothing to bring back
    SettingsUI._seen = 'as before';
    expect(VexSettingsGroups.release()).toBe(3);
    expect(SettingsUI._seen).toBe(null);
    built.length = 0;
    const steps = VexSettingsGroups.steps();
    expect(steps).toHaveLength(3);
    steps[0][1]();
    expect(built).toEqual(['one']);
    steps.slice(1).forEach(s => s[1]());
    expect(VexSettingsGroups.inject()).toBe(3);
    expect(built).toEqual(['one', 'two', 'three']);                // not built a second time by the menu pass that follows
    expect([...document.querySelectorAll('.setting-group')].map(g => g.id)).toEqual(['setting-three', 'setting-one', 'setting-two']);
    VexSettingsGroups.inject();
    expect(built).toHaveLength(6);                                 // the next open draws them fresh, as always
    VexSettingsGroups._defs.clear();
  });
});

describe('the hints of a Settings section', () => {
  let g, el, measure;
  beforeEach(() => {
    document.documentElement.removeAttribute('data-theme');
    document.body.innerHTML = '<div class="setting-group" id="g"><div><span id="s">A line of text that is no hint</span></div></div>';
    g = document.getElementById('g');
    el = document.getElementById('s');
    // jsdom works out no inherited styles: small and grey is a class here.
    measure = vi.spyOn(SettingsPane, '_smallGrey').mockImplementation((e) => !!e.closest('.grey') || document.documentElement.dataset.theme === 'greyer');
  });
  const hints = () => SettingsPane._hints(g, SettingsPane._mutedColor());

  it('measures a text once, not at every refresh or change of category', () => {
    document.body.innerHTML = '<div id="panel-settings"></div>';
    document.getElementById('panel-settings').append(g);
    expect(hints()).toEqual([]);
    const first = measure.mock.calls.length;
    expect(first).toBeGreaterThan(0);
    hints();
    document.getElementById('panel-settings').dataset.paneCat = 'Appearance';
    hints();
    expect(measure.mock.calls.length).toBe(first);
  });

  it('measures again when the theme changes', () => {
    expect(hints()).toEqual([]);
    document.documentElement.setAttribute('data-theme', 'greyer');
    expect(hints()).toContain(el);
    document.documentElement.removeAttribute('data-theme');
  });

  it('measures again when the classes around the text change', () => {
    expect(hints()).toEqual([]);
    el.parentElement.className = 'grey';
    expect(hints()).toContain(el);
  });

  it('a text that was too short and grew is looked at', () => {
    el.className = 'grey';
    el.textContent = 'short';
    expect(hints()).toEqual([]);
    el.textContent = 'Now a whole explanation';
    expect(hints()).toEqual([el]);
  });
});

describe('the Library', () => {
  const { FeatureLibrary } = require('../../src/renderer/js/feature-library.js');
  const { VexFeatures } = require('../../src/renderer/js/feature-catalog.js');
  let host;
  beforeEach(() => {
    globalThis.VexFeatures = VexFeatures;
    globalThis.CommandBar = { commands: [] };
    window.escapeHtml = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    window.showToast = vi.fn();
    document.body.innerHTML = '<div id="host"></div>';
    host = document.getElementById('host');
    Object.assign(FeatureLibrary, { _query: 'memory', _cat: null, _view: null, _intent: null });
  });

  it('draws the list once, when its late files are in', async () => {
    window.VexLazy = { ensure: vi.fn(async () => true) };
    const draw = vi.spyOn(FeatureLibrary, '_drawList');
    FeatureLibrary.render(host);
    expect(draw).not.toHaveBeenCalled();
    await FeatureLibrary._drawn;
    expect(draw).toHaveBeenCalledTimes(1);
    expect(host.querySelector('.flib-card')).toBeTruthy();
  });

  it('says which file failed and still shows the list', async () => {
    window.VexLazy = { ensure: async (src) => { if (src.includes('faq')) throw new Error('no such file'); return true; } };
    FeatureLibrary.render(host);
    await FeatureLibrary._drawn;
    expect(window.showToast).toHaveBeenCalledTimes(1);
    expect(window.showToast).toHaveBeenCalledWith('The questions could not load: no such file', 'error');
    expect(host.querySelector('.flib-card')).toBeTruthy();
  });

  it('writes what a card opens to when it is first opened, with working buttons', () => {
    FeatureLibrary._query = '';
    FeatureLibrary._cat = 'privacy';
    FeatureLibrary.render(host);
    expect(host.querySelectorAll('.flib-more > *').length).toBe(0);
    const card = [...host.querySelectorAll('.flib-card')].find(c => VexFeatures.actions(VexFeatures.get(c.dataset.id)).length);
    const head = card.querySelector('.flib-head');
    head.click();
    const open = vi.spyOn(FeatureLibrary, 'open').mockReturnValue(undefined);
    card.querySelector('[data-act]').click();
    expect(open).toHaveBeenCalledTimes(1);
    const button = card.querySelector('[data-act]');
    head.click(); head.click();
    expect(card.querySelector('[data-act]')).toBe(button);
  });

  it('names the same four neighbours as going through the whole catalogue does', () => {
    for (const f of VexFeatures.ITEMS) {
      const want = VexFeatures.ITEMS.filter(o => o.cat === f.cat && o.id !== f.id).slice(0, 4).map(o => VexFeatures.nameOf(o));
      expect(FeatureLibrary.card(f).near, f.id).toEqual(want);
    }
  });

  it('opens on one entry even when its files are still loading', async () => {
    let arrive;
    window.VexLazy = { ensure: () => new Promise((r) => { arrive = r; }) };
    Element.prototype.scrollIntoView = () => {};
    vi.stubGlobal('CSS', { escape: (v) => v });
    globalThis.SidebarManager.openPanel = () => FeatureLibrary.render(host);
    vi.spyOn(FeatureLibrary, '_faqData').mockResolvedValue(true);
    vi.spyOn(FeatureLibrary, '_intentData').mockResolvedValue(true);
    FeatureLibrary.openAt('notes');
    await wait(200);
    expect(host.querySelector('.flib-card')).toBeNull();
    arrive(true);
    await vi.waitFor(() => expect(host.querySelector('.flib-card.open[data-id="notes"] .flib-acts')).toBeTruthy(), 5000);
  });
});

describe('the Toolbox list', () => {
  const { Toolbox } = require('../../src/renderer/js/toolbox.js');
  const sections = () => [...document.querySelectorAll('#tb-list .tb-section')];

  it('reads the favourites once a painting, and still marks the right stars', () => {
    localStorage.setItem(Toolbox.FAVOURITES_KEY, JSON.stringify([Toolbox.all()[0].id]));
    document.body.innerHTML = '';
    const read = vi.spyOn(Toolbox, 'favourites');
    Toolbox.open();
    expect(read).toHaveBeenCalledTimes(1);
    const on = [...document.querySelectorAll('.tb-fav')].filter(s => s.title === 'Remove from favourites');
    expect(on.length).toBe(2);   // in Favourites, and in its own family
  });

  it('lets the browser leave out the sections out of view, with a height for each', () => {
    document.body.innerHTML = '';
    Toolbox.open();
    expect(sections().length).toBeGreaterThan(2);
    for (const s of sections()) {
      expect(s.style.contentVisibility).toBe('auto');
      expect(s.getAttribute('style')).toMatch(/contain-intrinsic-height: auto \d+px/);
    }
  });

  it('uses real heights when it goes back to a scroll position', () => {
    document.body.innerHTML = '';
    Toolbox.open({ q: '', fam: 'all', scroll: 300 });
    expect(sections().every(s => s.style.contentVisibility === 'visible')).toBe(true);
  });
});

describe('the Turkish pass over the window', () => {
  const text = (id) => document.getElementById(id).textContent;
  beforeEach(() => {
    globalThis.VexI18nUI = VexI18nUI;
    localStorage.setItem('vex.lang', '"tr"');
    document.body.innerHTML = '<div id="panels-container"><div class="panel" id="panel-settings" style="display:none"><p id="hid">Settings</p></div>'
      + '<div class="panel" id="panel-notes"><p id="seen">Settings</p></div></div>';
  });

  it('leaves a hidden panel alone and does it when the panel is shown', async () => {
    const each = vi.spyOn(VexI18nUI, 'translateEl');
    VexI18nUI.apply();
    expect(text('seen')).toBe('Ayarlar');
    expect(text('hid')).toBe('Settings');
    document.getElementById('panel-settings').insertAdjacentHTML('beforeend', '<p id="late">Downloads</p>');
    await wait(60);
    expect(each.mock.calls.some(([el]) => el.closest('#panel-settings'))).toBe(false);
    show('settings');
    await wait(60);
    expect(text('hid')).toBe('Ayarlar');
    expect(text('late')).toBe('İndirilenler');
  });

  it('reads the language again only when it has changed', () => {
    expect(VexI18nUI.locale()).toBe('tr');
    const parse = vi.spyOn(JSON, 'parse');
    for (let i = 0; i < 50; i++) VexI18nUI.locale();
    expect(parse).not.toHaveBeenCalled();
    localStorage.setItem('vex.lang', 'en');
    expect(VexI18nUI.locale()).toBe('en');
    localStorage.setItem('vex.lang', 'tr');
    expect(VexI18nUI.locale()).toBe('tr');
  });

  it('a setting is found by its Turkish name before Settings was ever opened', () => {
    const { VexSettingsControl } = require('../../src/renderer/js/settings-control.js');
    document.getElementById('panel-settings').innerHTML = '<label for="x">Downloads</label><input type="checkbox" id="x">';
    expect(VexSettingsControl.controls().map(c => c.label)).toEqual(['İndirilenler']);
  });

  it('puts the English back in a panel that is hidden by then', async () => {
    show('settings');
    await wait(60);
    show('notes');
    localStorage.setItem('vex.lang', '"en"');
    VexI18nUI.revert();
    expect(text('hid')).toBe('Settings');
    expect(document.querySelectorAll('[data-i18n-text]').length).toBe(0);
  });

  it('a section that quotes the rows of Settings finds them translated', () => {
    document.getElementById('panel-settings').innerHTML = '<div class="settings-content"><p id="row">Downloads</p></div>';
    show('settings');
    let quoted = '';
    VexSettingsGroups._defs.clear();
    VexSettingsGroups._defs.set('quote', { title: 'Q', keywords: '', before: '', build: null, render: () => { quoted = text('row'); } });
    VexSettingsGroups.inject();
    VexSettingsGroups._defs.clear();
    expect(quoted).toBe('İndirilenler');
  });
});

// === Settings as one category at a time ======================================
//
// The owner (2026-11-01): "I thought you merged settings, it is still very bad". Settings was one long scroll of some
// 250 small cards, each with a title and often one switch. Now:
//
//   * the list on the left chooses a category, and the right side shows ONLY that category (General is the first);
//   * the sections of a category are gathered into a few CARDS (3 to 6) with a title each: a section stays the element
//     it always was (same id, same controls, same listeners), it is only shown as a sub-section of its card;
//   * a section that holds one switch or one button is a plain row of its card, not a card of its own;
//   * a search is a list of settings in the main pane (js/settings-find.js), not a filter of cards.
//
// Nothing is removed or moved to another parent: this file sets attributes and classes, and css/settings-pane.css draws
// them. A section a module registers later (js/vex-settings-groups.js) is a section like the others, so it lands in the
// card its heading belongs to. Developer mode still decides which sections show (css/simple-mode.css).
const SettingsPane = {
  DEFAULT: 'General',

  // The cards of each category, in order: [title, { cats: old category names, heads: starts of English headings }].
  // A heading rule beats a category rule; a section that fits no card goes in the first card of its category.
  CARDS: {
    'General': [
      ['Basics', { cats: ['General', 'Location', 'Profiles'], heads: ['default browser'] }],
      ['Start page and daily helpers', { cats: ['Personalization'] }],
      ['Workspaces', { cats: ['Workspaces'] }],
      ['Viewers and players', { cats: ['Browser'] }],
    ],
    'Appearance': [
      ['Look and theme', { cats: ['Appearance'], heads: ['appearance', 'gui style', 'tab layout', 'vex packs', 'your name on this look', 'theme'] }],
      ['Wallpapers and start page', { heads: ['wallpapers', 'new tab layout'] }],
      ['Effects and sounds', { heads: ['mouse cursor', 'click effect', 'sounds'] }],
      ['Reading', { cats: ['Reading'] }],
    ],
    'Privacy and security': [
      ['Tracking and protection', { cats: ['Privacy'], heads: ['privacy', 'safer', 'web safety', 'paste-and-run', 'startup check'] }],
      ['Site permissions', { cats: ['Permissions'], heads: ['site settings', 'site permissions', 'permission hygiene'] }],
      ['Locks and routing', { heads: ['route all of vex', 'private routing', 'encrypted profile lock', 'secure lock', 'containers per site'] }],
      ['When something goes wrong', { heads: ['if something went wrong', 'signed in to', 'what am i signed', 'sign-in: ', 'meeting transcript', 'terms of service', 'unblock centre'] }],
    ],
    'Passwords and sign-in': [
      ['Passwords', { cats: ['Passwords'] }],
      ['Passkeys', { cats: ['Passkeys'] }],
      ['Autofill and cards', { cats: ['Autofill'] }],
    ],
    'Sync and backup': [
      ['Sync', { cats: ['Sync'] }],
      ['Cloud services', { cats: ['Cloud'] }],
      ['Your data', { cats: ['Data'] }],
    ],
    'Downloads and files': [
      ['Downloads', { cats: ['Downloads'] }],
      ['Library', { cats: ['Library'] }],
    ],
    'Tabs and performance': [
      ['Startup and sessions', { cats: ['Sessions'] }],
      ['Speed and memory', { cats: ['Performance'] }],
      ['Tabs', { cats: ['Tab Groups'] }],
      ['History and recall', { cats: ['History', 'Recall'] }],
    ],
    'Sidebar and toolbar': [
      ['Sidebar', { cats: ['Sidebar'] }],
      ['Toolbar and layout', { cats: ['Layout'] }],
      ['Keyboard shortcuts', { cats: ['Shortcuts'] }],
    ],
    'AI': [
      ['AI assistant', { cats: ['AI'] }],
      ['Personas and memory', { cats: ['Personas', 'AI Memory'] }],
      ['On-device, MCP and skills', { cats: ['On-Device', 'MCP', 'Skills'] }],
      ['AI history', { cats: ['AI History'] }],
    ],
    'Focus and study': [
      ['Focus', { cats: ['Focus OS', 'Focus'] }],
      ['Study and research', { cats: ['Knowledge'] }],
    ],
    'Extras and fun': [
      ['Extensions and boosts', { cats: ['Extensions', 'Boosts'] }],
      ['Browsing extras', { cats: ['Extras', 'Chains'] }],
      ['Play', { cats: ['Play'] }],
    ],
    'Developer': [
      ['Developer', { cats: ['Developer'] }],
      ['Vex health', { cats: ['Vex health'] }],
    ],
    'About and updates': [
      ['About Vex', { cats: ['About'] }],
    ],
  },

  // Developer mode would otherwise list every advanced section of a long category one under the other (Extras and fun was 14 screens).
  // For these categories it shows the COMMON advanced sections (by the start of their English heading; "=" means the whole heading)
  // and gathers the rest behind ONE named fold at the end of the category, "Rarely used: A, B, C". Nothing is removed: the sections
  // stay in the page, a search or a deep link opens the fold, and the fold opens in place.
  COMMON: {
    'General': ['=profiles', 'search by what you want', '=location', '=personalization', '=workspaces', 'idle workspaces'],
    'Appearance': ['vex packs', 'new tab layout', 'mouse cursor', 'click effect', 'sounds'],
    'Sidebar and toolbar': ['links and panels', 'panels and messages', '=layout', 'reader layouts'],
    'Privacy and security': ['privacy report card', 'safer web', 'web safety', 'route all of vex', 'secure lock options', 'encrypted profile lock', 'permission hygiene'],
    'Tabs and performance': ['session recovery', 'guest session', '=performance', 'on battery', 'smart tab grouping', 'tab comforts', 'recall', 'time travel', 'find by time'],
    'AI': ['connect an ai', 'ai backend', 'where ai runs', 'ai spend cap', 'ai personas', 'ai memory', 'ai skills', 'on-device', 'mcp servers', 'ai history', 'long documents'],
    'Focus and study': ['=focus', 'co-op focus timer', 'distraction budget', 'focus os', 'breaks', 'study block', 'focus block length', 'ask before distracting', 'knowledge base', 'flashmind', 'listen to articles', 'explain this page', 'research board', 'meeting copilot'],
    'Extras and fun': ['chrome extensions', 'extension audit', 'extension changes', '=boosts', 'userscripts', 'page actions', 'page recorder', 'command chains', 'page watcher', 'media control', 'volume: ', 'mouse gesture editor', 'profile and medals'],
    'Developer': ['developer desk', 'minimal vex', 'health check', 'diagnostics', 'feature switches', 'feature usage', 'search index', 'usage counts', 'new for you', 'what i changed', 'what’s new for me', 'what\'s new for me'],
  },

  // Turkish for what this file and js/settings-find.js write (the English text is the key, as in js/i18n-ui.js).
  TR: {
    'Basics': 'Temel ayarlar',
    'Start page and daily helpers': 'Başlangıç sayfası ve günlük yardımcılar',
    'Workspaces': 'Çalışma alanları',
    'Viewers and players': 'Görüntüleyiciler ve oynatıcılar',
    'Look and theme': 'Görünüm ve tema',
    'Wallpapers and start page': 'Duvar kâğıtları ve başlangıç sayfası',
    'Effects and sounds': 'Efektler ve sesler',
    'Reading': 'Okuma',
    'Tracking and protection': 'İzleme ve koruma',
    'Site permissions': 'Site izinleri',
    'Locks and routing': 'Kilitler ve yönlendirme',
    'When something goes wrong': 'Bir şey ters giderse',
    'Passwords': 'Parolalar',
    'Passkeys': 'Geçiş anahtarları',
    'Autofill and cards': 'Otomatik doldurma ve kartlar',
    'Sync': 'Eşitleme',
    'Cloud services': 'Bulut hizmetleri',
    'Your data': 'Verileriniz',
    'Downloads': 'İndirmeler',
    'Library': 'Kitaplık',
    'Startup and sessions': 'Açılış ve oturumlar',
    'Speed and memory': 'Hız ve bellek',
    'Tabs': 'Sekmeler',
    'History and recall': 'Geçmiş ve anımsama',
    'Sidebar': 'Kenar çubuğu',
    'Toolbar and layout': 'Araç çubuğu ve düzen',
    'Keyboard shortcuts': 'Klavye kısayolları',
    'AI assistant': 'Yapay zekâ asistanı',
    'Personas and memory': 'Kişilikler ve bellek',
    'On-device, MCP and skills': 'Cihaz üstü, MCP ve beceriler',
    'AI history': 'Yapay zekâ geçmişi',
    'Focus': 'Odak',
    'Study and research': 'Çalışma ve araştırma',
    'Extensions and boosts': 'Eklentiler ve güçlendirmeler',
    'Browsing extras': 'Gezinme ekstraları',
    'Play': 'Oyun',
    'Developer': 'Geliştirici',
    'Vex health': 'Vex sağlığı',
    'About Vex': 'Vex hakkında',
    'Open': 'Aç',
    'Show more': 'Daha fazla göster',
    'Developer mode': 'Geliştirici modu',
    'No settings match': 'Hiçbir ayar uymuyor:',
    'Try Ctrl+K for commands and features.': 'Komutlar ve özellikler için Ctrl+K’yı deneyin.',
    'Search results': 'Arama sonuçları',
    '1 result': '1 sonuç',
    'results': 'sonuç',
    'Clear search': 'Aramayı temizle',
    'More options': 'Daha fazla seçenek',
    'Show all': 'Tümünü göster',
    'Advanced': 'Gelişmiş',
    'Rarely used': 'Nadiren kullanılan',
    'Feature switches': 'Özellik anahtarları',
  },

  // ---- which card a section belongs to --------------------------------------------------------
  _english(g) {
    const el = g.querySelector('.setting-label');
    if (!el) return '';
    return String(typeof VexI18nUI !== 'undefined' && VexI18nUI.english ? VexI18nUI.english(el) : el.textContent).trim().toLowerCase();
  },
  // { top, title, index } for a section.
  cardOf(g, cat, top) {
    const list = this.CARDS[top] || [];
    const head = this._english(g);
    let hit = list.findIndex(([, r]) => (r.heads || []).some(p => head.startsWith(p)));
    if (hit < 0) hit = list.findIndex(([, r]) => (r.cats || []).includes(cat.name));
    if (hit < 0) hit = 0;
    return { top, title: list[hit] ? list[hit][0] : top, index: hit };
  },
  // Is this an advanced section that Developer mode keeps behind the category's "Rarely used" fold?
  isRare(g, top) {
    const list = this.COMMON[top];
    if (!list) return false;
    const head = this._english(g);
    if (typeof SettingsUI !== 'undefined' && SettingsUI.tierOf(head) === 'basic') return false;
    return !list.some(p => (p[0] === '=' ? head === p.slice(1) : head.startsWith(p)));
  },
  // Sort key inside a category: the card, so the sections of a card sit together; the rare ones come after all the common cards.
  cardRank(g, cat, top) { return this.cardOf(g, cat, top).index + (this.isRare(g, top) ? 6 : 0); },

  _t(text) {
    if (typeof VexI18nUI === 'undefined' || VexI18nUI.locale() !== 'tr') return text;
    return this.TR[text] || text;
  },

  // Add the Turkish above to the interface table once, so the search and the breadcrumbs read both languages.
  registerTr() {
    if (typeof VexI18nUI === 'undefined' || !VexI18nUI.TABLE || !VexI18nUI.TABLE.tr) return 0;
    let n = 0;
    for (const [en, tr] of Object.entries(this.TR)) {
      if (en === 'results') continue;
      if (!(en in VexI18nUI.TABLE.tr)) { VexI18nUI.TABLE.tr[en] = tr; n++; }
    }
    return n;
  },

  // ---- the page --------------------------------------------------------------------------------
  panel(root) { return (root && root.parentElement) || null; },

  _sections(root) { return Array.from(root.children).filter(el => el.classList.contains('setting-group')); },

  // Developer mode, a reveal or the "show advanced" switch: the same test as css/simple-mode.css.
  _shown(g, panel) {
    if (g.hidden || g.style.display === 'none') return false;
    return this._tierShown(g, panel) && !(g.dataset.rare && !g.classList.contains('set-rare-open'));
  },
  _tierShown(g, panel) {
    if (g.dataset.tier !== 'advanced') return true;
    return document.body.dataset.uiMode !== 'simple' || g.classList.contains('set-revealed') || panel.classList.contains('set-show-advanced');
  },

  // ---- the "Rarely used" fold at the end of a long category (Developer mode) ----------------------
  _rareOpen: new Set(),
  _setRare(root, key, on) {
    if (on) this._rareOpen.add(key); else this._rareOpen.delete(key);
    this._applyRare(root, key, on);
  },
  _applyRare(root, key, on) {
    for (const g of this._sections(root)) {
      if (g.dataset.rare && g.dataset.navKey === key && g.classList.contains('set-rare-open') !== on) g.classList.toggle('set-rare-open', on);
    }
  },
  // A search result or a deep link inside a folded section opens the fold.
  revealRare(g) {
    if (!g || !g.dataset || !g.dataset.rare || g.classList.contains('set-rare-open')) return;
    const root = g.parentElement;
    this._setRare(root, g.dataset.navKey, true);
    this.refresh(root);
  },
  _rareBar(root, key, panel) {
    let bar = root.querySelector(':scope > .set-rare-bar');
    const rare = this._sections(root).filter(g => g.dataset.rare && this._inCategory(g, key) && !g.hidden && g.style.display !== 'none' && this._tierShown(g, panel));
    if (!rare.length || !this._sections(root).some(g => this._inCategory(g, key) && !g.dataset.rare && !g.hidden && g.style.display !== 'none' && this._tierShown(g, panel))) { if (bar && !bar.hidden) bar.hidden = true; return; }
    const open = rare.some(g => g.classList.contains('set-rare-open'));
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'set-rare-bar';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'set-rare-btn';
      btn.innerHTML = (typeof VexIcons !== 'undefined' ? VexIcons.svg('chevron-down', { size: 14 }) : '') + '<span class="set-rare-title"></span><span class="set-rare-names"></span><span class="set-rare-count"></span>';
      btn.addEventListener('click', () => { const k = bar.dataset.navKey; this._setRare(root, k, !this._rareOpen.has(k)); this.refresh(root); });
      bar.appendChild(btn);
    }
    const names = rare.map(g => { const l = g.querySelector('.setting-label'); return l ? l.textContent.replace(/\s+/g, ' ').trim() : ''; }).filter(Boolean);
    const btn = bar.firstChild;
    const title = this._t('Rarely used');
    if (btn.querySelector('.set-rare-title').textContent !== title) btn.querySelector('.set-rare-title').textContent = title;
    const list = names.join(', ');
    if (btn.querySelector('.set-rare-names').textContent !== list) { btn.querySelector('.set-rare-names').textContent = list; btn.title = title + ': ' + list; }
    const count = '(' + rare.length + ')';
    if (btn.querySelector('.set-rare-count').textContent !== count) btn.querySelector('.set-rare-count').textContent = count;
    if (btn.getAttribute('aria-expanded') !== String(open)) btn.setAttribute('aria-expanded', String(open));
    if (bar.dataset.navKey !== key) bar.dataset.navKey = key;
    if (bar.classList.contains('set-pane-off')) bar.classList.remove('set-pane-off');
    if (bar.hidden) bar.hidden = false;
    const prev = rare[0].previousElementSibling;
    const anchor = prev && prev.classList.contains('set-card-title') ? prev : rare[0];
    if (bar.nextElementSibling !== anchor) anchor.before(bar);
  },

  // Is this section's category the one on screen?
  _inCategory(el, key) { return el.dataset.navKey === key; },

  select(root, key) {
    const panel = this.panel(root);
    if (!panel) return null;
    panel.dataset.paneCat = key;
    for (const el of root.children) {
      if (!el.dataset || !el.dataset.navKey) continue;
      el.classList.toggle('set-pane-off', !this._inCategory(el, key));
    }
    this.refresh(root);
    const nav = panel.querySelector('.set-nav');
    if (nav) nav.querySelectorAll('.set-nav-chip').forEach((chip) => {
      if (chip.dataset.navKey === key) chip.setAttribute('aria-current', 'true'); else chip.removeAttribute('aria-current');
    });
    root.scrollTop = 0;
    if (typeof SettingsUI !== 'undefined') SettingsUI._layout(root);
    return key;
  },

  // The cards of the category on screen: the first section of each run of one card gets the card's title and rounded
  // top, the last the rounded bottom. Only writes what changed (a write would wake the watcher below).
  refresh(root) {
    const panel = this.panel(root);
    if (!panel || !panel.dataset.pane) return 0;
    const key = panel.dataset.paneCat || this.DEFAULT;
    const mark = (g, cls, title) => {
      for (const c of ['set-card-first', 'set-card-mid', 'set-card-last', 'set-card-only']) if (c !== cls && g.classList.contains(c)) g.classList.remove(c);
      if (cls && !g.classList.contains(cls)) g.classList.add(cls);
    };
    // A category with nothing but rarely used sections has nothing to fold them under: they are all shown.
    const mine = this._sections(root).filter(g => this._inCategory(g, key) && !g.hidden && g.style.display !== 'none' && this._tierShown(g, panel));
    this._applyRare(root, key, this._rareOpen.has(key) || !mine.some(g => !g.dataset.rare));
    const shown = this._sections(root).filter(g => this._inCategory(g, key) && this._shown(g, panel));
    shown.forEach(g => this.densify(g, key));
    // Everything is read before the first section is changed: a read after a change makes the browser work out the whole page again,
    // and one per section held the window for seconds on a real profile.
    const muted = this._mutedColor();
    const hints = shown.map(g => this._hints(g, muted));
    shown.forEach((g, i) => this.tidy(g, hints[i]));
    this._sections(root).forEach(g => { if (!shown.includes(g)) mark(g, '', ''); });
    // The runs of sections of one card.
    const runs = [];
    for (const g of shown) {
      const last = runs[runs.length - 1];
      if (last && last[0].dataset.card === g.dataset.card && !last[0].dataset.rare === !g.dataset.rare) last.push(g); else runs.push([g]);
    }
    // A card that would hold a single switch or button is not a card: its section joins the card before it (the first one, the card
    // after it). That is the "Options" of a category.
    const controls = (run) => run.reduce((n, g) => n + g.querySelectorAll('input:not([type="hidden"]), select, textarea, button:not(.set-info-btn):not(.set-more-btn):not(.set-advanced-toggle)').length, 0);
    for (let i = 0; i < runs.length && runs.length > 1;) {
      if (controls(runs[i]) > 1) { i++; continue; }
      if (i > 0) { runs[i - 1].push(...runs[i]); runs.splice(i, 1); }
      else { runs[1].unshift(...runs[0]); runs.splice(0, 1); }
    }
    const wanted = new Map();
    for (const run of runs) {
      run.forEach((g, k) => {
        const cls = run.length === 1 ? 'set-card-only' : k === 0 ? 'set-card-first' : k === run.length - 1 ? 'set-card-last' : 'set-card-mid';
        mark(g, cls, '');
      });
      wanted.set(run[0], this._t(run[0].dataset.card || ''));
    }
    // The page's title: the category on screen.
    let pt = root.querySelector(':scope > .set-page-title');
    if (!pt) {
      pt = document.createElement('div');
      pt.className = 'set-page-title';
      pt.setAttribute('role', 'heading');
      pt.setAttribute('aria-level', '1');
      const results = root.querySelector(':scope > .set-results');
      if (results) results.after(pt); else root.prepend(pt);
    }
    if (pt.dataset.key !== key) { pt.dataset.key = key; pt.textContent = this._t(key); }
    // The card's title is a line of its own above its first section.
    for (const t of Array.from(root.querySelectorAll(':scope > .set-card-title'))) {
      const next = t.nextElementSibling;
      if (!wanted.has(next) || wanted.get(next) !== t.textContent) t.remove();
    }
    for (const [first, text] of wanted) {
      const prev = first.previousElementSibling;
      if (prev && prev.classList.contains('set-card-title')) continue;
      const t = document.createElement('div');
      t.className = 'set-card-title';
      t.setAttribute('role', 'heading');
      t.setAttribute('aria-level', '2');
      t.textContent = text;
      if (typeof VexI18nUI !== 'undefined' && VexI18nUI.locale() === 'tr') t.lang = 'tr';
      first.before(t);
    }
    this._rareBar(root, key, panel);
    this._clamp(shown);
    return runs.length;
  },

  // Called by SettingsUI.enhance once the sections have their navKey: give each its card, make the host for search results, show
  // the category.
  apply(root) {
    const panel = this.panel(root);
    if (!panel) return null;
    this.registerTr();
    panel.dataset.pane = '1';
    let host = root.querySelector(':scope > .set-results');
    if (!host) {
      host = document.createElement('div');
      host.className = 'set-results';
      host.hidden = true;
      root.prepend(host);
    }
    for (const g of this._sections(root)) {
      const cat = SettingsUI._catOf(g);
      const card = this.cardOf(g, cat, SettingsUI.topOf(cat));
      g.dataset.card = card.title;
      if (this.isRare(g, SettingsUI.topOf(cat))) g.dataset.rare = '1'; else delete g.dataset.rare;
    }
    const wanted = panel.dataset.paneCat;
    const available = !!wanted && Array.from(root.children).some(el => el.dataset && el.dataset.navKey === wanted);
    this.select(root, available ? wanted : this.DEFAULT);
    this._watch(root, panel);
    return panel.dataset.paneCat;
  },

  // A module that shows or hides a section later, or Developer mode being switched, changes which sections are on screen.
  _watch(root, panel) {
    if (typeof MutationObserver === 'undefined' || this._watching === root) return;
    this._watching = root;
    let queued = false;
    const hidden = () => typeof VexSettingsGroups !== 'undefined' && VexSettingsGroups.waitForShown('pane', again);
    const again = () => {
      if (queued || hidden()) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; if (!hidden()) SettingsPane.refresh(root); });
    };
    // Only a section itself matters (a deeper element changing its style is not a section shown or hidden).
    new MutationObserver((records) => {
      if (records.some(r => r.target === root || r.target.parentElement === root || (r.type === 'childList' && r.target.closest && r.target.closest('.setting-group') && r.target.closest('.setting-group').dataset.navKey === panel.dataset.paneCat))) again();
    }).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'style'] });
    new MutationObserver(again).observe(document.body, { attributes: true, attributeFilter: ['data-ui-mode'] });
    new MutationObserver(again).observe(panel, { attributes: true, attributeFilter: ['class'] });
    root.addEventListener('transitionend', (e) => {
      if (e.propertyName === 'color') this._notGrey = new WeakMap();   // measured on its way to this colour
      again();
    });
  },

  // ---- dense rows ----------------------------------------------------------------------------------
  // A section that is one switch, a switch and its sub-switches, or one button is not a box: it is ONE ROW of the category's
  // list ("Fake update guard   hint   [switch]"; "Help and FAQ   [Open]"). A switch whose own text only repeats the heading
  // ("Use Fake update guard") gives its text to the heading; later switches fold behind a chevron. A heading is kept only for
  // a section with four or more rows, and never when it repeats the category's name. Classes only: nothing is moved or removed.
  _STOP: new Set(['use', 'enable', 'enabled', 'turn', 'on', 'off', 'show', 'the', 'a', 'an', 'your', 'vex', 'to', 'when', 'for', 'of', 'and', 'in', 'is', 'with', 'allow']),
  _words(t) { return String(t || '').toLowerCase().replace(/&/g, ' and ').split(/[^a-z0-9\u00c0-\u024f]+/).filter(w => w && !this._STOP.has(w)); },
  _redundant(a, b) {
    const x = this._words(a), y = this._words(b);
    if (!x.length || !y.length) return false;
    const s = new Set(y);
    return x.filter(w => s.has(w)).length / Math.min(x.length, y.length) >= 0.6;
  },
  _CTL: 'input:not([type="hidden"]), select, textarea, button:not(.set-info-btn):not(.set-more-btn):not(.set-chevron):not(.set-clamp-btn)',
  densify(g, topKey) {
    const head = g.querySelector(':scope > .setting-label');
    const box = g.querySelector(':scope > [data-group-body], :scope > .vex-module-group-body') || g;
    const ctl = g.querySelectorAll(this._CTL);
    const toggles = Array.from(box.children).filter(c => c.matches('.setting-toggle-row') && c.querySelectorAll(this._CTL).length === 1 && c.querySelector('input[type="checkbox"]'));
    const nRows = g.querySelectorAll('.setting-toggle-row, .setting-row, .setting-row-label').length;
    const headText = head ? (typeof VexI18nUI !== 'undefined' && VexI18nUI.english ? VexI18nUI.english(head) : head.textContent) : '';
    let kind = '';
    if (toggles.length >= 1 && toggles.length <= 3 && ctl.length === toggles.length) kind = 'toggle';
    else if (ctl.length >= 1 && ctl.length <= 2 && Array.from(ctl).every(c => c.tagName === 'BUTTON')) kind = 'button';
    else if (ctl.length === 0 && nRows === 0 && head) kind = 'text';
    else if (head && nRows >= 1 && nRows < 4) kind = 'plain';
    const was = g.dataset.dense || '';
    // A section whose shape changed (a module filled it in later) starts from nothing.
    if (was !== kind || (kind === 'toggle' && g.dataset.denseN !== String(toggles.length))) {
      for (const c of ['set-dense', 'set-dense-toggle', 'set-dense-button', 'set-head-off', 'set-plain']) g.classList.remove(c);
      g.querySelectorAll('.set-redundant').forEach(e => e.classList.remove('set-redundant'));
      g.querySelectorAll('.set-sub').forEach(e => e.classList.remove('set-sub'));
      const old = g.querySelector(':scope > .set-chevron'); if (old) old.remove();
      delete g.dataset.open;
    }
    g.dataset.dense = kind;
    g.dataset.denseN = String(toggles.length);
    if (kind === 'toggle') {
      g.classList.add('set-dense', 'set-dense-toggle');
      const first = toggles[0];
      const span = first.querySelector(':scope > span');
      if (span) {
        // The switch's own words repeat the heading: the heading is the row's label.
        if (this._redundant(span.textContent, headText)) {
          span.classList.add('set-redundant');
          const input = first.querySelector('input');
          if (input && !input.getAttribute('aria-label')) input.setAttribute('aria-label', String(headText).replace(/\s+/g, ' ').trim());
        } else if (toggles.length === 1) g.classList.add('set-head-off');
      }
      if (toggles.length > 1) {
        toggles.slice(1).forEach(r => r.classList.add('set-sub'));
        if (!g.querySelector(':scope > .set-chevron')) {
          const ch = document.createElement('button');
          ch.type = 'button';
          ch.className = 'set-chevron';
          ch.setAttribute('aria-expanded', 'false');
          ch.setAttribute('aria-label', this._t('More options'));
          ch.title = this._t('More options');
          ch.innerHTML = typeof VexIcons !== 'undefined' ? VexIcons.svg('chevron-down', { size: 14 }) : '';
          ch.addEventListener('click', () => { const on = g.dataset.open !== '1'; if (on) g.dataset.open = '1'; else delete g.dataset.open; ch.setAttribute('aria-expanded', on ? 'true' : 'false'); });
          (head || g).after(ch);
        }
      }
    } else if (kind === 'button') g.classList.add('set-dense', 'set-dense-button');
    else if (kind === 'text') g.classList.add('set-dense');
    else if (kind === 'plain') g.classList.add('set-head-off', 'set-plain');
    // A heading that repeats the category's name says nothing.
    if (head && topKey && this._words(headText).join(' ') === this._words(topKey).join(' ')) g.classList.add('set-head-off');
    // A heading that repeats the title of its card says nothing either ("Reading & Accessibility" in the card "Reading").
    if (head && g.dataset.card && this._redundant(headText, g.dataset.card)) g.classList.add('set-head-off');
    return kind;
  },

  // ---- one look for every row -----------------------------------------------------------------
  // A hint is ONE line: the small grey text under a label is cut with an ellipsis (its full text is the tooltip), and when it is
  // long (60 characters or more) it moves behind the (i) of its row. The (i) sits at the end of its row's label, never on a line
  // of its own. A button nobody styled gets the one button look (a danger one in the danger colour). Only classes, tooltips and the
  // place of a (i) change; every control keeps its id and listeners. Safe to run again: it marks what it did.
  _LIVE: /err|warn|status|result|state|progress|msg|toast|live|count|empty/i,
  _DANGER: /\b(forget|delete|erase|wipe|remove all|clear all|clear everything|reset|disconnect|sign out|log out|revoke|uninstall|destroy)\b/i,
  _SKIP_BTN: '.btn-primary, .btn-secondary, .btn-danger, .btn-ghost, .btn-link, .set-info-btn, .set-more-btn, .set-chevron, .set-clamp-btn, .set-nav-chip, .set-advanced-toggle, .shortcut-key, [aria-pressed], [aria-selected], [role="tab"], [role="radio"], [role="switch"], [role="menuitem"], [aria-haspopup]',
  _mutedColor() {
    if (typeof document === 'undefined' || !document.body) return '';
    let p = this._probe;
    if (!p || !p.isConnected) {
      p = this._probe = document.createElement('span');
      p.style.cssText = 'position:absolute;visibility:hidden;color:var(--text-muted)';
      document.body.appendChild(p);
    }
    const color = getComputedStyle(p).color;
    // A theme, a look, a text size or a language is written on one of these three: what was measured under another one is measured again.
    const look = [document.documentElement, document.body, document.getElementById('panel-settings')]
      .map(el => (el ? Array.from(el.attributes).filter(a => a.name !== 'data-pane-cat').map(a => a.name + '=' + a.value).join(' ') : '')).join('|') + color;
    if (look !== this._look) { this._look = look; this._notGrey = new WeakMap(); }
    return color;
  },
  _isLive(el) {
    return !!el.closest('[role="alert"], [role="status"], [aria-live]') || this._LIVE.test(el.className && typeof el.className === 'string' ? el.className : '');
  },
  _smallGrey(el, muted) {
    const cs = getComputedStyle(el);
    return parseFloat(cs.fontSize) <= 12.9 && parseFloat(cs.fontWeight) < 600 && !!muted && cs.color === muted;
  },
  // The same, remembering each text that was measured and is not a hint: a refresh asked the style of every one of them again. The classes
  // and styles from the text up to its section are kept with it, so a changed one is measured again.
  _look: '',
  _notGrey: new WeakMap(),
  _isGrey(el, g, muted) {
    let at = g.dataset.dense || '';
    for (let p = el; p && p !== g; p = p.parentElement) at += '|' + p.className + '|' + (p.getAttribute('style') || '');
    if (this._notGrey.get(el) === at) return false;
    if (this._smallGrey(el, muted)) return true;
    this._notGrey.set(el, at);
    return false;
  },
  // A moved (i) is named by the label it now ends.
  _name(btn, host) {
    if (btn.hasAttribute('aria-labelledby')) return;
    const t = (host.textContent || '').trim();
    if (!t || t.length > 90) return;
    if (!host.id) host.id = 'set-info-for-' + (++this._nameSeq);
    if (!btn.id) btn.id = 'set-info-btn-m' + this._nameSeq;
    btn.setAttribute('aria-labelledby', btn.id + ' ' + host.id);
  },
  _nameSeq: 0,
  _BLOCKS: 'div, p, ul, ol, table, button, select, input, textarea, label, h1, h2, h3, h4, .toggle',
  // The texts of a section that are hints and not handled yet. Reads only.
  _hints(g, muted) {
    if (!g || typeof SettingsOrganize === 'undefined') return [];
    return Array.from(g.querySelectorAll(SettingsOrganize.INFO_SELECTOR + ', span, div, p, small')).filter((el) => {
      if (el.dataset.hintDone) return false;
      if ((el.closest('.setting-label, button, .toggle, .set-info-btn, .set-nav, select, code, pre') && !el.matches('div.setting-label > :is(.setting-hint, .setting-info)')) || el.querySelector(this._BLOCKS)) return false;
      if ((el.textContent || '').trim().length < 12) return false;
      return el.matches(SettingsOrganize.INFO_SELECTOR) || this._isGrey(el, g, muted);
    });
  },
  tidy(g, hints = this._hints(g, this._mutedColor())) {
    if (!g || typeof SettingsOrganize === 'undefined') return 0;
    let n = 0;
    // 0. "Use X" feature switches (js/feature-switches.js) sit above the section's real settings and repeat its heading ("Use Slim
    // scrollbars" over "Slim scrollbars"). A section with other rows keeps them in ONE closed fold at its end.
    const fsRows = Array.from(g.querySelectorAll(':scope > .vex-feature-switch'));
    if (fsRows.length && Array.from(g.children).some(c => !c.matches('.vex-feature-switch, .setting-label, .set-info-btn, .set-info-folded, .set-more-btn, .set-more-body, .set-fs-fold, .set-chevron, .set-clamp-btn, script, style') && c.querySelector('input:not([type="hidden"]), select, textarea, button:not(.set-info-btn)'))) {
      const title = this._t('Feature switches');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'set-more-btn set-fs-fold';
      btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = (typeof VexIcons !== 'undefined' ? VexIcons.svg('chevron-down', { size: 14 }) : '') + '<span class="set-more-label"></span><span class="set-more-names"></span><span class="set-more-count"></span>';
      btn.querySelector('.set-more-label').textContent = title;
      const names = fsRows.map(r => { const t = r.querySelector('.setting-label-text'); return t ? t.textContent.replace(/^\s*Use\s+/i, '').trim() : ''; }).filter(Boolean);
      btn.querySelector('.set-more-names').textContent = names.slice(0, 4).join(', ');
      btn.querySelector('.set-more-count').textContent = '(' + fsRows.length + ')';
      btn.title = title + ': ' + names.join(', ');
      const body = document.createElement('div');
      body.className = 'set-fs-body';
      btn.addEventListener('click', () => {
        const open = !body.hasAttribute('data-open');
        if (open) body.setAttribute('data-open', ''); else body.removeAttribute('data-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      g.append(btn, body);
      for (const r of fsRows) body.appendChild(r);
      n++;
    }
    // 1. hints
    for (const el of hints) {
      el.dataset.hintDone = '1';
      if (this._isLive(el)) continue;
      if (SettingsOrganize._foldEl(el, { allowId: true })) { n++; continue; }
      el.classList.add('set-hint-line');
      el.addEventListener('mouseenter', () => { el.title = (el.textContent || '').replace(/\s+/g, ' ').trim(); });
      n++;
    }
    // 1b. "Title — explanation" or "Title · explanation" written inside one label: the explanation is the hint line under the title.
    const DASH = /^\s*[—–·•]\s*/;
    for (const el of g.querySelectorAll('.setting-toggle-row > span > :is(span, small), .setting-row-label > :is(span, small), .setting-label > :is(span, small)')) {
      const first = el.firstChild;
      if (el.dataset.dashDone || !first || first.nodeType !== 3 || !DASH.test(first.textContent) || el.querySelector(this._BLOCKS) || el.closest('button, .toggle, .set-info-btn, .set-nav') || this._isLive(el)) continue;
      el.dataset.dashDone = '1';
      el.dataset.hintDone = '1';
      first.textContent = first.textContent.replace(DASH, '');
      el.classList.add('set-sub-hint');
      if (!SettingsOrganize._foldEl(el, { allowId: true })) el.addEventListener('mouseenter', () => { el.title = (el.textContent || '').replace(/\s+/g, ' ').trim(); });
      n++;
    }
    // 1c. a label (with its hint) and, under it, a line of one to three menus or buttons: the controls go to the right of the label.
    const HINTS = '.setting-info, .setting-hint, .set-hint-line, .set-info-btn, .set-info-folded, p.muted';
    for (const d of g.querySelectorAll('div')) {
      if (d.dataset.splitDone || d.closest('.set-split-row, .set-dense, .set-plain, .set-nav') || d.matches('.set-split-row, .set-split-text, [hidden]')) continue;
      const kids = Array.from(d.children);
      if (kids.length < 1 || kids.length > 3 || !kids.every(c => c.matches('select, button:not(.set-info-btn)')) || !kids.some(c => c.matches('select'))) continue;
      let label = d.previousElementSibling;
      const between = [];
      while (label && label.matches(HINTS)) { between.unshift(label); label = label.previousElementSibling; }
      if (!label || label.parentElement !== d.parentElement || label.matches('select, button, input, textarea') || label.querySelector('input, select, textarea, button:not(.set-info-btn)')) continue;
      if (label.matches('label.setting-label') && label.parentElement === g) continue;
      const t = (label.textContent || '').trim();
      if (t.length < 2 || t.length > 200) continue;
      d.dataset.splitDone = '1';
      const row = document.createElement('div');
      row.className = 'set-split-row';
      const words = document.createElement('div');
      words.className = 'set-split-text';
      label.before(row);
      row.append(words);
      words.append(label, ...between);
      d.classList.add('set-split-ctl');
      row.append(d);
      n++;
    }
    // 2. a (i) alone on its own line goes to the end of the label beside it
    const text = (e) => !!e && e.nodeType === 1 && !e.matches('button, .set-info-btn, .set-info-folded, hr') && !e.querySelector('input, select, textarea') && (e.textContent || '').trim().length > 0 && (e.textContent || '').trim().length <= 70 && !e.matches('.set-info-folded, [hidden]');
    const anyText = (e) => !!e && e.nodeType === 1 && !e.matches('button, .set-info-btn, .set-info-folded, hr, [hidden]') && !e.querySelector('input, select, textarea') && (e.textContent || '').trim().length > 0;
    const inline = (btn, host) => {
      // A list laid out as a column (rows drawn at run time): the (i) ends its last row of text, it is not a row of its own.
      const cs = getComputedStyle(host);
      if (/flex/.test(cs.display) && cs.flexDirection === 'column') {
        const last = Array.from(host.children).reverse().find(k => anyText(k) && !k.matches('input, select, textarea'));
        if (last) host = last;
      }
      // A label with its own hint line: the (i) ends the title, above the hint.
      const subHint = host.querySelector(':scope > .set-sub-hint');
      if (subHint) subHint.before(btn); else host.appendChild(btn);
      this._name(btn, host); btn.classList.remove('set-info-btn--line'); btn.classList.add('set-info-btn--inline'); n++; };
    for (const btn of g.querySelectorAll('.set-info-btn--line')) {
      // Inside a label already: it ends that label.
      if (btn.parentElement && btn.parentElement.matches('.setting-row-label, .setting-label, .setting-toggle-row > span')) { inline(btn, btn.parentElement); continue; }
      // The explanation stands before its row: the (i) joins that row.
      let after = btn.nextElementSibling;
      while (after && after.matches('.set-info-folded, .set-info-btn')) after = after.nextElementSibling;
      if (after && after.matches('.setting-toggle-row, .setting-row') && !text(btn.previousElementSibling)) {
        // Like every other row: the (i) sits beside the switch, after the label.
        const lab = after.querySelector(':scope > :is(span, .setting-label-text):first-child:not(.set-redundant)');
        if (lab && after.matches('.setting-toggle-row')) lab.after(btn);
        else if (after.querySelector(':scope > .toggle')) after.querySelector(':scope > .toggle').before(btn);
        else after.appendChild(btn);
        btn.classList.remove('set-info-btn--line'); btn.classList.add('set-info-btn--row'); this._name(btn, after); n++;
        continue;
      }
      // An explanation a few lines under a label-and-menu row (its list of sites in between) explains that row.
      let split = btn.previousElementSibling;
      for (let i = 0; i < 3 && split && !split.matches('.set-split-row'); i++) split = split.previousElementSibling;
      if (split && split.matches('.set-split-row')) {
        const lab = split.querySelector('.set-split-text > :first-child');
        if (lab) { inline(btn, lab); continue; }
      }
      let host = btn.previousElementSibling;
      while (host && !anyText(host) && host.previousElementSibling) host = host.previousElementSibling;
      if (!text(host)) {
        host = btn.nextElementSibling;
        while (host && host.matches('.set-info-folded, .set-info-btn')) host = host.nextElementSibling;
      }
      if (!text(host)) host = btn.previousElementSibling && anyText(btn.previousElementSibling) ? btn.previousElementSibling : host;
      if (host && (text(host) || anyText(host))) { inline(btn, host); continue; }
      // Last resort: the nearest text above it, in any element of the section.
      const walker = document.createTreeWalker(g, NodeFilter.SHOW_TEXT);
      let near = null;
      for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        if (btn.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) break;
        const p = t.parentElement;
        if (!t.textContent.trim() || !p || p.closest('.set-info-folded, button, select, option, script, style, .toggle') || !p.getClientRects().length) continue;
        near = p;
      }
      if (near && !btn.contains(near)) { inline(btn, near); continue; }
      // Nothing above it (the explanation opens the section): the first text below it.
      const down = document.createTreeWalker(g, NodeFilter.SHOW_TEXT);
      let below = null;
      for (let t = down.nextNode(); t && !below; t = down.nextNode()) {
        if (!(btn.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
        const p = t.parentElement;
        if (!t.textContent.trim() || !p || p.closest('.set-info-folded, button, select, option, script, style, .toggle') || !p.getClientRects().length) continue;
        below = p;
      }
      if (below) inline(btn, below);
    }
    // 2b. the same for a section whose heading is off: its (i) goes to the end of its first row's label
    if (g.classList.contains('set-head-off') && !g.classList.contains('set-dense')) {
      const corner = g.querySelector(':scope > .set-info-btn--corner');
      const first = g.querySelector('.setting-toggle-row > span:first-child, .setting-row > label, .setting-row > .setting-label');
      if (corner && first) { first.appendChild(corner); this._name(corner, first); corner.classList.remove('set-info-btn--corner'); corner.classList.add('set-info-btn--inline'); n++; }
    }
    // 2c. a menu that sits straight in a block container (label, menu, label, menu): the container lays them out in rows
    for (const sel of g.querySelectorAll('select')) {
      const p = sel.parentElement;
      if (!p || p.classList.contains('set-flexrows') || p.matches('.setting-toggle-row, .setting-row, label, .set-plain, .set-dense, .set-layout-field')) continue;
      if (getComputedStyle(p).display === 'block') { p.classList.add('set-flexrows'); n++; }
    }
    // 3. one button look
    for (const b of g.querySelectorAll('button')) {
      if (b.dataset.btnDone) continue;
      // Buttons that are one choice among several (Characters / Words): one segmented look.
      if (b.matches('[aria-pressed], [aria-selected], [role="radio"], [role="tab"]') && !b.closest('.set-nav') && b.parentElement.querySelectorAll(':scope > button').length >= 2 && !b.matches('[class*="btn-"], .shortcut-key')) {
        b.dataset.btnDone = '1';
        b.classList.add('btn-seg');
        n++;
        continue;
      }
      if (b.matches(this._SKIP_BTN)) continue;
      const label = (b.textContent || '').trim();
      // A button with only a picture: one icon-button look (28px square), named by its title when it has no name.
      if (!label && b.querySelector('svg, img') && !b.matches('[class*="btn-"], .set-search-clear, .set-nav-chip')) {
        b.dataset.btnDone = '1';
        b.classList.add('btn-icon');
        if (!b.hasAttribute('aria-label') && !b.hasAttribute('aria-labelledby') && b.title) b.setAttribute('aria-label', b.title);
        n++;
        continue;
      }
      if (!label) continue;
      b.dataset.btnDone = '1';
      b.classList.add(/primary/.test(b.className) ? 'btn-primary' : 'btn-secondary');
      if (this._DANGER.test(label) || /danger/i.test(b.className)) b.classList.add('set-btn-danger');
      n++;
    }
    return n;
  },

  // A long list (ten or more items: the extension catalogue, the shortcut keys) shows its first CLAMP_SHOW items and an inline
  // "Show all N" row under them; the rest is in the page, and a focus, a link or a search result inside it opens it.
  CLAMP_ITEMS: 10,
  CLAMP_SHOW: 6,
  _clamp(shown) {
    for (const g of shown) {
      // A list its module drew again has no hidden items left: the row under it goes.
      for (const old of Array.from(g.querySelectorAll('.set-clamp-btn'))) {
        if (!old._list || !old._list.isConnected || !old._list.querySelector(':scope > .set-clamp-hidden')) { if (old._list) { old._list.classList.remove('set-clamped-list'); delete old._list.dataset.clamped; } old.remove(); }
      }
      // A module that drew its whole section again took the row with it: the marks are stale.
      for (const l of Array.from(g.querySelectorAll('[data-clamped]'))) if (!Array.from(g.querySelectorAll('.set-clamp-btn')).some(b => b._list === l)) { l.classList.remove('set-clamped-list'); delete l.dataset.clamped; }
    }
    // Every section is read before the first is changed (see refresh).
    const work = [];
    for (const g of shown) {
      if (g.dataset.clampDone === 'open') continue;
      // Every leaf list of ten or more items (a list that holds no other long list) is clamped.
      const found = [];
      for (const c of g.querySelectorAll('div, ul, ol')) {
        if (c.dataset.clamped || c.closest('.set-info-folded') || c.classList.contains('set-more-body')) continue;
        const kids = Array.from(c.children).filter(k => !k.matches('script, style, [hidden], .set-info-btn, .set-clamp-btn') && k.getClientRects().length);
        if (kids.length < this.CLAMP_ITEMS) continue;
        // Only a list of like items (one kind of row) is a list; a section's own mixed rows are not.
        const kinds = new Map();
        for (const k of kids) { const sig = k.tagName + '.' + (k.classList[0] || ''); kinds.set(sig, (kinds.get(sig) || 0) + 1); }
        const [top, count] = Array.from(kinds).sort((a, b) => b[1] - a[1])[0];
        // The rows of a section's own settings are settings, not items of a list: the Advanced fold handles those.
        if (count / kids.length >= 0.7 && !/\.(setting-toggle-row|setting-row|setting-group|setting-label|setting-row-label)$/.test(top)) found.push({ c, kids });
      }
      const lists = found.filter(x => !found.some(y => y !== x && x.c.contains(y.c)));
      if (lists.length) work.push([g, lists]);
    }
    for (const [g, lists] of work) {
      const box = g.querySelector(':scope > [data-group-body], :scope > .vex-module-group-body') || g;
      for (const best of lists) {
        best.c.dataset.clamped = '1';
        best.c.classList.add('set-clamped-list');
        best.kids.slice(this.CLAMP_SHOW).forEach(k => k.classList.add('set-clamp-hidden'));
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'set-clamp-btn';
        btn.textContent = this._t('Show all') + ' ' + best.kids.length;
        btn._list = best.c;
        btn.addEventListener('click', this._unclamper(g));
        // One list in the group: its row is the LAST row of the group (rows under it stay under the list's rows, not under "Show all").
        if (lists.length === 1 && box !== best.c && box.contains(best.c)) {
          const tail = Array.from(box.children).find(k => k.matches('.set-more-btn'));
          if (tail) tail.before(btn); else box.appendChild(btn);
        } else best.c.after(btn);
      }
      // One waiting listener per section: this runs on every refresh, and a listener made here shared this scope's `found` (the old
      // lists with all their rows), so each refresh kept the personas grid, memory list, etc. of the one before alive.
      this._unclampOnFocus(g);
    }
  },
  // Functions of their own, so a closure holds only the section.
  _unclamper(g) { return () => this.unclamp(g); },
  _unclampOnFocus(g) {
    if (g._clampFocusWaiting) return;
    g._clampFocusWaiting = true;
    g.addEventListener('focusin', () => { g._clampFocusWaiting = false; this.unclamp(g); }, { once: true });
  },
  unclamp(g) {
    if (!g) return;
    const had = !!g.querySelector('.set-clamp-btn, .set-clamp-hidden');
    g.querySelectorAll('.set-clamp-hidden').forEach(k => k.classList.remove('set-clamp-hidden'));
    g.querySelectorAll('.set-clamp-btn').forEach(b => b.remove());
    g.querySelectorAll('.set-clamped-list').forEach(c => { c.classList.remove('set-clamped-list'); delete c.dataset.clamped; });
    if (had) g.dataset.clampDone = 'open';
  },

  // The category a section is in (for a result or a link).
  categoryOf(el) {
    const g = el && el.closest ? el.closest('.setting-group') : null;
    return g ? g.dataset.navKey || null : null;
  },
};

// In this page a hint is ONE line (about 90 characters): only a longer one folds behind its (i).
if (typeof SettingsOrganize !== 'undefined') { SettingsOrganize.INFO_MIN = 90; SettingsOrganize.INLINE_MIN = 90; SettingsOrganize.MORE_AFTER = 7; SettingsOrganize.MORE_SHOWN = 0.4; }

if (typeof window !== 'undefined') window.SettingsPane = SettingsPane;
if (typeof module !== 'undefined' && module.exports) module.exports = { SettingsPane };

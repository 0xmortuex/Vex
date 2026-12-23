// === Vex Tab Manager ===
//
// Owns the in-memory tab list and group list, drives sleep/wake (with scroll
// capture), auto-sleep, drag-drop reordering, recently-closed restore, and the
// vertical-sidebar tab UI. Persists via VexStorage.{saveTabs,saveGroups}.
// Public API: TabManager (singleton). Depends on WebviewManager,
// HorizontalTabs (optional), VexStorage, TabGrouper (optional).

// TODO(Phase 2.5): drag-to-group — drop a tab onto a group header to assign,
// drag a tab out of a group's body to ungroup. Right-click is the only path
// for now; ship without it to keep the diff small.

// Phase 2 group color palette — amber-leaning to match Vex's accent.
// Existing groups keep their previously-saved colors; this palette only
// governs new groups and the color picker.
const GROUP_COLORS = [
  '#d4a574', // amber (default)
  '#9b59b6', // purple
  '#5b8def', // blue
  '#6fbf73', // green
  '#e8c45a', // yellow
  '#e8685a', // red
  '#5ac8c8', // teal
  '#a08574'  // brown
];

// Start page URL — defaults to vex:// protocol, replaced with file:// fallback once resolved
let START_URL = 'vex://start';

// Resolve the file:// fallback URL asynchronously
if (window.vex?.getStartPageUrl) {
  window.vex.getStartPageUrl().then(url => {
    if (url) START_URL = url;
  }).catch(() => {});
}

function isStartPage(url) {
  if (typeof url !== 'string' || !url) return false;
  try {
    const parsed = new URL(url);
    return (parsed.protocol === 'vex:' && parsed.hostname === 'start') ||
      (parsed.protocol === 'file:' && /\/renderer\/start\.html$/i.test(parsed.pathname));
  } catch { return false; }
}

// Build the start-page URL carrying the active theme. At runtime the start page
// loads over file:// (get-start-page-url's fallback), which bypasses the vex://
// protocol theme-baker — so we hand the theme to start.html via a ?theme= query
// it reads on load. Theme source is the same value ThemeManager persists
// (mirrored to localStorage('vex.theme')); falls back to oxford. A vex://start
// base is returned untouched so its server-side baker still handles the theme.
function startUrlWithTheme(base) {
  let theme = 'oxford';
  try {
    if (typeof ThemeManager !== 'undefined' && typeof ThemeManager.getCurrentTheme === 'function') {
      theme = ThemeManager.getCurrentTheme() || theme;
    } else {
      theme = localStorage.getItem('vex.theme') || theme;
    }
  } catch {}
  const url = base || START_URL;
  // Drop any existing query/hash so restored tabs don't stack stale ?theme=.
  const clean = String(url).split('#')[0].split('?')[0];
  if (/^vex:\/\/start/i.test(clean)) return clean; // vex:// handler bakes theme itself
  // A theme of your own carries its colours too (js/theme-studio.js).
  let tc = '';
  try {
    // Match Vex to a wallpaper (js/wallpaper-sync.js) decides what a New Tab wears.
    const synced = window.VexWallpaperSync ? window.VexWallpaperSync.newTabOverride(theme) : null;
    if (synced) theme = synced.id;
    const colors = synced ? synced.colors : (typeof ThemeStudio !== 'undefined' ? ThemeStudio.colorsOf(theme) : null);
    if (colors) tc = '&tc=' + CustomThemes.toQuery(colors);
  } catch (err) { console.error('[Tabs] own theme colours for the New Tab:', err && err.message); }
  return `${clean}?theme=${encodeURIComponent(theme)}${tc}`;
}

// Tab-strip and menu icons. Inline SVG on currentColor so every badge follows
// the active theme (and so no emoji ship in the UI — see the app-wide emoji
// removal). Each helper returns a complete <span>/<svg> snippet ready to drop
// into an innerHTML template.
const TAB_ICONS = {
  // Microphone / camera in use (webview.js relays the guest's getUserMedia).
  mic: '<span class="tab-capture" title="Using the microphone" aria-label="Using the microphone"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2.8" width="6" height="11.2" rx="3"/><path d="M5.6 11.6a6.4 6.4 0 0 0 12.8 0"/><path d="M12 18v3.2M9 21.2h6"/></svg></span>',
  camera: '<span class="tab-capture" title="Using the camera" aria-label="Using the camera"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7.5h4L9 5h6l1.5 2.5h4v12h-17z"/><circle cx="12" cy="13.3" r="3.6"/></svg></span>',
  tor: '<span class="tab-private tor" title="Tor tab — routed through Tor" aria-label="Tor tab"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="3" stroke="currentColor" stroke-width="1.4"/><path d="M8 2v12" stroke="currentColor" stroke-width="1.4"/></svg></span>',
  private: '<span class="tab-private" title="Private (off-the-record) tab" aria-label="Private tab"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="3.2" y="7" width="9.6" height="6.4" rx="1.6" stroke="currentColor" stroke-width="1.4"/><path d="M5.6 7V5.2a2.4 2.4 0 0 1 4.8 0V7" stroke="currentColor" stroke-width="1.4"/></svg></span>',
  audible: '<span class="tab-audio" title="Playing audio — click to mute" aria-label="Playing audio"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 6h2.2L8.4 3.4v9.2L5.2 10H3z" fill="currentColor"/><path d="M10.6 5.8a3 3 0 0 1 0 4.4M12.6 3.8a5.8 5.8 0 0 1 0 8.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg></span>',
  muted: '<span class="tab-audio muted" title="Muted — click to unmute" aria-label="Muted"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 6h2.2L8.4 3.4v9.2L5.2 10H3z" fill="currentColor"/><path d="M10.8 6.2l3.4 3.6M14.2 6.2l-3.4 3.6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg></span>',
  sleeping: '<span class="sleep-indicator" title="Sleeping" aria-label="Sleeping"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></span>',
  // A tab restored from the last session that has not been opened yet: it is not
  // running either, and the Memory panel counts it as asleep, so it wears the moon too.
  notLoaded: '<span class="sleep-indicator not-loaded" title="Not loaded yet, loads when you open it" aria-label="Not loaded yet"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></span>',
};

// Menu-row icons (16px, stroke-only, currentColor).
const MENU_ICON = (paths) =>
  `<svg class="ctx-icon" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">${paths}</svg>`;
const MENU_ICONS = {
  rename: MENU_ICON('<path d="M10.5 2.5l3 3L6 13H3v-3z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>'),
  color: MENU_ICON('<circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.3"/><path d="M8 2.5v11" stroke="currentColor" stroke-width="1.3"/>'),
  stack: MENU_ICON('<rect x="2.5" y="6.5" width="11" height="7" rx="1.3" stroke="currentColor" stroke-width="1.3"/><path d="M4.5 4.5h7M6 2.5h4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>'),
  close: MENU_ICON('<path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>'),
  sleep: MENU_ICON('<path d="M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>'),
  reload: MENU_ICON('<path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.5V6h-3.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>'),
  mute: MENU_ICON('<path d="M8 3.5 5 6H3v4h2l3 2.5z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M10.5 6.5l3 3M13.5 6.5l-3 3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>'),
  save: MENU_ICON('<path d="M3.5 3.5h7l2 2v7h-9z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M5.5 3.5v3h5v-3M5.5 12.5v-3h5v3" stroke="currentColor" stroke-width="1.3"/>'),
  ungroup: MENU_ICON('<path d="M8 10.5V2.5M5 5.5L8 2.5l3 3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.5 12.5h11" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>'),
  trash: MENU_ICON('<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.7 8.2a1 1 0 0 0 1 .8h3.6a1 1 0 0 0 1-.8l.7-8.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>'),
  keepAwake: MENU_ICON('<path d="M3 5.5h8v4.2A3.3 3.3 0 0 1 7.7 13H6.3A3.3 3.3 0 0 1 3 9.7z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M11 6.8h1.3a1.9 1.9 0 0 1 0 3.8H11" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>'),
};

// Recently closed tabs
const RECENTLY_CLOSED_KEY = 'vex.recentlyClosed';
const MAX_RECENTLY_CLOSED = 25;

function getRecentlyClosed() {
  try { return JSON.parse(localStorage.getItem(RECENTLY_CLOSED_KEY) || '[]'); } catch { return []; }
}
function saveRecentlyClosed(list) {
  if (list.length > MAX_RECENTLY_CLOSED) list.length = MAX_RECENTLY_CLOSED;
  localStorage.setItem(RECENTLY_CLOSED_KEY, JSON.stringify(list));
}

const TabManager = {
  tabs: [],
  activeTabId: null,
  tabCounter: 0,
  _newId() { this.tabCounter++; return 'tab-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)); },
  _autoSleepInterval: null,
  groups: [],
  // Phase 4a — tab stacks. Mutually exclusive with groups (a tab may have
  // groupId XOR stackId, never both). Stack shape: {id, name, color, topTabId}.
  // See docs/PHASE-4-TAB-STACKS-PLAN.md.
  stacks: [],
  // Phase 4c — which stacks are currently expanded. Ephemeral UI state ONLY:
  // never persisted (plan §2/§3a — stacks are "always collapsed" on disk;
  // expansion is transient). A newly created stack is collapsed by default
  // because its id is absent from this Set.
  _expandedStackIds: new Set(),
  // A private window's closed tabs, in memory only (closeTab, reopenLastClosed).
  _closedInPrivate: [],
  // Legacy seed groups (CUSA/School/Dev/Chat) removed — groups now start
  // empty. Users create groups via right-click "New group from this tab"
  // or the Phase 16 AI auto-grouper (Ctrl+Shift+G).
  _legacySeedIds: new Set(['cusa', 'school', 'dev', 'chat']),

  // Favicon addresses that answered with an error. A site that will not serve
  // its icon to us will not start doing so this session, and asking again on
  // every redraw costs a request and a console line each time. Kept for the
  // session only: a site fixing its headers should not need Vex reinstalled.
  _deadFavicons: new Set(),

  isDeadFavicon(url) { return !!url && this._deadFavicons.has(url); },

  markDeadFavicon(url) {
    if (!url || url.startsWith('data:')) return false;
    this._deadFavicons.add(url);
    // Take it off every tab wearing it, or the next render asks again.
    let cleared = 0;
    for (const t of this.tabs) {
      if (t.favicon === url) { t.favicon = null; cleared++; }
    }
    if (cleared) { try { this.persistTabs(); } catch { /* the tabs are still right on screen */ } }
    return true;
  },

  async init() {
    // Favicon fallback: tab favicons now point at the site's first-party
    // /favicon.ico (no Google leak). When a site has none, the <img> errors —
    // swap it for the neutral placeholder. One delegated capture-phase listener
    // (the 'error' event doesn't bubble) covers every .tab-favicon in tabs,
    // stacks and group chips, and is CSP-safe (no inline handlers).
    if (!this._faviconErrWired) {
      this._faviconErrWired = true;
      document.addEventListener('error', (e) => {
        const img = e.target;
        if (!img || img.nodeName !== 'IMG' || !img.classList.contains('tab-favicon')) return;
        img.onerror = null;
        // Swapping the picture for the placeholder fixed the look and not the
        // cause: the dead address stayed on the tab, so every redraw asked for
        // it again. Gmail sends Cross-Origin-Resource-Policy: same-site on its
        // /favicon.ico, which fails forever — and filled the console with
        // hundreds of identical ERR_BLOCKED_BY_RESPONSE lines, one per render.
        // Remembered here, asked once.
        this.markDeadFavicon(img.getAttribute('src'));
        img.outerHTML = '<div class="tab-favicon-placeholder"><svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.5"/></svg></div>';
      }, true);
    }

    // Before any tab is restored: whether the window may ask ordinary tabs'
    // sites for their icons (windowMayAsk).
    await this.refreshMainRouting();

    this.groups = (await VexStorage.loadGroups()) || [];
    this.stacks = (typeof VexStorage.loadStacks === 'function')
      ? ((await VexStorage.loadStacks()) || [])
      : [];

    // One-time cleanup: prune legacy seed groups AND any abandoned empty
    // groups (e.g. Phase 16 AI runs that didn't leave tabs behind).
    const beforeCount = this.groups.length;
    const loadedTabs = (await VexStorage.loadTabs()) || [];
    const liveGroupIds = new Set(loadedTabs.map(t => t.groupId).filter(Boolean));
    this.groups = this.groups.filter(g =>
      !this._legacySeedIds.has(g.id) && liveGroupIds.has(g.id)
    );
    if (this.groups.length !== beforeCount) {
      console.log(`[Tabs] Pruned ${beforeCount - this.groups.length} empty/legacy group(s)`);
      await VexStorage.saveGroups(this.groups);
    }

    // Same prune pass for stacks: drop stacks whose member set is empty,
    // and run topTabId fallback for stacks whose top is no longer live.
    const liveStackIds = new Set(loadedTabs.map(t => t.stackId).filter(Boolean));
    const beforeStacks = this.stacks.length;
    this.stacks = this.stacks.filter(s => liveStackIds.has(s.id));
    for (const stack of this.stacks) {
      const stillLiveMember = loadedTabs.some(t => t.stackId === stack.id && t.id === stack.topTabId);
      if (!stillLiveMember) {
        const fallback = loadedTabs.find(t => t.stackId === stack.id);
        if (fallback) stack.topTabId = fallback.id;
      }
    }
    if (this.stacks.length !== beforeStacks && typeof VexStorage.saveStacks === 'function') {
      console.log(`[Tabs] Pruned ${beforeStacks - this.stacks.length} empty stack(s)`);
      await VexStorage.saveStacks(this.stacks);
    }

    // Restore in TWO phases so grouping comes back for ALL tabs at once.
    // Phase 1: build every tab object into this.tabs (and create webviews for
    // awake tabs) WITHOUT rendering. Phase 2: a single rebuildAllTabs() renders
    // the group containers FIRST, then places each tab into its group.
    //
    // The old code rendered each tab as it was created (createTab → renderTab)
    // BEFORE renderGroups() had built the group containers, so renderTab's
    // "container missing" fallback stripped groupId off every restored tab —
    // leaving them ungrouped until the auto-grouper lazily re-assigned them one
    // by one on activation. Building first and rendering last fixes that.
    const savedTabs = loadedTabs.filter(t => !t.partition || String(t.partition).startsWith('persist:'));
    const restoredIds = new Map();
    if (savedTabs.length > 0) {
      for (const t of savedTabs) {
        const id = /^tab-[a-f0-9-]{36}$/i.test(t.id || '') && !this.tabs.some(tab => tab.id === t.id) ? t.id : this._newId();
        restoredIds.set(t.id, id);
        this.tabs.push(this._savedTabRecord(t, id));
      }
      // On launch, always focus a Home (vex://start) tab rather than the
      // previously-shown tab. Reuse an existing restored start tab if present
      // so we don't pile up duplicate Home tabs across launches (a fresh one
      // each launch would persist into vex.tabs and accumulate); create one
      // only when none was restored. Restored tabs/groups are left untouched —
      // this only changes which tab is active (+ at most one added Home tab).
      let home = this.tabs.find(t => isStartPage(t.url));
      if (!home) {
        home = {
          id: this._newId(),
          url: startUrlWithTheme(),
          title: 'New Tab',
          favicon: null,
          loading: true,
          pinned: false,
          unread: false,
          groupId: null,
          stackId: null
        };
        this.tabs.push(home);
        WebviewManager.createWebview(home);
      }
      this.activeTabId = home.id;
    } else {
      const tab = {
        id: this._newId(),
        url: startUrlWithTheme(),
        title: 'New Tab',
        favicon: null,
        loading: true,
        pinned: false,
        unread: false,
        groupId: null,
        stackId: null
      };
      this.tabs.push(tab);
      WebviewManager.createWebview(tab);
      this.activeTabId = tab.id;
    }

    // Stack tops refer to saved IDs; tabs get fresh IDs during restoration.
    for (const stack of this.stacks) {
      stack.topTabId = restoredIds.get(stack.topTabId) ||
        this.tabs.find(t => t.stackId === stack.id)?.id || null;
    }

    // Single ordered render pass. rebuildAllTabs() internally does
    // renderGroups() (builds containers) → pinned → renderTab() per tab →
    // renderStacks(), so every restored tab lands in its group in one shot.
    this.rebuildAllTabs();

    // Drive the full activation side-effects (show webview, URL bar, wake).
    if (this.activeTabId) this.switchTab(this.activeTabId);

    // "Never sleep" must survive a restart. A kept-awake tab is restored like any
    // other — sleeping or as a lazy stub with no webview — which meant clicking it
    // reloaded from scratch (and background readers like the email-code autofill
    // found nothing live to read). Bring every kept-awake tab back ALIVE now, so
    // it's instantly ready and stays loaded in the background.
    this.tabs.forEach(t => {
      if (t.id === this.activeTabId || !this._isKeptAwake(t)) return;
      try {
        if (t.sleeping) this.wakeTab(t.id);
        else if (t._lazy) this._materializeTab(t);
      } catch (err) { window.VexProblems?.note('Tabs', 'Could not load a kept-awake tab at start', err); }
    });

    this.setupNewTabButton();
    this.setupDragDrop();
  },

  // A tab's record built again from what was saved of it (VexTabPolicy.
  // serialize), with no webview yet: a launch's restore, and the Undo after
  // closing several tabs. Sleeping stays asleep; anything else is made when
  // it is first shown (switchTab → _materializeTab).
  _savedTabRecord(t, id) {
    // Restored start tabs reload in the CURRENT persisted theme: rebuild
    // their URL with a fresh ?theme= (the saved one may carry a stale
    // theme). Non-start tabs keep their saved URL untouched.
    const tabUrl = isStartPage(t.url) ? startUrlWithTheme() : (t.url || START_URL);
    if (t.sleeping) {
      // Sleeping at shutdown → stay sleeping; no webview, scroll preserved.
      return {
        id,
        partition: t.partition || null,
        url: tabUrl,
        title: t.title || (isStartPage(t.url) ? 'New Tab' : t.url),
        favicon: null,
        loading: false,
        pinned: !!t.pinned,
        unread: false,
        groupId: t.groupId || null,
        stackId: t.stackId || null,
        sleeping: true,
        originalUrl: isStartPage(t.url) ? tabUrl : (t.originalUrl || t.url),
        scrollPosition: t.scrollPosition || null,
        keepAwakeUntil: t.keepAwakeUntil || 0,
        note: t.note || '',
        essential: t.essential === true,
        homeUrl: typeof t.homeUrl === 'string' && t.homeUrl ? t.homeUrl : null,
        muted: !!t.muted,
        // Keeps the Memory panel's "(was 219 MB)" across the restart; a
        // malformed saved figure is dropped rather than shown.
        memBeforeSleep: window.VexTabPolicy?.sleepMemory(t) || null,
        // Its back list, for the page made when it wakes (js/webview.js).
        history: window.VexTabPolicy?.savedHistory(t) || null
      };
    }
    // Lazy restore: rebuild the tab record WITHOUT a webview. It
    // materializes (creates its webview, loads the URL) only when first
    // activated — see switchTab → _materializeTab. So a big saved session
    // costs almost nothing at launch; only the focused tab is live.
    // Saved title + favicon keep the sidebar looking right meanwhile.
    return {
      id,
      partition: t.partition || null,
      url: tabUrl,
      title: t.title || (isStartPage(t.url) ? 'New Tab' : (t.url || 'Tab')),
      favicon: this._persistableFavicon(t.favicon, t.partition),
      loading: false,
      pinned: !!t.pinned,
      unread: false,
      groupId: t.groupId || null,
      stackId: t.stackId || null,
      keepAwakeUntil: t.keepAwakeUntil || 0,
      note: t.note || '',
      muted: !!t.muted,
      // Where the page was scrolled to, put back when it first loads (js/scroll-memory.js).
      scrollPosition: t.scrollPosition || null,
      essential: t.essential === true,
      homeUrl: typeof t.homeUrl === 'string' && t.homeUrl ? t.homeUrl : null,
      history: window.VexTabPolicy?.savedHistory(t) || null,
      _lazy: true
    };
  },

  createTab(url, activate = true, groupId = null, opts = null) {
    // Already open in this container? Go there instead of opening it twice
    // (js/duplicate-tabs.js). Deliberate copies pass allowDuplicate.
    if (activate && typeof DuplicateTabs !== 'undefined' && !(opts && opts.allowDuplicate)) {
      const open = DuplicateTabs.match(this.tabs, url, opts && opts.partition);
      if (open) { this.switchTab(open.id); DuplicateTabs.announce(open); return open.id; }
    }

    const id = this._newId();
    // A start tab gets the active theme baked into its URL (?theme=) so the
    // file://-loaded start page renders in-theme; real URLs pass through.
    const target = url || START_URL;
    const resolvedUrl = isStartPage(target) ? startUrlWithTheme() : target;
    // A tab the person is opening themselves (a click or key press in Vex is behind this call, or the caller says
    // so with opts.byPerson): its page may hand off to another program without a click on it (main/person-nav.js).
    if (typeof window !== 'undefined' && window.WebviewManager && typeof window.WebviewManager.personOpening === 'function') {
      window.WebviewManager.personOpening(resolvedUrl, !!(opts && opts.byPerson));
    }
    const tab = {
      id,
      url: resolvedUrl,
      title: isStartPage(target) ? 'New Tab' : (opts?.title || 'Loading...'),
      favicon: null,
      loading: true,
      pinned: !!opts?.pinned,
      scrollPosition: opts?.scrollPosition || null,
      essential: opts?.essential === true,
      homeUrl: typeof opts?.homeUrl === 'string' && opts.homeUrl ? opts.homeUrl : null,
      keepAwakeUntil: opts?.keepAwakeUntil || 0,
      note: opts?.note || '',
      // A reopened tab stays muted (found 2026-10-10: the mute was lost).
      muted: !!opts?.muted,
      // A reopened tab's back list (reopenLastClosed), for its new page.
      history: (opts && window.VexTabPolicy?.savedHistory(opts)) || null,
      unread: false,
      groupId: groupId,
      stackId: null,
      // Container tabs: an isolated cookie jar (persist:container-<name>).
      // A site rule can move an ordinary tab into a routed session of its own
      // (js/site-routes.js) — never a container tab, which was a choice.
      partition: (typeof SiteRoutes !== 'undefined' ? SiteRoutes.reroute(resolvedUrl, window.VexTabPolicy?.partitionFor(opts?.partition) || (opts && opts.partition) || null) : null)
        // A paired dev port with "keep each dev server's cookies apart" on (js/dev-ports-pair.js).
        || (typeof DevPortsPair !== 'undefined' ? DevPortsPair.reroute(resolvedUrl, window.VexTabPolicy?.partitionFor(opts?.partition) || (opts && opts.partition) || null) : null)
        || window.VexTabPolicy?.partitionFor(opts?.partition) || (opts && opts.partition) || null
    };
    // Screened once its session is known: a routed tab never wears a web address.
    tab.favicon = this._persistableFavicon(opts?.favicon, tab.partition);

    // A tab opened from a link names the tab it came from (opts.openerTabId).
    const opener = opts && opts.openerTabId ? this.tabs.find(t => t.id === opts.openerTabId) || null : null;

    // Where this tab came from: the page that was in front when it opened
    // (js/tab-trail.js). A tab opened from nothing records nothing.
    if (typeof TabTrail !== 'undefined') TabTrail.record(tab, opener || this.getActiveTab());
    // And why: the opener's title and what was searched there (js/tab-intent.js, shown on the hover card).
    if (typeof VexTabIntent !== 'undefined') VexTabIntent.record(tab, opener || this.getActiveTab());

    // A copy (duplicateTab) goes straight after its original, not after the
    // tabs the original opened, and starts no run of its own.
    const adjacent = !!(opts && opts.rightAfterOpener);
    // A reopened tab goes back to its old place (reopenLastClosed).
    const at = Number.isInteger(opts?.atIndex) ? Math.max(0, Math.min(opts.atIndex, this.tabs.length))
      : this._insertIndexFor(tab, opener, adjacent);
    this.tabs.splice(at, 0, tab);
    if (opener && !adjacent) this._openerRun = { openerId: opener.id, lastId: tab.id };
    WebviewManager.createWebview(tab);
    // A tab the person (or a link) opened, not a restored one: js/ui-sounds.js plays its opening sound.
    document.dispatchEvent(new CustomEvent('vex:tab-created', { detail: { tabId: tab.id } }));
    this._applyMuted(tab);
    // A site rule can also say how the tab behaves once it is open — muted,
    // or never allowed to sleep (js/site-routes.js).
    if (typeof SiteRoutes !== 'undefined') {
      try { SiteRoutes.applyTo(tab); } catch (err) { console.warn('[Vex] site rule skipped:', err.message); }
    }
    // The sidebar adds a tab at the end of its list; one placed before others
    // is drawn again in place (the top strip draws from the list itself).
    if (at < this.tabs.length - 1) this.rebuildAllTabs();
    else this.renderTab(tab);

    if (activate) {
      this.switchTab(id);
    }

    this.persistTabs();
    return tab;
  },

  // Where a new tab goes in the list. One opened from a link went to the far
  // end (found 2026-10-10); as in Chrome and Firefox it now goes next to the
  // tab it came from, after the ones that tab opened before it while it stayed
  // in front (_openerRun; switching tabs ends the run). The strips draw each
  // section (pinned, each group, loose tabs, stacks) in list order, so only
  // the new tab's own section counts: one opened from a pinned tab goes first
  // among its loose tabs, and one opened from a stacked tab, or into another
  // section than its opener's, at the end. A new tab from + or Ctrl+T, which
  // has no opener, goes at the end as before.
  // With adjacent (a copy of a tab) it goes straight after the opener, a
  // pinned tab's pinned copy among the pinned.
  _insertIndexFor(tab, opener, adjacent = false) {
    const end = this.tabs.length;
    if (!opener || opener.stackId) return end;
    const sameSection = t => !t.stackId && (tab.pinned ? !!t.pinned : !t.pinned && (t.groupId || null) === (tab.groupId || null));
    if (adjacent && sameSection(opener)) return this.tabs.indexOf(opener) + 1;
    const run = this._openerRun;
    const last = run && run.openerId === opener.id ? this.tabs.find(t => t.id === run.lastId && sameSection(t)) : null;
    if (last) return this.tabs.indexOf(last) + 1;
    if (opener.pinned) {
      const first = this.tabs.findIndex(sameSection);
      return first < 0 ? end : first;
    }
    return sameSection(opener) ? this.tabs.indexOf(opener) + 1 : end;
  },

  // Duplicate (the tab menu, the page menu, Ctrl+K, the gesture): the copy
  // went to the far end and started with an empty Back list (found
  // 2026-10-10). As in Chrome it goes right after the original, in its group,
  // pinned if it is, and keeps the original's Back and Forward list (the one
  // kept with the tab, js/webview.js _noteHistory; main checks it again).
  duplicateTab(source) {
    if (!source || !source.url) throw new Error('No tab to duplicate');
    const saved = window.VexTabPolicy ? window.VexTabPolicy.serialize(source, { history: true }) : source;
    return this.createTab(source.url, true, source.groupId || null,
      { ...saved, allowDuplicate: true, openerTabId: source.id, rightAfterOpener: true });
  },

  // The tab a page's link counts as opened from (js/app.js, js/peek.js): the
  // tab whose page it is; for a side panel's page (Discord, a sidebar site,
  // Peek), which is a webview of this window but no tab, the tab in front, as
  // the panel's own links do (createTabBesideActive). A page of no webview
  // here (another app, an extension) has none, and its tab goes at the end.
  openerForPage(pageId) {
    const own = this.tabsByPageId([pageId]).tabs[0];
    if (own) return own;
    const inWindow = [...document.querySelectorAll('webview')].some(wv => {
      try { return wv.getWebContentsId() === pageId; } catch { return false; }   // not attached: no page yet
    });
    return inWindow ? this.getActiveTab() : null;
  },

  // A link in a side panel (the AI panel's answers, a note): it went to the
  // far end (found 2026-10-10); it now opens next to the tab in front, in its
  // group, and several in a row keep their order, as links from that tab do.
  createTabBesideActive(url, activate = true, opts = null) {
    const active = this.getActiveTab();
    return this.createTab(url, activate, (active && active.groupId) || null, { ...opts, openerTabId: active ? active.id : null });
  },

  // === Back and forth between two tabs ======================================
  //
  // Alt+Tab's useful half, and the half Ctrl+Tab in a browser does not do:
  // one key, and you are on the tab you were on before this one. Pressing it
  // again brings you back, because the jump itself records where you came
  // from — so it alternates rather than walking a list.
  //
  // Vex tried holding Ctrl and cycling an MRU list once (v2.32.x) and took it
  // out again: the key-up that ends such a cycle never arrives from inside a
  // page. One press has no key-up to miss.
  lastUsedTab() {
    const back = this._previousTabId;
    if (!back || back === this.activeTabId) {
      // Nowhere to go back to yet: the next best thing is the tab used most
      // recently before this one, which is what the record would have said.
      const others = this.tabs.filter(t => t.id !== this.activeTabId);
      if (!others.length) return null;
      others.sort((a, b) => (b.lastViewedAt || 0) - (a.lastViewedAt || 0));
      this.switchTab(others[0].id);
      return others[0].id;
    }
    if (!this.tabs.some(t => t.id === back)) { this._previousTabId = null; return null; }
    this.switchTab(back);
    return back;
  },

  // opts.keepFocus: the focus is where the user put it (a split pane they
  // clicked into); a New Tab page does not take it for the address bar.
  switchTab(id, opts = {}) {
    this._notifyTabsChanged();
    const tab = this.tabs.find(t => t.id === id);
    if (!tab) return;
    // The one you were on a moment ago, for the back-and-forth key
    // (lastUsedTab below). Alt+Tab for tabs, without holding anything.
    if (this.activeTabId && this.activeTabId !== id) {
      this._previousTabId = this.activeTabId;
      // A picture of the page being left, for waking it quickly later (js/tab-thumbs.js).
      if (typeof VexTabThumbs !== 'undefined') VexTabThumbs.leaving(this.activeTabId);
    }
    // Going to another tab ends the run of tabs opened next to one (_insertIndexFor).
    if (this._openerRun && this._openerRun.openerId !== id) this._openerRun = null;

    // Hide any active panel
    SidebarManager.hideActivePanel();

    this.activeTabId = id;
    tab.unread = false;
    tab.lastViewedAt = Date.now();
    tab._lastActive = tab.lastViewedAt;
    this._renderHeavyBanner();   // the notice follows the tab in front

    // Wake sleeping tab on activation
    if (tab.sleeping) {
      this.wakeTab(id);
    }

    // Lazy-create webview on first activation
    if (tab._lazy) {
      this._materializeTab(tab);
    }

    // Update tab list UI
    document.querySelectorAll('.tab-item').forEach(el => {
      el.classList.toggle('active', el.dataset.tabId === id);
    });
    this._revealActiveInSidebar();

    // Show correct webview
    WebviewManager.showWebview(id);

    // Split screen: in split mode every webview is display:none except the
    // panes, so showWebview alone made a tab "active" in the strip while the
    // view didn't change at all. Hand the tab to SplitScreen, which swaps it
    // into the last pane (its handleTabClick was written for exactly this and
    // had no caller).
    if (typeof SplitScreen !== 'undefined' && SplitScreen.active) {
      SplitScreen.handleTabClick(id);
    }

    // Update URL bar. What the bar holds belongs to the tab being left, so a
    // bar with the caret in it (a new tab puts it there) lets go first —
    // otherwise the blank new-tab bar stayed blank over the page switched to.
    const urlInput = document.getElementById('url-input');
    if (urlInput && document.activeElement === urlInput) urlInput.blur();
    this.updateUrlBar(tab);
    window.dispatchEvent(new CustomEvent('vex:tab-activated', { detail: { tabId: id, url: tab.url } }));
    // Extensions' chrome.tabs.onActivated (main.js, 'tabs:activated'). A
    // tab whose page is not made yet has no id to name.
    try {
      const wv = WebviewManager.webviews.get(id);
      const page = wv ? wv.getWebContentsId() : null;
      if (Number.isInteger(page) && typeof window.vex?.tabActivated === 'function') window.vex.tabActivated(page);
    } catch { /* not attached yet: no page */ }

    // Match Chrome/Edge: when the active tab is a start page, put the caret in
    // the URL bar so Ctrl+T → type/paste lands there instead of being lost.
    // Deferred one frame so the webview swap + class toggles settle first.
    if (isStartPage(tab.url) && !opts.keepFocus) {
      requestAnimationFrame(() => {
        const urlInput = document.getElementById('url-input');
        if (urlInput) { urlInput.focus(); urlInput.select(); }
      });
    }
  },

  // The side tab list never scrolled to the tab in front, so with 60 tabs the
  // one you switched to (or just opened) sat out of sight (found 2026-09-29).
  // Only the list that holds it scrolls; scrollIntoView would move the
  // window's ancestors too. The top strip reveals its own (horizontal-tabs.js).
  _revealActiveInSidebar() {
    if (document.body.dataset.tabLayout === 'horizontal') return;
    const sel = `[data-tab-id="${this.activeTabId}"]`;
    const el = document.querySelector(`#tabs-sidebar .tab-item${sel}, #tabs-sidebar .pinned-tab${sel}`);
    if (!el || !el.getClientRects().length) return;   // not drawn (collapsed group or stack)
    let box = el.parentElement;
    while (box && box.id !== 'tabs-sidebar' && !(box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    if (!box || box.id === 'tabs-sidebar') return;
    const b = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.top < b.top) box.scrollTop += r.top - b.top;
    else if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom;
  },

  // A person closing ONE tab (Ctrl+W, the X, a middle click, a gesture, the menu): asks first when it is
  // playing sound, in a call or holding typed text (js/close-protect.js). Bulk and programmatic closes
  // call closeTab directly and never ask. Resolves true when the tab was closed.
  requestClose(id) {
    // The only tab in the window: closing it closes the window, as in every other browser (it used to open a new tab in its place). The tab
    // is still closed first, so Reopen closed tab has it and the window is saved with a fresh New Tab to come back to.
    const last = this.tabs.length === 1 && this.tabs[0].id === id;
    const done = (closed) => { if (closed && last) this.closeWindowAfterLastTab(); return closed; };
    if (typeof CloseProtect === 'undefined') { this.closeTab(id); return Promise.resolve(done(true)); }
    return CloseProtect.close(id).then(done).catch((err) => {
      console.error('[Tabs] the tab could not be closed:', err);
      window.VexProblems?.note('Tabs', 'A tab could not be closed', err);
      return false;
    });
  },

  // What the window's own close button does (main: the window closes, or Vex goes to the tray if that is how the person set it up).
  closeWindowAfterLastTab() {
    if (!window.vex || typeof window.vex.close !== 'function') throw new Error('The window cannot be closed from here');
    window.vex.close();
  },

  closeTab(id) {
    this._notifyTabsChanged();
    document.dispatchEvent(new CustomEvent('vex:tab-closed', { detail: { tabId: id } }));
    const idx = this.tabs.findIndex(t => t.id === id);
    if (idx === -1) return;
    // Where the strip stood before this tab left it, to choose the next tab
    // in front from (_nextShownAfter below).
    const orderBefore = this.activeTabId === id && !this._bulkClosing ? this.displayOrder() : null;

    // Save to recently closed before destroying (skip during bulk ops)
    if (!this._bulkClosing) {
      const tab = this.tabs[idx];
      // Its place in the list and its group as it was, so Reopen puts it back
      // there and makes the group again if it went with its last tab (it came
      // back at the far end, ungrouped: found 2026-10-10).
      const where = { index: idx, group: tab && tab.groupId ? { ...(this.groups.find(g => g.id === tab.groupId) || {}) } : null };
      if (where.group && !where.group.id) where.group = null;
      if (tab && !isStartPage(tab.url) && (window.VexTabPolicy ? window.VexTabPolicy.canPersist(tab) : (!tab.partition || String(tab.partition).startsWith('persist:')))) {
        const list = getRecentlyClosed();
        list.unshift({
          ...(window.VexTabPolicy?.serialize(tab, { history: true }) || { url: tab.url, title: tab.title, favicon: tab.favicon, groupId: tab.groupId, partition: tab.partition || null }), closedAt: new Date().toISOString(), ...where
        });
        saveRecentlyClosed(list);
      } else if (tab && !isStartPage(tab.url) && window.VexTabPolicy?.isPrivateWindow) {
        // A private window writes nothing down, so Ctrl+Shift+T had nothing to
        // reopen there. Its closed tabs are kept in memory, for as long as the
        // window is open, and forgotten with it.
        this._closedInPrivate.unshift({ ...window.VexTabPolicy.serialize(tab, { history: true }), ...where });
        if (this._closedInPrivate.length > MAX_RECENTLY_CLOSED) this._closedInPrivate.length = MAX_RECENTLY_CLOSED;
      }
    }

    // Remember the closed tab's group so we can prune the group object if
    // this was its last member (no zombie empty groups).
    const closedGroupId = this.tabs[idx]?.groupId || null;
    // Phase 4a: same idea for stacks. Route through removeTabFromStack
    // BEFORE the splice so auto-disband sees the still-living member set.
    const closedStackId = this.tabs[idx]?.stackId || null;
    if (closedStackId) {
      this.removeTabFromStack(id);
    }

    // Main keeps a JavaScript-off page's back list for the tab built again in
    // its place, up to half an hour; a closed tab's goes at once (found
    // 2026-09-30). Its page, and one it is still waiting to be built from.
    const closing = this.tabs[idx];
    const pageIds = [];
    try { const wv = WebviewManager.webviews.get(id); if (wv) pageIds.push(wv.getWebContentsId()); } catch { /* never attached: no page */ }
    if (Number.isInteger(closing._historyFrom)) pageIds.push(closing._historyFrom);
    if (pageIds.length && typeof window.vex?.tabClosed === 'function') window.vex.tabClosed(pageIds);

    WebviewManager.destroyWebview(id);

    // Remove tab element
    const el = document.querySelector(`.tab-item[data-tab-id="${id}"]`);
    if (el) el.remove();

    this.tabs.splice(idx, 1);

    // Skip auto-create during bulk operations (workspace switch)
    if (this._bulkClosing) return;

    // Auto-delete the group if it has no tabs left. renderGroups already
    // hides empty groups, but the object would otherwise linger in
    // TabManager.groups + persisted storage forever.
    if (closedGroupId) {
      const stillUsed = this.tabs.some(t => t.groupId === closedGroupId);
      if (!stillUsed) {
        this.groups = this.groups.filter(g => g.id !== closedGroupId);
        VexStorage.saveGroups(this.groups);
      }
    }

    if (this.tabs.length === 0) {
      this.createTab(START_URL, true);
    } else if (this.activeTabId === id) {
      // The tab beside it on screen, as in Chrome. It took the next tab of
      // the internal list, which could be one hidden in a collapsed group or
      // a folded stack, put in front with nothing on the strip showing it
      // (found 2026-10-10).
      // Back to the tab that opened it, when the person asked for that
      // (js/strip-actions.js, off by default) and that tab is still on screen.
      const opener = typeof VexStripActions !== 'undefined' ? VexStripActions.openerToReturnTo(closing, this) : null;
      const next = opener || this._nextShownAfter(orderBefore || this.displayOrder(), id);
      this.switchTab(next.id);
    }

    this.persistTabs();

    // Phase 4c — closing a stack member shifts the header's count badge and
    // may have auto-disbanded the stack. The stack header has no data-tab-id,
    // so the el.remove() above can't reach it; rebuild to resync the strip.
    if (closedStackId) this.rebuildAllTabs();
  },

  // Bulk-close all tabs without triggering auto-create or per-tab persistence
  // `keep` (a test on each tab) leaves those tabs open, page and all, out of
  // any group or stack: a workspace switch keeps the private and Tor tabs,
  // which belong to no workspace and could never be brought back.
  closeAllTabs({ keep = null } = {}) {
    this._bulkClosing = true;
    const kept = keep ? this.tabs.filter(keep) : [];
    // Destroy all webviews in one pass — just remove from DOM, no src change
    for (const tab of this.tabs) {
      if (kept.includes(tab)) continue;
      const wv = WebviewManager.webviews.get(tab.id);
      if (wv) {
        wv.remove();
        WebviewManager.webviews.delete(tab.id);
      }
    }
    for (const tab of kept) { tab.groupId = null; tab.stackId = null; }
    this.tabs = kept;
    this.activeTabId = null;
    // Stacks and their transient expand state belong to the tab set we just
    // dropped. Leaving them behind leaked a workspace's stacks into the next
    // one: TabManager.stacks still listed "Reading" after switching to a
    // workspace that has no stacked tabs at all. Groups are replaced wholesale
    // by the caller (WorkspaceManager.switchTo), so they stay put.
    this.stacks = [];
    this._expandedStackIds.clear();
    // Clear tab list UI in one shot
    document.getElementById('tabs-list').innerHTML = '';
    document.querySelectorAll('.tab-group-tabs').forEach(el => el.innerHTML = '');
    // The pinned row lives OUTSIDE #tabs-list (rebuildAllTabs inserts it as a
    // sibling), so clearing the list left the previous tab set's pinned chips
    // on screen — dead buttons pointing at destroyed tabs.
    document.querySelector('.pinned-tabs-container')?.remove();
    this._bulkClosing = false;
    // Tell the rest of the app the tab set is gone: the horizontal strip still
    // showed the previous workspace's tabs until the next rebuild, and split
    // screen kept panes pointing at the destroyed tabs.
    this._notifyTabsChanged();
  },

  // Create a tab with lazy webview — webview only created when activated
  createLazyTab(url, groupId, title, opts = {}) {
    const id = this._newId();
    const tab = {
      id,
      url: url || START_URL,
      title: title || (isStartPage(url) ? 'New Tab' : url),
      favicon: null,
      loading: false,
      pinned: !!opts.pinned,
      muted: !!opts.muted,
      unread: false,
      groupId: groupId,
      stackId: null,
      _lazy: true  // webview not yet created
    };
    tab.partition = window.VexTabPolicy?.partitionFor(opts.partition) || opts.partition || null;
    this.tabs.push(tab);
    this.renderTab(tab);
    return tab;
  },

  // Tabs built again from what a workspace or a saved session kept of them
  // (VexTabPolicy.snapshot), added at the end of the list with no page yet:
  // a tab asleep stays asleep with its scroll place, and each keeps its mute,
  // note, keep-awake, pin, container and back list (when one is given).
  // Making them with createLazyTab dropped all of that but the pin (found
  // 2026-10-10). A tab keeps its saved id when no open tab has it; it keeps
  // its group or stack only if that is open (the caller sets them up first).
  // Not drawn: the caller rebuilds the strip once, after the groups exist.
  // Returns [{ saved, tab }] in order.
  addSavedTabs(savedTabs) {
    const out = [];
    for (const saved of Array.isArray(savedTabs) ? savedTabs : []) {
      if (!window.VexTabPolicy.canRestore(saved)) continue;
      const id = /^tab-[a-f0-9-]{36}$/i.test(saved.id || '') && !this.tabs.some(t => t.id === saved.id) ? saved.id : this._newId();
      const tab = this._savedTabRecord(saved, id);
      tab.favicon = this._persistableFavicon(saved.favicon, tab.partition);
      if (tab.groupId && !this.groups.some(g => g.id === tab.groupId)) tab.groupId = null;
      if (tab.stackId && !this.stacks.some(s => s.id === tab.stackId)) tab.stackId = null;
      this.tabs.push(tab);
      out.push({ saved, tab });
    }
    return out;
  },

  // A kept-awake tab has to be live, the way init brings them back at start:
  // restored lazily or asleep, it stayed unloaded until clicked.
  bringKeptAwakeLive(tabs) {
    for (const tab of tabs) {
      if (tab.id === this.activeTabId || !this._isKeptAwake(tab) || !this.tabs.includes(tab)) continue;
      try {
        if (tab.sleeping) this.wakeTab(tab.id);
        else if (tab._lazy) this._materializeTab(tab);
      } catch (err) {
        console.error('[Tabs] could not load a kept-awake tab:', err);
        window.showToast?.('Could not load kept-awake tab ' + (tab.title || tab.url) + ': ' + err.message, 'error');
      }
    }
  },

  // Build a tab's page again from nothing. Some things are decided when the
  // webview is made and cannot be changed after — whether the page may run
  // JavaScript is one — so for those a reload is not enough.
  rebuildTab(id) {
    const tab = this.tabs.find(t => t.id === id);
    if (!tab) return false;
    WebviewManager.destroyWebview(id);
    tab._lazy = true;
    tab.sleeping = false;
    if (this.activeTabId === id) this._materializeTab(tab);
    return true;
  },

  // Materialize a lazy tab's webview on first activation
  _materializeTab(tab) {
    if (!tab._lazy) return;
    tab._lazy = false;
    tab.loading = true;
    WebviewManager.createWebview(tab);
    this._applyMuted(tab);
  },

  // Favicons come straight off the page (page-favicon-updated). The saved-tab
  // contract only accepts http(s)/data:image/file/vex URLs, and one tab holding
  // anything else (blob:, chrome-error://, a bare path) makes saveTabs reject —
  // which silently stopped ALL tab persistence, so the whole session was lost
  // on the next launch. Screen the value here, the single point where a page
  // gets to set it, and say so rather than keeping an unsavable icon.
  PERSISTABLE_FAVICON: /^(https?:|data:image\/|file:|vex:)/i,
  _persistableFavicon(value, partition) {
    if (value == null || value === '') return null;
    const str = String(value);
    // A tab in a session of its own never wears a web address for its icon:
    // the strip draws it through Vex's window, whose session is direct, so a
    // Tor or proxy tab's site saw the real address (found 2026-09-30).
    // WebviewManager fetches such icons through the tab's own session and
    // hands over a data: URL; a saved web address from before is dropped.
    if (!this.windowMayAsk(partition) && /^https?:/i.test(str)) {
      console.warn('[Tabs] not showing a web address as the icon of a tab in its own session:', str.slice(0, 120));
      return null;
    }
    if (this.PERSISTABLE_FAVICON.test(str) && str.length <= 1048576) return str;
    console.warn('[Tabs] ignoring a favicon Vex cannot persist:', str.slice(0, 120));
    return null;
  },

  // A tab outside the ordinary session: a container, a Tor or proxy route, a
  // private or Tor tab. Vex's own window must not ask its sites for anything.
  hasOwnSession(tab) {
    const part = tab && tab.partition;
    return !!part && part !== 'persist:main';
  },

  // The main session can be routed on its own ("Route through Tor / Proxy" on
  // a normal tab) while Vex's window stays direct, so then ordinary tabs are
  // routed tabs too. Read at start and after that dialog changes it
  // (refreshMainRouting); until read, taken as routed.
  _mainRouted: true,
  async refreshMainRouting() {
    try {
      const r = await window.vex.routingGet('persist:main');
      this._mainRouted = !!r && r.mode !== 'direct';
    } catch (err) {
      this._mainRouted = true;
      console.error('[Tabs] could not read how the main session is routed; its icons come through it:', err);
    }
    return this._mainRouted;
  },
  // The main session's route was changed: once routed, a tab wearing its
  // site's web address for an icon has it taken off and asked for again
  // through its own session.
  async mainRoutingChanged() {
    await this.refreshMainRouting();
    for (const tab of this.tabs) {
      if (this.windowMayAsk(tab.partition) || !/^https?:/i.test(String(tab.favicon || ''))) continue;
      this.updateTab(tab.id, { favicon: null });
      if (tab.url && typeof WebviewManager !== 'undefined') WebviewManager._updateFavicon(tab.id, tab.url);
    }
  },

  // May Vex's window, which is direct, ask a tab's sites for anything (its
  // icon)? Only for the main session, and only while that is not routed.
  windowMayAsk(partition) {
    return (!partition || partition === 'persist:main') && !this._mainRouted;
  },

  // May Vex's window load `url`'s /favicon.ico itself, for a list of pages
  // (history, bookmarks, the top strip's guess…)? Not for an entry recorded
  // from a tab in a session of its own (own), not for a tab that is (partition),
  // and not for a site a Tor, proxy or container rule sends elsewhere.
  mayAskSiteForIcon(url, { partition = null, own = false } = {}) {
    if (own || !this.windowMayAsk(partition)) return false;
    if (typeof SiteRoutes !== 'undefined' && SiteRoutes.match(url)) return false;
    return true;
  },

  TITLES_SAVE_MS: 30000,

  updateTab(id, data) {
    const tab = this.tabs.find(t => t.id === id);
    if (!tab) return;

    if (data.url !== undefined) tab.url = data.url;
    // A PDF has no title of its own: Chromium names it by its address
    // ("host/path/report.pdf") and the tab showed the host. It is named by
    // its file, as Chrome does (EX11).
    if (data.title !== undefined) tab.title = this._pdfFileName(tab.url, data.title) || data.title;
    if (data.favicon !== undefined) tab.favicon = this._persistableFavicon(data.favicon, tab.partition);
    if (data.loading !== undefined) {
      tab.loading = data.loading;
      // The slim load bar keeps a state for every tab (js/page-chrome.js); a late module, so it may not be there yet.
      if (typeof VexLoadBar !== 'undefined') VexLoadBar.note(tab);
    }

    // A page that never loads never fires page-title-updated, so the tab kept
    // the "Loading..." placeholder forever once loading finished — an error
    // tab permanently labelled "Loading…". Fall back to the host.
    if (data.loading === false && (!tab.title || tab.title === 'Loading...')) {
      tab.title = this._fallbackTitle(tab.url);
    }

    // Mark unread if not active
    if (id !== this.activeTabId && data.title) {
      tab.unread = true;
    }
    // A count in a background tab's title ("(3) Inbox") marks a dot on the strip (js/tabs-nav.js).
    if (data.title !== undefined && typeof VexTabsNav !== 'undefined') VexTabsNav.noteTitle(tab, id === this.activeTabId);

    this.renderTabUpdate(tab);

    if (id === this.activeTabId) {
      this.updateUrlBar(tab);
    }

    this.persistTabs();
  },

  // A readable stand-in when a page gave us no title: its host, else its URL.
  _fallbackTitle(url) {
    if (isStartPage(url)) return 'New Tab';
    const pdf = this._pdfFileName(url, '');
    if (pdf) return pdf;
    try {
      const u = new URL(url);
      if (u.hostname) return u.hostname.replace(/^www\./, '');
      return u.pathname.split('/').filter(Boolean).pop() || url;
    } catch { return url || 'Tab'; }
  },

  // The file name of a PDF's address, when the title the page gave is none
  // or only its address; else null.
  _pdfFileName(url, title) {
    let u;
    try { u = new URL(url); } catch { return null; }
    const last = u.pathname.split('/').filter(Boolean).pop() || '';
    if (!/\.pdf$/i.test(last)) return null;
    const t = String(title || '').trim();
    const bare = (s) => s.replace(/^[a-z]+:\/\/(\/)?/i, '').replace(/\/$/, '');
    if (t && t !== 'Loading...' && bare(t) !== bare(url) && bare(t) !== bare(u.origin + u.pathname)) return null;
    try { return decodeURIComponent(last); } catch { return last; }
  },

  updateUrlBar(tab) {
    const urlInput = document.getElementById('url-input');
    // The send button is for web pages in normal tabs only (js/handoff.js).
    if (typeof Handoff !== 'undefined' && tab && tab.id === this.activeTabId) Handoff.syncButton(tab);
    if (tab && tab.id === this.activeTabId) this.syncReloadButton(tab);
    // Don't stomp the user's in-progress edit. Async webview load events
    // (did-navigate/did-stop-loading/etc.) re-run this while the user has just
    // focused + pasted/typed into the bar, which would wipe their text (the
    // "paste twice" bug). When the bar is focused we skip the overwrite; the
    // blur handler below re-syncs the bar to the real URL once editing ends.
    if (document.activeElement === urlInput) return;
    urlInput.value = this.urlBarText(tab);
    if (isStartPage(tab._typedUrl || tab.url)) urlInput.placeholder = 'Search or enter URL...';
  },

  // What the address bar shows for a tab when nobody is editing it. An
  // address asked for and still loading is shown over the old one
  // (WebviewManager.navigate sets it, did-navigate clears it); a start page
  // shows nothing.
  urlBarText(tab) {
    const shown = tab._typedUrl || tab.url;
    if (isStartPage(shown)) return '';
    // A name and password before the host are left out, as in Chrome:
    // http://accounts.google.com@127.0.0.1/ read as a Google address while
    // the page came from 127.0.0.1 (found 2026-10-10).
    const text = String(shown || '').replace(/^([a-z][a-z0-9+.-]*:\/\/)[^/?#]*@/i, '$1');
    // A name in another alphabet is shown in it (münchen.de, not
    // xn--mnchen-3ya.de), unless it is built to deceive (js/idn.js).
    if (typeof VexIdn === 'undefined') return text;
    return text.replace(/^(https?:\/\/)([^/?#:]+)/i, (m, scheme, host) => scheme + VexIdn.display(host));
  },

  // While the active tab's page loads, Reload is Stop, as in every browser.
  // There was no way to stop a load at all (found 2026-10-10). The button is
  // the same element in every look, so this is the one place it changes.
  syncReloadButton(tab) {
    const btn = document.getElementById('btn-reload');
    if (!btn) return;
    const state = tab && tab.loading ? 'stop' : 'reload';
    // The load bar and the link bar follow the same tab (js/page-chrome.js): this runs on every change and every switch of the tab in front.
    if (tab && typeof VexLoadBar !== 'undefined') VexLoadBar.show(tab);
    if (tab && typeof VexLinkBar !== 'undefined') VexLinkBar.tabChanged(tab.id);
    if ((btn.dataset.state || 'reload') === state) return;
    // The ENGLISH title is kept (i18n-ui.js keeps it in data-i18ntitle when it
    // has translated it), and each title is translated as it is put up:
    // caching the shown one kept the language it had at the first load, and
    // the Stop title was never translated (found 2026-10-10).
    // Under a side panel the button shows why it is locked (js/nav-lock.js);
    // its own title is kept there.
    const lock = typeof NavLock !== 'undefined' ? NavLock : null;
    if (btn._reloadMarkup === undefined) { btn._reloadMarkup = btn.innerHTML; btn._reloadTitle = btn.dataset.i18ntitle || (lock ? NavLock.realTitle(btn) : btn.title); }
    btn.dataset.state = state;
    const setTitle = (t) => { if (lock) NavLock.setTitle(btn, t); else btn.title = t; };
    if (state === 'stop') {
      btn.innerHTML = VexIcons.svg('x', { size: 16 });
      setTitle('Stop loading this page (Esc)');
    } else {
      btn.innerHTML = btn._reloadMarkup;
      setTitle(btn._reloadTitle);
    }
    if (typeof VexI18nUI !== 'undefined') VexI18nUI.translateEl(btn);
  },

  renderTab(tab) {
    // Phase 4b — stacked tabs have no individual .tab-item element. They're
    // represented entirely by the stack header (renderStacks). Skipping here
    // keeps single-tab render paths (createTab → renderTab, init's sleeping
    // branch → renderTab) consistent with rebuildAllTabs's filter.
    if (tab.stackId) return;

    const container = tab.groupId
      ? document.querySelector(`.tab-group[data-group-id="${tab.groupId}"] .tab-group-tabs`)
      : document.getElementById('tabs-list');

    if (!container) {
      // Container not found. Only ORPHAN the tab (clear groupId) if its group
      // genuinely no longer exists. A missing-but-valid group just means
      // renderGroups() hasn't built the container yet (e.g. mid-restore, or a
      // stray renderTab before rebuildAllTabs) — wiping groupId there would
      // permanently destroy membership, which was the session-restore bug.
      // In that case keep groupId and render into the loose list temporarily;
      // the next rebuildAllTabs() places it correctly.
      const groupStillExists = tab.groupId && this.groups.some(g => g.id === tab.groupId);
      if (!groupStillExists) {
        this._setTabGroup(tab.id, null);
      }
      document.getElementById('tabs-list').appendChild(this._createTabElement(tab));
      return;
    }

    container.appendChild(this._createTabElement(tab));
  },

  _createTabElement(tab) {
    const el = document.createElement('div');
    el.className = 'tab-item';
    el.dataset.tabId = tab.id;
    el.draggable = true;
    if (typeof VexTabSelect !== 'undefined') VexTabSelect.mark(el, tab);

    if (tab.id === this.activeTabId) el.classList.add('active');
    // Sleeping tabs render dimmed. Set here so any render path (init restore,
    // rebuildAllTabs) shows the state — not just the old init sleeping branch.
    if (tab.sleeping) el.classList.add('sleeping');
    if (tab._lazy && !tab.sleeping) el.classList.add('not-loaded');
    if (this._isKeptAwake(tab)) el.classList.add('kept-awake');
    if (tab.partition && !String(tab.partition).startsWith('persist:')) {
      el.classList.add('private-tab');
      if (String(tab.partition).startsWith('tor-')) el.classList.add('tor-tab');
    }
    this._markSession(el, tab);

    el.innerHTML = `
      ${tab.loading
        ? '<div class="tab-loading"></div>'
        : tab.favicon
          ? '<img class="tab-favicon" alt="">'
          : '<div class="tab-favicon-placeholder"><svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.5"/></svg></div>'
      }
      ${this._privateBadge(tab)}
      <div class="tab-info">
        <div class="tab-title">${this._escapeHtml((typeof VexTabNames !== 'undefined' && VexTabNames.display(tab)) || tab.title)}</div>
        ${tab.note ? `<div class="tab-note-line" title="${this._escapeHtml(tab.note)}">${this._escapeHtml(tab.note)}</div>` : ''}
      </div>
      ${this.sleepBadge(tab)}
      ${this.errorBadge(tab)}${this._captureBadge(tab)}${this._audioBadge(tab)}
      ${tab.unread ? '<div class="tab-unread"></div>' : ''}
      <button class="tab-close" title="Close tab">
        <svg width="10" height="10" viewBox="0 0 10 10"><path d="M2 2L8 8M8 2L2 8" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>
      </button>
    `;

    const tabIcon = el.querySelector('img.tab-favicon');
    if (tabIcon) tabIcon.src = tab.favicon;
    // A link from a chat to a site that is new to you, or opened in a throwaway session (js/chat-links.js).
    if (tab.chatLink && typeof VexChatLinks !== 'undefined') VexChatLinks.markTabElement(el, tab);
    // While the screen is shared, a private tab's title is blurred (js/screen-share-safe.js).
    if (typeof VexScreenShareSafe !== 'undefined') VexScreenShareSafe.markTabElement(el, tab);
    el.addEventListener('click', (e) => {
      if (e.target.closest('.tab-close')) {
        this.requestClose(tab.id);
      } else if (e.target.closest('.tab-capture') && localStorage.getItem('vex.captureMute.badge') === 'on') {
        // Opt-in (Settings > Tab comforts): the microphone or camera icon turns both off for this tab (js/capture-mute.js).
        Promise.resolve(window.VexCaptureMute || VexLazy.ensure('js/capture-mute.js')).then(() => window.VexCaptureMute.stopTab(tab.id))
          .catch(err => window.showToast?.(err.message, 'error'));
      } else if (e.target.closest('.tab-audio')) {
        // Plain click mutes; with Shift, choose which speakers it plays
        // through — Windows gives a whole program one device, so without this
        // a call and a music tab cannot be split.
        if (e.shiftKey && typeof AudioOutput !== 'undefined') this.chooseAudioOutput(tab, e.target.closest('.tab-audio'));
        else this.toggleMuteTab(tab.id);
      } else {
        // Ctrl or Shift-click picks several tabs (js/tab-select.js).
        if (typeof VexTabSelect !== 'undefined' && VexTabSelect.handleClick(e, tab)) return;
        this.switchTab(tab.id);
      }
    });

    el.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      this.showContextMenu(e, tab);
    });

    return el;
  },

  // Private/Tor badge for a tab, or '' when the tab uses a persistent session.
  _privateBadge(tab) {
    if (!tab.partition || String(tab.partition).startsWith('persist:')) return '';
    return String(tab.partition).startsWith('tor-') ? TAB_ICONS.tor : TAB_ICONS.private;
  },

  // Speaker badge: playing, muted, or nothing.
  _audioBadge(tab) {
    if (tab.muted) return TAB_ICONS.muted;
    if (tab.audible) return TAB_ICONS.audible;
    return '';
  },

  // Microphone / camera in use, reported by the guest preload's getUserMedia
  // wrapper (vex-media-capture). Not persisted: a restored tab is not
  // recording, so the property is non-enumerable and stays out of the session.
  setCapturing(id, kind, active) {
    const tab = this.tabs.find(t => t.id === id);
    if (!tab || (kind !== 'mic' && kind !== 'camera' && kind !== 'screen')) return;
    if (!Object.prototype.hasOwnProperty.call(tab, 'capturing')) {
      Object.defineProperty(tab, 'capturing', { value: {}, writable: true, enumerable: false, configurable: true });
    }
    tab.capturing = { ...tab.capturing, [kind]: !!active };
    this.renderTabUpdate(tab);
    document.dispatchEvent(new CustomEvent('vex:media-capture', { detail: { where: 'tab', id, kind, active: !!active } }));
  },

  isCapturing(tab) {
    return !!(tab && tab.capturing && (tab.capturing.mic || tab.capturing.camera || tab.capturing.screen));
  },

  // Pages you are building, where a console error is worth a badge.
  isLocalPage(url) {
    try {
      const u = new URL(String(url || ''));
      if (u.protocol === 'file:') return true;
      return /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/.test(u.hostname) || /\.local$/.test(u.hostname);
    } catch { return false; }
  },

  // The moon on a tab that is not running: asleep, or restored from the last
  // session and not opened yet (the Memory panel counts both as asleep).
  sleepBadge(tab) {
    return tab.sleeping ? TAB_ICONS.sleeping : tab._lazy ? TAB_ICONS.notLoaded : '';
  },

  // The count of console errors on a local page, with the last one on hover.
  errorBadge(tab) {
    if (!tab || !tab.consoleErrors) return '';
    return `<span class="tab-errors" title="${this._escapeHtml(tab.consoleErrors + ' console error' + VexPlural.s(tab.consoleErrors) + ' — last: ' + (tab.lastConsoleError || ''))}" aria-label="${tab.consoleErrors} console errors">${tab.consoleErrors > 99 ? '99+' : tab.consoleErrors}</span>`;
  },

  _captureBadge(tab) {
    if (!tab.capturing) return '';
    return (tab.capturing.camera ? TAB_ICONS.camera : '') + (tab.capturing.mic ? TAB_ICONS.mic : '');
  },

  // A line on a tab — "waiting on a reply", "compare with the other one" —
  // kept with the tab across restarts. Empty clears it.
  async editTabNote(id) {
    const tab = this.tabs.find(t => t.id === id);
    if (!tab) return null;
    const text = await vexPrompt({ title: 'Note on this tab', message: 'A line to remember why it is open. Leave it empty to remove the note.', value: tab.note || '', placeholder: 'Waiting on a reply', okLabel: 'Save' });
    if (text == null) return null;
    tab.note = String(text).trim().slice(0, 140);
    this.persistTabs();
    this.rebuildAllTabs?.();
    return tab.note;
  },

  // The note's marker for the tab strip: a small icon whose tooltip is the note.
  noteBadge(tab) {
    if (!tab || !tab.note) return '';
    return `<span class="tab-note" title="${this._escapeHtml(tab.note)}" aria-label="Note: ${this._escapeHtml(tab.note)}">${VexIcons.svg('note', { size: 11 })}</span>`;
  },

  // === Which session a tab is in ===========================================
  //
  // A container tab and an ordinary tab looked identical. That is how a
  // password goes into the wrong one, and how "why am I signed out" becomes a
  // mystery: the isolation is the whole feature and it was invisible. Every
  // tab not in the ordinary session now wears a marker and says which session
  // it is in when you hover it.
  //
  // The words and the class both come from SiteRoutes, so they cannot drift
  // apart into a tab that is striped one colour and described as another.
  SESSION_MARKERS: ['routed-tor', 'routed-proxy', 'container-tab'],

  _markSession(el, tab) {
    if (!el) return '';
    let mark = '', words = '';
    try {
      if (typeof SiteRoutes !== 'undefined') { mark = SiteRoutes.markerFor(tab); words = SiteRoutes.describe(tab); }
    } catch { /* an unmarked tab is better than a broken strip */ }
    for (const cls of this.SESSION_MARKERS) el.classList.toggle(cls, cls === mark);
    // Hovering says it in full. The page's own title stays first, because
    // that is what you are hovering to read; the session follows it.
    // The tab's own reason for being open (js/tab-reason.js) goes in the same
    // tooltip, after the title.
    let why = '';
    try { if (typeof VexTabReason !== 'undefined') why = VexTabReason.tooltip(tab); } catch { /* no reason line is better than a broken strip */ }
    if (words) el.dataset.session = words; else delete el.dataset.session;
    const extra = [why, words].filter(Boolean).join(' — ');
    if (extra) {
      el.title = (tab.title ? tab.title + ' — ' : '') + extra;
      if (why) el.dataset.why = '1'; else delete el.dataset.why;
    } else {
      if (el.dataset.why || (el.title && el.title.includes(' — This tab '))) el.title = tab.title || '';
      delete el.dataset.why;
    }
    return mark;
  },

  renderTabUpdate(tab) {
    this._notifyTabsChanged();
    const el = document.querySelector(`.tab-item[data-tab-id="${tab.id}"]`);
    if (!el) return;
    this._markSession(el, tab);

    // Sleep / keep-awake state also arrives through this path (webview.js fires
    // renderTabUpdate on media + load events, sleepTab/wakeTab toggle the class
    // themselves). Keeping them in sync here means the row never lies after a
    // partial update — previously only title/favicon/unread were refreshed.
    el.classList.toggle('sleeping', !!tab.sleeping);
    el.classList.toggle('not-loaded', !!tab._lazy && !tab.sleeping);
    el.classList.toggle('kept-awake', this._isKeptAwake(tab));

    // Audio badge. media-started-playing / media-paused (webview.js) and
    // toggleMuteTab both land here; without this the speaker icon only
    // appeared after an unrelated full rebuild.
    const wantAudio = this._audioBadge(tab);
    const haveAudio = el.querySelector('.tab-audio');
    if (!wantAudio) {
      if (haveAudio) haveAudio.remove();
    } else {
      const holder = document.createElement('div');
      holder.innerHTML = wantAudio;
      const next = holder.firstElementChild;
      if (haveAudio) haveAudio.replaceWith(next);
      else el.querySelector('.tab-close')?.before(next);
    }

    // Microphone / camera badge, the same way.
    el.querySelectorAll('.tab-capture').forEach(n => n.remove());
    const wantCapture = this._captureBadge(tab);
    if (wantCapture) {
      const holder = document.createElement('div');
      holder.innerHTML = wantCapture;
      const anchor = el.querySelector('.tab-audio') || el.querySelector('.tab-close');
      for (const n of [...holder.children]) anchor?.before(n);
    }

    // Sleep badge, same reasoning as the audio badge above.
    const haveSleep = el.querySelector('.sleep-indicator');
    const lazyOnly = !!(tab._lazy && !tab.sleeping);
    const wantSleep = this.sleepBadge(tab);
    if (wantSleep && (!haveSleep || haveSleep.classList.contains('not-loaded') !== lazyOnly)) {
      const holder = document.createElement('div');
      holder.innerHTML = wantSleep;
      if (haveSleep) haveSleep.replaceWith(holder.firstElementChild);
      else el.querySelector('.tab-close')?.before(holder.firstElementChild);
    } else if (!wantSleep && haveSleep) {
      haveSleep.remove();
    }

    const faviconArea = el.querySelector('.tab-loading, .tab-favicon, .tab-favicon-placeholder');
    if (faviconArea) {
      if (tab.loading) {
        if (!faviconArea.classList.contains('tab-loading')) {
          faviconArea.outerHTML = '<div class="tab-loading"></div>';
        }
      } else if (tab.favicon) {
        const image = document.createElement('img');
        image.className = 'tab-favicon'; image.alt = ''; image.src = tab.favicon;
        faviconArea.replaceWith(image);
      } else {
        faviconArea.outerHTML = '<div class="tab-favicon-placeholder"><svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.5"/></svg></div>';
      }
    }

    const titleEl = el.querySelector('.tab-title');
    if (titleEl) titleEl.textContent = (typeof VexTabNames !== 'undefined' && VexTabNames.display(tab)) || tab.title;

    // Unread dot
    const unreadEl = el.querySelector('.tab-unread');
    if (tab.unread && !unreadEl) {
      const dot = document.createElement('div');
      dot.className = 'tab-unread';
      el.querySelector('.tab-close').before(dot);
    } else if (!tab.unread && unreadEl) {
      unreadEl.remove();
    }
  },

  // Collapsing a group hides its tabs, the one in front included, which left
  // no tab marked active (found 2026-09-29). As in Chrome, move to the next
  // tab on screen outside it (after it, else before it), or open a new tab
  // when there is none.
  _leaveGroupBeforeCollapse(groupId) {
    const active = this.getActiveTab();
    if (!active || active.pinned || active.groupId !== groupId) return;
    const shown = (t) => t.pinned || !t.groupId || (t.groupId !== groupId && !(this.groups.find(g => g.id === t.groupId) || {}).collapsed);
    const order = this.displayOrder();
    const at = order.findIndex(t => t.id === active.id);
    const next = order.slice(at + 1).find(shown) || order.slice(0, at).reverse().find(shown);
    if (next) this.switchTab(next.id);
    else this.createTab(START_URL, true);
  },

  renderGroups() {
    const container = document.getElementById('tab-groups-container');
    container.innerHTML = '';

    console.log('[Tabs] renderGroups:', {
      groups: this.groups.length,
      tabs: this.tabs.length,
      groupedTabs: this.tabs.filter(t => t.groupId).length
    });

    this.groups.forEach(group => {
      const tabCount = this.tabs.filter(t => t.groupId === group.id).length;
      // Hide empty groups — if a group ends up with 0 tabs, don't show a
      // ghost row in the sidebar. It still exists (can be re-shown via
      // right-click Move-to on a tab) until the user explicitly deletes it.
      if (tabCount === 0) return;

      const el = document.createElement('div');
      el.className = `tab-group${group.collapsed ? ' collapsed' : ''}`;
      el.dataset.groupId = group.id;

      el.innerHTML = `
        <div class="tab-group-header">
          <div class="tab-group-dot" style="background: ${group.color}"></div>
          <span class="tab-group-name">${this._escapeHtml(group.name)}</span>
          <span class="tab-group-count">${tabCount}</span>
          <svg class="tab-group-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M4 3L8 6L4 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        </div>
        <div class="tab-group-tabs"></div>
      `;

      el.querySelector('.tab-group-header').addEventListener('click', (e) => {
        // Don't toggle when clicking a button inside the header
        if (e.target.closest('button')) return;
        if (!group.collapsed) this._leaveGroupBeforeCollapse(group.id);
        group.collapsed = !group.collapsed;
        el.classList.toggle('collapsed');
        const body = el.querySelector('.tab-group-tabs');
        console.log('[Tabs] Group toggle:', {
          groupId: group.id,
          collapsed: group.collapsed,
          tabsInDom: body ? body.children.length : 0
        });
        VexStorage.saveGroups(this.groups);
        // The horizontal strip renders a collapsed group's members away
        // entirely, but it only learns about state changes through
        // vex-tabs-changed. Without this, collapsing in the sidebar left the
        // same group's tabs still showing on the top bar (and vice versa).
        this._notifyTabsChanged();
      });

      el.querySelector('.tab-group-header').addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.showGroupContextMenu(e, group.id);
      });

      container.appendChild(el);
    });
  },

  // Phase 4b — render the closed-state stack header for each stack into
  // #tabs-list. Per docs/PHASE-4-TAB-STACKS-PLAN.md §3a, each stack emits ONE
  //
  //   <li class="tab-item tab-stack" data-stack-id="…">
  //
  // whose contents reflect the top tab (favicon + title) plus a count badge.
  // Member tabs are NOT rendered as separate elements in 4b — they're
  // represented entirely by the stack header. The renderTab filter at line
  // referenced below skips any tab whose stackId is set.
  //
  // The deck-of-cards illusion comes from CSS pseudo-elements on .tab-stack;
  // no extra DOM. Click-to-switch lives on the header itself and routes to
  // the topTabId tab. Expansion / right-click menu / Ctrl+ArrowDown are 4c.
  renderStacks() {
    const tabsList = document.getElementById('tabs-list');
    if (!tabsList) return;

    for (const stack of this.stacks) {
      const members = this.tabs.filter(t => t.stackId === stack.id);
      const memberCount = members.length;
      // Defensive: 4a's load-time prune + auto-disband should keep this from
      // ever hitting in practice. If we still see one, log + skip — better
      // than rendering an empty header that goes nowhere on click.
      if (memberCount === 0) {
        console.warn('[Tabs] renderStacks: skipping empty stack', stack.id);
        continue;
      }
      let topTab = this.tabs.find(t => t.id === stack.topTabId && t.stackId === stack.id);
      if (!topTab) {
        // topTabId is stale — most commonly because tab ids are reassigned on
        // restore (tab-${++counter}) but topTabId still points at a previous
        // session's id. Fall back to the first member (as the horizontal strip
        // already does) so the stack stays VISIBLE instead of vanishing, and
        // repair the id so it resolves directly next render.
        topTab = members[0];
        if (topTab) stack.topTabId = topTab.id;
        else { console.warn('[Tabs] renderStacks: no members for stack', stack.id); continue; }
      }

      // Phase 4c — expansion is ephemeral UI state in _expandedStackIds.
      // Absent ⇒ collapsed (the default for any freshly created stack).
      const expanded = this._expandedStackIds.has(stack.id);

      const el = document.createElement('div');
      el.className = 'tab-item tab-stack' + (expanded ? ' expanded' : '');
      el.dataset.stackId = stack.id;
      // Per the existing --group-color pattern in tabs.css, expose the stack
      // colour as a CSS custom property so the deck-of-cards pseudo-elements
      // and left-border accent can pull from it without inline style hacks.
      el.style.setProperty('--stack-color', stack.color || '#d4a574');

      const favicon = topTab.favicon
        ? '<img class="tab-favicon" alt="">'
        : `<div class="tab-favicon-placeholder">${this._escapeHtml((topTab.title || 'T')[0])}</div>`;
      // Count badge is shown only when collapsed (CSS hides it on .expanded):
      // "Research (5)" collapsed, just "Research" expanded — per the 4c spec.
      // The chevron mirrors the tab-group chevron and rotates on expand.
      el.innerHTML = `
        ${favicon}
        <span class="tab-title">${this._escapeHtml(topTab.title || 'Untitled')}</span>
        <span class="tab-stack-count" aria-label="${memberCount} tabs in stack">${memberCount}</span>
        <svg class="tab-stack-chevron" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 3L8 6L4 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>
      `;

      // Phase 4c — clicking the header toggles expand/collapse. This
      const stackIcon = el.querySelector('img.tab-favicon');
      if (stackIcon) stackIcon.src = topTab.favicon;
      // supersedes the 4b click-to-switch: switching to a tab now happens by
      // clicking a member row inside the expanded stack (see below).
      el.addEventListener('click', () => this.toggleStackExpanded(stack.id));
      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.showStackContextMenu(e, stack.id);
      });

      tabsList.appendChild(el);

      // Expanded — render every member as an indented .tab-item.in-stack row
      // directly below the header. Reusing _createTabElement keeps the member
      // rows' click-to-switch / close / context-menu wiring identical to a
      // free tab; clicking one switches to it without leaving the stack.
      if (expanded) {
        for (const member of members) {
          const memberEl = this._createTabElement(member);
          memberEl.classList.add('in-stack');
          memberEl.style.setProperty('--stack-color', stack.color || '#d4a574');
          tabsList.appendChild(memberEl);
        }
      }
    }
  },

  // Phase 4c — Feature 3. Flip a stack between collapsed and expanded.
  // Expansion lives only in memory (_expandedStackIds); a full rebuild
  // re-renders the strip with or without the member rows.
  toggleStackExpanded(stackId) {
    const stack = this.stacks.find(s => s.id === stackId);
    if (!stack) return;
    if (this._expandedStackIds.has(stackId)) {
      this._expandedStackIds.delete(stackId);
    } else {
      this._expandedStackIds.add(stackId);
    }
    this.rebuildAllTabs();
  },

  // Phase 4c — Feature 1. Turn an existing tab group into a stack: every tab
  // in the group becomes a stack member (createStack clears their groupId via
  // _setTabStack), then the now-empty group object is dropped. The new stack
  // starts collapsed — its id is never added to _expandedStackIds here.
  convertGroupToStack(groupId) {
    const group = this.groups.find(g => g.id === groupId);
    if (!group) return null;
    const tabIds = this.tabs.filter(t => t.groupId === groupId).map(t => t.id);
    if (tabIds.length < 2) {
      window.showToast?.('A stack needs at least 2 tabs', 'info');
      return null;
    }
    const stack = this.createStack(tabIds, group.name, group.color);
    if (!stack) return null;

    // createStack already cleared groupId on every member; drop the emptied
    // group object so it doesn't linger in TabManager.groups + storage.
    this.groups = this.groups.filter(g => g.id !== groupId);
    if (typeof VexStorage !== 'undefined' && typeof VexStorage.saveGroups === 'function') {
      VexStorage.saveGroups(this.groups);
    }

    this.rebuildAllTabs();
    this.persistTabs();
    window.showToast?.(`Converted "${group.name}" to a stack`, 'success');
    return stack;
  },

  // Phase 4c — Feature 5. Right-click menu for a stack header.
  showStackContextMenu(event, stackId) {
    document.querySelectorAll('.tab-context-menu, .tab-group-context-menu, .context-menu-overlay').forEach(m => m.remove());
    const stack = this.stacks.find(s => s.id === stackId);
    if (!stack) return;
    const members = this.tabs.filter(t => t.stackId === stackId);
    const count = members.length;

    const menu = document.createElement('div');
    menu.className = 'tab-context-menu tab-stack-context-menu';
    const x = event.clientX, y = event.clientY;
    menu.style.left = x + 'px';
    menu.style.top  = y + 'px';
    menu.innerHTML = `
      <div class="tab-context-item" data-action="ungroup">${MENU_ICONS.ungroup}Ungroup (back to group)</div>
      <div class="tab-context-sep"></div>
      <div class="tab-context-item danger" data-action="close-tabs">${MENU_ICONS.close}Close all ${count} tab${VexPlural.s(count)}</div>
    `;
    document.body.appendChild(menu);
    this._clampMenuToViewport(menu, x, y);

    menu.querySelectorAll('.tab-context-item').forEach(item => {
      item.addEventListener('click', () => {
        const action = item.dataset.action;
        this._dismissMenu(menu);
        this._handleStackAction(action, stackId);
      });
    });
    this._attachMenuDismissal(menu);
  },

  _handleStackAction(action, stackId) {
    const stack = this.stacks.find(s => s.id === stackId);
    if (!stack) return;
    const members = this.tabs.filter(t => t.stackId === stackId);

    switch (action) {
      case 'close-tabs': {
        // Each closeTab routes through removeTabFromStack; the stack
        // auto-disbands once it falls below 2 members, so closing the whole
        // member set also removes the stack object. closeTab rebuilds the
        // strip per-call (see its 4c tail), keeping the DOM in sync.
        const n = members.length;
        this.closeTabsPreviewed(members.map(t => t.id), k => `Closed ${k} tab${VexPlural.s(k)} in “${stack.name}”`, {}, { title: 'Close the ' + n + ' tabs in “' + stack.name + '”?' })
          .catch(err => window.showToast?.(err.message, 'error'));
        this._expandedStackIds.delete(stackId);
        break;
      }
      case 'ungroup': {
        // Convert the stack back into a regular group: re-home every member
        // into a fresh group (which clears stackId), then drop the stack.
        const id = 'grp_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        this.groups.push({ id, name: stack.name, color: stack.color, collapsed: false });
        members.forEach(t => this._setTabGroup(t.id, id));
        this.stacks = this.stacks.filter(s => s.id !== stackId);
        this._expandedStackIds.delete(stackId);
        if (typeof VexStorage !== 'undefined') {
          if (typeof VexStorage.saveGroups === 'function') VexStorage.saveGroups(this.groups);
          if (typeof VexStorage.saveStacks === 'function') VexStorage.saveStacks(this.stacks);
        }
        this.rebuildAllTabs();
        this.persistTabs();
        window.showToast?.(`Ungrouped "${stack.name}"`, 'info');
        break;
      }
    }
  },

  // Right-click menu for a group header
  showGroupContextMenu(event, groupId) {
    document.querySelectorAll('.tab-group-context-menu, .tab-context-menu, .context-menu-overlay').forEach(m => m.remove());
    const group = this.groups.find(g => g.id === groupId);
    if (!group) return;
    const tabsInGroup = this.tabs.filter(t => t.groupId === groupId);

    const menu = document.createElement('div');
    menu.className = 'tab-context-menu tab-group-context-menu';
    menu.style.left = event.clientX + 'px';
    menu.style.top  = event.clientY + 'px';
    const x = event.clientX, y = event.clientY;
    const count = tabsInGroup.length;
    // "Convert to Stack" needs \u22652 tabs (createStack rejects single-member
    // stacks \u2014 Section 7 risk register). Disabled, not hidden, so the user
    // sees the option exists and learns why it's unavailable.
    const canStack = count >= 2;
    // A repository's group with a granted folder: open a terminal there (js/dev-desk.js).
    const devRow = (typeof DevDesk !== 'undefined' ? DevDesk.groupRow(group.name) : null);
    menu.innerHTML = `
      <div class="tab-context-item" data-action="rename">${MENU_ICONS.rename}Rename group</div>
      <div class="tab-context-item" data-action="change-color">${MENU_ICONS.color}Change color</div>
      <div class="tab-context-item${canStack ? '' : ' disabled'}" data-action="convert-to-stack" title="${canStack ? '' : 'A stack needs at least 2 tabs'}">${MENU_ICONS.stack}Convert to Stack</div>
      <div class="tab-context-sep"></div>
      <div class="tab-context-item" data-action="sleep-tabs">${MENU_ICONS.sleep}Sleep ${count} tab${VexPlural.s(count)}</div>
      <div class="tab-context-item" data-action="reload-tabs">${MENU_ICONS.reload}Reload them</div>
      <div class="tab-context-item" data-action="mute-tabs">${MENU_ICONS.mute}Mute or unmute them</div>
      <div class="tab-context-item" data-action="save-session">${MENU_ICONS.save}Save as a session</div>
      <div class="tab-context-item" data-action="share-group">${MENU_ICONS.save}Share this group…</div>
      ${typeof VexResearch !== 'undefined' && VexResearch.enabled() ? `<div class="tab-context-item" data-action="research">${VexIcons.svg('book', { size: 14 })}${escapeHtml(VexResearch.groupLabel(count))}</div>` : ''}
      ${devRow ? `<div class="tab-context-item" data-action="dev-terminal">${MENU_ICONS.reload}${escapeHtml(devRow.label)}</div>` : ''}
      <div class="tab-context-sep"></div>
      <div class="tab-context-item" data-action="close-tabs">${MENU_ICONS.close}Close ${count} tab${VexPlural.s(count)}</div>
      <div class="tab-context-item" data-action="ungroup">${MENU_ICONS.ungroup}Ungroup (keep tabs)</div>
      <div class="tab-context-sep"></div>
      <div class="tab-context-item danger" data-action="delete">${MENU_ICONS.trash}Delete group &amp; all tabs</div>
    `;
    document.body.appendChild(menu);
    this._clampMenuToViewport(menu, x, y);

    menu.querySelectorAll('.tab-context-item').forEach(item => {
      item.addEventListener('click', () => {
        if (item.classList.contains('disabled')) return;
        const action = item.dataset.action;
        this._dismissMenu(menu);
        this._handleGroupAction(action, groupId);
      });
    });
    this._attachMenuDismissal(menu);
  },

  async _handleGroupAction(action, groupId) {
    const group = this.groups.find(g => g.id === groupId);
    if (!group) return;
    const tabsInGroup = this.tabs.filter(t => t.groupId === groupId);

    switch (action) {
      // A group is a unit — "these six tabs" — so the things you do to a tab
      // should be doable to all of them at once (idea 30).
      case 'sleep-tabs': {
        let slept = 0;
        for (const t of tabsInGroup) {
          if (t.sleeping || t.id === this.activeTabId) continue;
          // sleepTab spares kept-awake and split-view tabs; sound and a
          // recording are spared here, as the toast below promises.
          if ((t.audible && !t.muted) || this.isCapturing(t)) continue;
          try { await this.sleepTab(t.id); if (t.sleeping) slept++; }
          catch (err) { window.VexProblems?.note('Tab groups', 'Could not sleep a tab', err); }
        }
        window.showToast?.(slept ? 'Slept ' + slept + ' tab' + VexPlural.s(slept) + ' in “' + group.name + '”' : 'Nothing in “' + group.name + '” could sleep — a tab playing sound or kept awake is left alone');
        this.rebuildAllTabs();
        return;
      }
      case 'share-group': {
        // Share a space (js/share-space-ui.js) is a late module: until it has loaded the menu says so.
        if (typeof VexShareSpaceUI === 'undefined') { window.showToast?.('Share a space is still loading. Try again in a moment.', 'error'); return; }
        try { VexShareSpaceUI.share({ groupId }); } catch (err) { window.showToast?.(err.message, 'error', 6000); }
        return;
      }
      case 'reload-tabs': {
        let done = 0;
        for (const t of tabsInGroup) {
          const wv = WebviewManager.webviews.get(t.id);
          if (!wv || t.sleeping || t._lazy) continue;
          try { wv.reload(); done++; } catch (err) { window.VexProblems?.note('Tab groups', 'Could not reload a tab', err); }
        }
        window.showToast?.(done ? 'Reloading ' + done + ' tab' + VexPlural.s(done) : 'Nothing in “' + group.name + '” is loaded to reload');
        return;
      }
      case 'mute-tabs': {
        // All on, or all off: whichever leaves the group in one state. Done
        // here rather than through toggleMuteTab, which says so for each tab
        // — six toasts for one click — and can only reach loaded tabs.
        const want = tabsInGroup.some(t => !t.muted);
        let changed = 0, asleep = 0;
        for (const t of tabsInGroup) {
          const wv = WebviewManager.webviews.get(t.id);
          if (!wv) { asleep++; continue; }
          try { wv.setAudioMuted(want); t.muted = want; this.renderTabUpdate(t); changed++; }
          catch (err) { window.VexProblems?.note('Tab groups', 'Could not mute a tab', err); }
        }
        this.persistTabs();
        window.showToast?.((changed ? (want ? 'Muted ' : 'Unmuted ') + changed + ' tab' + VexPlural.s(changed) : 'Nothing to mute')
          + (asleep ? ' — ' + asleep + ' sleeping tab' + VexPlural.s(asleep) + ' will be silent anyway' : ''));
        return;
      }
      case 'dev-terminal': {
        if (typeof DevDesk === 'undefined') return;
        try { await DevDesk.openTerminalFor(group.name); }
        catch (err) { window.showToast?.((err && err.message) || 'Could not open the terminal', 'error'); }
        return;
      }
      case 'research': {
        VexResearch.start({ tabs: tabsInGroup }).catch(err => window.showToast?.(err.message, 'error'));
        break;
      }
      case 'save-session': {
        if (typeof SessionManager === 'undefined') { window.showToast?.('Sessions are not available in this build', 'error'); return; }
        const name = await vexPrompt({ title: 'Save “' + group.name + '” as a session', message: 'The pages in this group, saved so you can open them again later.', value: group.name, okLabel: 'Save' });
        if (name == null) return;
        try {
          SessionManager.saveCurrentSession(name, tabsInGroup);
          window.showToast?.('Saved “' + name + '” — Ctrl+K › Load Session to open it again');
        } catch (err) { window.showToast?.((err && err.message) || 'Could not save it', 'error'); }
        return;
      }
      // NB: rebuildAllTabs() calls renderGroups() internally. Calling
      // renderGroups() separately AFTER rebuildAllTabs() blanks every tab
      // out of every group (innerHTML = ''). Just call rebuildAllTabs().
      case 'rename': {
        // Native prompt() is disabled in Electron renderer — use in-app modal.
        this._promptInput('Rename group', 'New name', group.name).then(name => {
          if (name && name.trim()) this.renameGroup(group.id, name);
        });
        break;
      }
      case 'change-color': {
        this._showGroupColorPicker(groupId, (colorValue) => {
          // colorValue is a CSS color or a var(--vex-*) ref (see _themeGroupPalette).
          group.color = colorValue;
          VexStorage.saveGroups(this.groups);
          this.rebuildAllTabs();
        });
        break;
      }
      case 'convert-to-stack': {
        this.convertGroupToStack(groupId);
        break;
      }
      // Both close at once; Undo on the toast brings the group back whole.
      case 'close-tabs': {
        this.closeTabsPreviewed(tabsInGroup.map(t => t.id), k => `Closed ${k} tab${VexPlural.s(k)} in “${group.name}”`, {}, { title: 'Close the ' + tabsInGroup.length + ' tabs in “' + group.name + '”?' })
          .catch(err => window.showToast?.(err.message, 'error'));
        break;
      }
      case 'ungroup': {
        tabsInGroup.forEach(t => { this._setTabGroup(t.id, null); });
        this.groups = this.groups.filter(g => g.id !== groupId);
        VexStorage.saveGroups(this.groups);
        this.rebuildAllTabs();
        this.persistTabs();
        window.showToast?.('Tabs ungrouped', 'info');
        break;
      }
      case 'delete': {
        // The group goes with its last tab (closeTab), and Undo puts it back
        // as it was. One with no tabs (never drawn) just goes.
        if (tabsInGroup.length) {
          this.closeTabsWithUndo(tabsInGroup.map(t => t.id), `Deleted the group “${group.name}” and closed its ${tabsInGroup.length} tab${VexPlural.s(tabsInGroup.length)}`);
        }
        if (this.groups.some(g => g.id === groupId)) {
          this.groups = this.groups.filter(g => g.id !== groupId);
          VexStorage.saveGroups(this.groups);
          this.rebuildAllTabs();
          this.persistTabs();
        }
        break;
      }
    }
  },

  _newGroupFromTab(tab) { return this._newGroupFromTabs([tab]); },

  // One new group holding every tab in `tabs` (the tab menu's "Add to new
  // group", and the bulk Group action on selected tabs, js/tab-select.js).
  async _newGroupFromTabs(tabs) {
    // Electron's renderer disables the native window.prompt() — it returns
    // null silently, which silently swallowed this whole flow before. Use the
    // in-app modal instead.
    const name = await this._promptInput('New group', 'Group name', '');
    if (!name || !name.trim()) return;
    const id = 'grp_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    // Default a new group to the active theme's accent (as a var() ref so it
    // re-matches when the theme changes); recolor from the theme palette via
    // right-click.
    const defaultColor = (this._themeGroupPalette()[0] || {}).ref || GROUP_COLORS[0];
    this.groups.push({ id, name: name.trim(), color: defaultColor, collapsed: false });
    // Unpins it too (moveTabToGroup): a pinned tab stayed in the pinned row
    // and the new group was never drawn, under a "Created group" toast
    // (found 2026-09-29).
    for (const tab of tabs) this.moveTabToGroup(tab.id, id);
    VexStorage.saveGroups(this.groups);
    this.rebuildAllTabs();
    this.persistTabs();
    window.showToast?.(`Created group "${name.trim()}"`, 'success');
  },

  // Build the group-color palette from the ACTIVE theme's own tokens so the
  // choices always belong to the current theme — pick in Dracula and you get
  // Dracula's purple/pink/green; pick in Ocean and you get its cyans.
  //
  // Returns [{ ref, color }] where:
  //   • ref   — what we STORE on the group: a CSS var() reference like
  //             "var(--vex-accent)". Stored as a var() so the group RE-MATCHES
  //             the theme when the user switches themes — the var re-resolves
  //             live against the new [data-theme] with zero re-render.
  //   • color — the var's CURRENTLY resolved hex, used to paint the swatch and
  //             to de-dup roles that collapse to the same hue in this theme.
  // getComputedStyle returns custom properties as their authored value, and the
  // theme blocks define these semantic vars as plain hex, so reading them gives
  // real colors. Falls back to fixed hexes (ref == color) when tokens can't be
  // read (e.g. jsdom under vitest) — those simply won't re-theme.
  _themeGroupPalette() {
    const roles = [
      '--vex-accent', '--vex-text-accent', '--vex-success',
      '--vex-warning', '--vex-danger', '--accent', '--primary',
    ];
    try {
      const cs = getComputedStyle(document.documentElement);
      const seen = new Set();
      const out = [];
      for (const r of roles) {
        const v = (cs.getPropertyValue(r) || '').trim();
        // Skip empties and anything still symbolic — can't de-dup or preview it.
        if (!v || /var\(|color-mix/i.test(v) || /^(transparent|inherit|initial)$/i.test(v)) continue;
        const key = v.toLowerCase().replace(/\s+/g, '');
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ ref: `var(${r})`, color: v });
      }
      if (out.length >= 4) return out.slice(0, 8);
    } catch { /* fall through to fixed palette */ }
    return GROUP_COLORS.map(c => ({ ref: c, color: c }));
  },

  // Map an AI-suggested color NAME (indigo/cyan/green/amber/red/violet/rose/
  // teal — what the AI grouper + AI tab-media emit) to a theme palette ref, so
  // AI-created groups also match the theme and re-theme on switch like manual
  // ones. Same name → same palette slot (keeps the AI's "these groups differ"
  // intent). Falls back to the AI's fixed hex when the live theme palette can't
  // be read (e.g. jsdom, or before themes load).
  _aiGroupColorRef(name) {
    const order = ['indigo', 'violet', 'cyan', 'teal', 'green', 'amber', 'rose', 'red'];
    const pal = this._themeGroupPalette();
    // pal is the fixed fallback when ref === color (hex) for the first entry.
    const isLiveTheme = Array.isArray(pal) && pal.length && pal[0].ref !== pal[0].color;
    if (isLiveTheme) {
      const idx = order.indexOf(name);
      return pal[(idx < 0 ? 0 : idx) % pal.length].ref;
    }
    const HEX = {
      indigo: '#6366f1', cyan: '#06b6d4', green: '#22c55e', amber: '#f59e0b',
      red: '#ef4444', violet: '#8b5cf6', rose: '#f43f5e', teal: '#14b8a6',
    };
    return HEX[name] || '#6366f1';
  },

  _showGroupColorPicker(groupId, onPick) {
    const colors = this._themeGroupPalette();
    document.querySelectorAll('.group-color-picker-overlay').forEach(o => o.remove());
    const overlay = document.createElement('div');
    overlay.className = 'group-color-picker-overlay';
    overlay.innerHTML = `
      <div class="group-color-picker">
        <div class="group-color-picker-title">Pick a color</div>
        <div class="group-color-grid">
          ${colors.map(c => `<button class="group-color-swatch" data-color="${c.ref}" style="background:${c.color}" title="${c.color}"></button>`).join('')}
        </div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelectorAll('.group-color-swatch').forEach(btn => {
      btn.addEventListener('click', () => {
        onPick(btn.dataset.color);
        overlay.remove();
      });
    });
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });
    // Escape closes it; it did nothing (found 2026-09-29). The listener goes
    // with the overlay however that closes.
    const onKey = (e) => {
      if (!overlay.isConnected) { document.removeEventListener('keydown', onKey, true); return; }
      if (e.key === 'Escape') { e.preventDefault(); overlay.remove(); document.removeEventListener('keydown', onKey, true); }
    };
    document.addEventListener('keydown', onKey, true);
  },

  showContextMenu(e, tab) {
    // Remove existing menu
    document.querySelectorAll('.tab-context-menu, .tab-group-context-menu, .context-menu-overlay').forEach(m => m.remove());

    const menu = document.createElement('div');
    menu.className = 'tab-context-menu';
    const x = e.clientX, y = e.clientY;
    menu.style.left = x + 'px';
    menu.style.top  = y + 'px';

    // Only offer Move-to for groups OTHER than the tab's current one,
    // and only if the group actually has tabs (prunes zombie groups).
    const liveGroupIds = new Set(this.tabs.map(t => t.groupId).filter(Boolean));
    const moveTargets = this.groups.filter(g =>
      g.id !== tab.groupId && (liveGroupIds.has(g.id) || this.tabs.some(t => t.groupId === g.id))
    );

    const webPage = /^https?:/i.test(tab.url || '');
    const items = [
      // Reload and Bookmark were missing, and the six snooze times sat inline,
      // which made this menu 620px tall (walkthrough L10, 2026-10-07).
      { label: 'Reload', action: () => this._reloadTabFromMenu(tab) },
      { label: 'Duplicate', action: () => this.duplicateTab(tab) },
      // The address without what identifies you, or as a Markdown link (js/tabs-nav.js).
      ...(webPage && typeof VexTabsNav !== 'undefined' && VexTabsNav.on('cleanCopy')
        ? [
          { label: 'Copy clean link', action: () => VexTabsNav.copyLink(tab, 'clean').catch(err => window.showToast?.('Could not copy the link: ' + ((err && err.message) || err), 'error')) },
          { label: 'Copy as Markdown link', action: () => VexTabsNav.copyLink(tab, 'markdown').catch(err => window.showToast?.('Could not copy the link: ' + ((err && err.message) || err), 'error')) },
        ]
        : []),
      // Route through togglePinTab, which rebuilds the strip. Flipping
      // tab.pinned inline (the old code) persisted the new state but left the
      // UI untouched: the pinned-tabs row was never built and the horizontal
      // strip never got .pinned, so "Pin Tab" looked like it did nothing until
      // some unrelated rebuild happened to run.
      { label: tab.pinned ? 'Unpin Tab' : 'Pin Tab', action: () => this.togglePinTab(tab.id) },
      // A pinned tab's home page, and tabs kept in every workspace (js/pinned-home.js, js/essentials.js).
      ...(typeof VexPinnedHome !== 'undefined' ? VexPinnedHome.menuItems(tab) : []),
      ...(typeof VexEssentials !== 'undefined' ? VexEssentials.menuItems(tab) : []),
      ...(typeof VexTabNames !== 'undefined' && VexTabNames.enabled() && VexTabNames.allowed(tab)
        ? [{ label: 'Rename tab…', action: () => VexTabNames.rename(tab).catch(err => window.showToast?.(err.message, 'error')) }]
        : []),
      // Move the tab to a window of its own, or open a copy there (js/tab-names.js).
      ...(typeof VexTabWindow !== 'undefined' ? VexTabWindow.menuItems(tab) : []),
      ...(webPage && typeof Bookmarks !== 'undefined'
        ? [{ label: Bookmarks.has(tab.url) ? 'Remove bookmark' : 'Bookmark…', action: () => Bookmarks.toggle(tab.url, tab.title) }]
        : []),
      // A sourced brief from some tabs (js/research-mode.js); nothing when the feature is off or not loaded yet.
      ...(typeof VexResearch !== 'undefined' ? VexResearch.menuItems(tab) : []),
      // Not for a private or Tor tab or a Vex page (js/handoff.js).
      ...(typeof Handoff !== 'undefined' && Handoff.sendable(tab).ok
        ? [{ label: 'Send to your devices…', action: () => Handoff.openMenu(tab, { x, y }) }]
        : []),
      { label: tab.note ? 'Edit the note on this tab…' : 'Add a note to this tab…', action: () => this.editTabNote(tab.id) },
      // A tab stays open because closing it loses it. Snoozing closes it now
      // and opens it again when you said (js/tab-snooze.js).
      ...(typeof TabSnooze !== 'undefined' && TabSnooze.canSnooze(tab)
        ? [{ label: 'Snooze until', sub: Object.entries(TabSnooze.WHEN).map(([key, rule]) => ({
          label: rule.label,
          action: () => {
            try { const e = TabSnooze.snooze(tab.id, key); window.showToast?.('Back ' + rule.label.toLowerCase() + ' — ' + new Date(e.at).toLocaleString()); }
            catch (err) { window.showToast?.((err && err.message) || 'Could not snooze it', 'error'); }
          },
        })) }]
        : []),
      // Tabs are .top-tab / .tab-item / .pinned-tab — there is no .tab, so the
      // menu opened at the window's left edge (found 2026-09-29).
      { label: 'Play through…', action: () => this.chooseAudioOutput(tab, this._tabElement(tab.id) || document.body) },
      { label: 'Page volume…', action: async () => {
        // Electron's renderer disables window.prompt() — it returns null with
        // no error, so the old `: prompt(...)` fallback silently did nothing.
        // Say so instead of pretending the menu item worked.
        if (typeof vexPromptModal !== 'function') { window.showToast?.('The volume dialog is unavailable', 'error'); return; }
        // The figure this site is already kept at, if any (js/site-volume.js).
        const saved = SiteVolume.get(tab.url);
        const v = await vexPromptModal('Page volume (0–100%)', String(saved == null ? 100 : saved));
        if (v == null) return;                     // cancelled
        const n = parseInt(v, 10);
        // "fifty" closed the dialog without a word (found 2026-09-29).
        if (isNaN(n)) { window.showToast?.('Page volume needs a number from 0 to 100', 'warn'); return; }
        const wv = WebviewManager.webviews.get(tab.id);
        if (!wv) { window.showToast?.('This tab is not loaded — open it first', 'warn'); return; }
        let vol;
        try { vol = SiteVolume.set(tab.url, n); }
        catch (err) { window.showToast?.(err.message, 'error'); return; }
        const host = SiteVolume.host(tab.url);
        // Every frame of the page, so a player in an embedded frame is reached
        // too (SiteVolume.applyTo; found 2026-09-29).
        SiteVolume.applyTo(wv, vol)
          .then(r => window.showToast?.((vol === 100 ? 'Volume 100% — ' + host + ' is no longer kept quieter' : 'Volume ' + vol + '% — kept for ' + host)
            + (r && r.unreachedFrames ? ' — not inside the ' + r.unreachedFrames + ' embedded frame' + VexPlural.s(r.unreachedFrames) + ', which Vex cannot reach' : '')))
          .catch(err => window.showToast?.('Could not set the volume: ' + err.message, 'error'));
      } },
      { sep: true },
      ...moveTargets.map(g => ({
        label: `Move to ${g.name}`,
        color: g.color,
        action: () => {
          // moveTabToGroup unpins it: a pinned tab only ever draws in the
          // pinned row, so "Move to" on one changed nothing on screen and the
          // group stayed invisible (found 2026-09-29).
          this.moveTabToGroup(tab.id, g.id);
          this.rebuildAllTabs();
          this.persistTabs();
        }
      })),
      ...(moveTargets.length ? [{ sep: true }] : []),
      { label: 'Add to new group', action: () => this._newGroupFromTab(tab) },
      ...(tab.groupId ? [{ label: '\u2190 Remove from group', action: () => { this._setTabGroup(tab.id, null); this.rebuildAllTabs(); this.persistTabs(); } }] : []),
      { sep: true },
      { label: tab.muted ? 'Unmute Tab' : 'Mute Tab', action: () => this.toggleMuteTab(tab.id) },
      { label: 'Mute All Others', action: () => this.muteAllOtherTabs(tab.id) },
      { sep: true },
      // The tab in front cannot sleep (sleepTab refuses it), so it is not
      // offered one; the item used to do nothing at all (found 2026-09-29).
      // Nor is a tab showing in a split pane: forced, it blanked the visible
      // pane (found 2026-09-29).
      ...(tab.sleeping || (tab.id !== this.activeTabId && !this._inSplitPane(tab.id))
        ? [{ label: tab.sleeping ? 'Wake Tab' : 'Sleep Tab', action: () => tab.sleeping ? this.wakeTab(tab.id) : this.sleepTab(tab.id, true) }]
        : []),
      // "Why is Vex using 4 GB?" starts with one tab. This opens the task
      // list with this tab's process already picked out (js/tasks.js).
      { label: 'What is this using?…', action: () => { if (typeof VexTasks !== 'undefined') VexTasks.open({ tab: tab.id }); } },
      { label: this._isKeptAwake(tab) ? 'Keep awake — change…' : 'Prevent from sleeping…', action: () => this._showKeepAwakeChooser(tab) },
      { sep: true },
      { label: 'Close', action: () => this.requestClose(tab.id), danger: true },
      { label: 'Close Others', action: () => this.closeOtherTabs(tab.id), danger: true },
      { label: 'Close Tabs to the Right', action: () => this.closeTabsToTheRight(tab.id), danger: true }
    ];

    // A row with `sub` opens its list beside the menu. In the page, not in the
    // menu: the menu scrolls when it is tall and would clip it. It goes when
    // the menu goes, or when another row is hovered.
    let openSub = null, openRow = null;
    const closeSub = () => {
      if (openSub) openSub.remove();
      if (openRow) { openRow.classList.remove('open'); openRow.setAttribute('aria-expanded', 'false'); }
      openSub = openRow = null;
    };
    const showSub = (row, subItems) => {
      if (openRow === row) return;
      closeSub();
      const sub = document.createElement('div');
      sub.className = 'tab-context-menu ctx-submenu';
      sub.setAttribute('role', 'menu');
      for (const it of subItems) {
        const el = document.createElement('div');
        el.className = 'tab-context-item';
        el.setAttribute('role', 'menuitem');
        el.textContent = it.label;
        el.addEventListener('click', () => { closeSub(); it.action(); this._dismissMenu(menu); });
        sub.appendChild(el);
      }
      // Placed before it is put in the page, or it is measured at the
      // stylesheet's left (the window's right edge) and always flips left
      // over the menu (found 2026-10-08; webview.js _renderMenu does the same).
      const rowBox = row.getBoundingClientRect(), menuBox = menu.getBoundingClientRect();
      let left = menuBox.right - 4, top = rowBox.top - 7;
      sub.style.position = 'fixed';
      sub.style.transition = 'none';
      sub.style.left = left + 'px'; sub.style.top = top + 'px';
      document.body.appendChild(sub);
      const r = sub.getBoundingClientRect();
      if (r.right > window.innerWidth - 4) left = Math.max(4, menuBox.left - r.width + 4);
      if (r.bottom > window.innerHeight - 4) top = Math.max(4, window.innerHeight - r.height - 8);
      sub.style.left = left + 'px'; sub.style.top = top + 'px';
      openSub = sub; openRow = row;
      row.classList.add('open');
      row.setAttribute('aria-expanded', 'true');
    };
    const gone = new MutationObserver(() => { if (!menu.isConnected) { closeSub(); gone.disconnect(); } });
    gone.observe(document.body, { childList: true });
    menu.addEventListener('scroll', closeSub, { passive: true });
    // The keyboard (_menuKey) closes the list when Left or Escape leaves it.
    menu._closeSub = closeSub;

    items.forEach(item => {
      if (item.sep) {
        const sep = document.createElement('div');
        sep.className = 'tab-context-sep';
        menu.appendChild(sep);
      } else if (item.sub) {
        const el = document.createElement('div');
        el.className = 'tab-context-item has-sub';
        el.setAttribute('aria-haspopup', 'menu');
        el.setAttribute('aria-expanded', 'false');
        el.textContent = item.label;
        if (typeof VexIcons !== 'undefined') el.insertAdjacentHTML('beforeend', '<span class="ctx-sub-chevron">' + VexIcons.svg('chevron-right', { size: 14, className: 'ctx-icon' }) + '</span>');
        el.addEventListener('mouseenter', () => showSub(el, item.sub));
        el.addEventListener('click', () => showSub(el, item.sub));
        menu.appendChild(el);
      } else {
        const el = document.createElement('div');
        el.className = `tab-context-item${item.danger ? ' danger' : ''}`;
        if (item.color) {
          el.innerHTML = `<span class="ctx-color-dot" style="background:${item.color}"></span>${this._escapeHtml(item.label)}`;
        } else {
          el.textContent = item.label;
        }
        el.addEventListener('mouseenter', closeSub);
        el.addEventListener('click', () => {
          item.action();
          this._dismissMenu(menu);
        });
        menu.appendChild(el);
      }
    });

    document.body.appendChild(menu);
    this._clampMenuToViewport(menu, x, y);
    this._attachMenuDismissal(menu, { keys: true });
  },

  // Reload from the tab's menu: a sleeping tab is woken, the tab in front
  // reloads the way the toolbar's button does, any other loaded tab reloads.
  _reloadTabFromMenu(tab) {
    if (tab.sleeping) { this.wakeTab(tab.id); return; }
    if (typeof WebviewManager === 'undefined') throw new Error('Pages are not available right now');
    if (tab.id === this.activeTabId) { WebviewManager.reload(); return; }
    const wv = WebviewManager.webviews.get(tab.id);
    if (!wv) { window.showToast?.('This tab is not loaded — open it first', 'warn'); return; }
    wv.reload();
  },

  rebuildAllTabs() {
    this._notifyTabsChanged();
    // Clear all tab elements
    document.getElementById('tabs-list').innerHTML = '';
    document.querySelectorAll('.tab-group-tabs').forEach(el => el.innerHTML = '');

    // Remove old pinned container
    document.querySelector('.pinned-tabs-container')?.remove();

    this.renderGroups();

    // Render pinned tabs as compact icons
    const pinned = this.tabs.filter(t => t.pinned);
    if (pinned.length > 0) {
      const pinnedContainer = document.createElement('div');
      pinnedContainer.className = 'pinned-tabs-container';
      pinned.forEach(tab => {
        const el = document.createElement('div');
        el.className = `pinned-tab${tab.id === this.activeTabId ? ' active' : ''}`;
        el.dataset.tabId = tab.id;
        el.title = tab.title + ((typeof VexTabReason !== 'undefined' && VexTabReason.tooltip(tab)) ? ' — ' + VexTabReason.tooltip(tab) : '');
        el.innerHTML = tab.favicon
          ? '<img alt="">'
          : '<div class="pinned-placeholder"></div>';
        if (tab.favicon) el.querySelector('img').src = tab.favicon;
        else el.querySelector('.pinned-placeholder').textContent = (tab.title || 'T')[0];
        el.addEventListener('click', () => this.switchTab(tab.id));
        el.addEventListener('contextmenu', (e) => { e.preventDefault(); this.showContextMenu(e, tab); });
        pinnedContainer.appendChild(el);
      });
      // First on screen, above the groups, the way displayOrder() counts
      // them: drawn between the groups and the loose tabs, "Close Tabs to the
      // Right" on a pinned tab closed the group drawn above it (found 2026-09-29).
      const tabsList = document.getElementById('tabs-list');
      const groupsContainer = document.getElementById('tab-groups-container');
      const first = groupsContainer && groupsContainer.parentElement === tabsList.parentElement ? groupsContainer : tabsList;
      tabsList.parentElement.insertBefore(pinnedContainer, first);
    }

    // Render unpinned, non-stacked tabs normally. Stacked tabs are
    // represented by the stack header (rendered next) and must not appear
    // as their own .tab-item — otherwise the user sees both the stack
    // header AND its members at once, which is visual chaos and breaks
    // the "1 strip slot per stack" contract from the planning doc §1.
    this.tabs.filter(t => !t.pinned && !t.stackId).forEach(tab => this.renderTab(tab));

    // Phase 4b — render stack headers AFTER ungrouped tabs so the visual
    // hierarchy reads top→bottom: groups (containers with members visible),
    // ungrouped tabs (loose), then stacks (collapsed containers). Logical
    // structured-first → loose-last. UI for 4c can revisit if hierarchy
    // feels wrong in practice.
    this.renderStacks();

    // Re-apply active state on unpinned. Stack headers don't get .active
    // (the active tab IS one of the stack's members, not the header itself);
    // visually showing "active" on a stack header would lie about which tab
    // the webview is actually showing. The header is a navigation target,
    // not a state indicator.
    document.querySelectorAll('.tab-item').forEach(el => {
      el.classList.toggle('active', el.dataset.tabId === this.activeTabId);
    });
    this._revealActiveInSidebar();

    // Zero-padded sequential index per .tab-item, exposed as data-tab-index for
    // any theme/feature that wants a "[01] Title" prefix. The DOM order at this
    // point is the visible top→bottom order, which is what we want.
    document.querySelectorAll('.tab-item').forEach((el, i) => {
      el.setAttribute('data-tab-index', String(i + 1).padStart(2, '0'));
    });
    // NB: the horizontal top bar is refreshed automatically — HorizontalTabs
    // ._patchTabManager() wraps rebuildAllTabs() to call its render() after
    // this returns. Do NOT call HorizontalTabs.render() here too, or every
    // rebuild paints the top bar twice.
  },

  setupNewTabButton() {
    document.getElementById('btn-new-tab').addEventListener('click', () => {
      this.createTab(START_URL, true);
    });
  },

  // Move `draggedId` so it sits where `targetId` is, adopting the target's
  // section (pinned state + group membership). The sidebar renders pinned,
  // grouped and loose tabs into different containers, so without adoption a
  // tab dropped inside a group would jump straight back out of it.
  //
  // Returns true when something moved. Shared by the vertical sidebar's
  // drag-drop below; the horizontal strip has its own copy tuned for
  // before/after placement (HorizontalTabs.reorderTab).
  moveTabNextTo(draggedId, targetId) {
    if (!draggedId || !targetId || draggedId === targetId) return false;
    const dragged = this.tabs.find(t => t.id === draggedId);
    const target = this.tabs.find(t => t.id === targetId);
    if (!dragged || !target) return false;
    // Joining a stack needs its own bookkeeping (topTabId, auto-disband), so
    // stacked tabs are never drop targets here.
    if (target.stackId) return false;
    // Dragging a member OUT of a stack goes through removeTabFromStack so the
    // top-tab fallback and auto-disband invariants hold.
    if (dragged.stackId) this.removeTabFromStack(dragged.id);
    dragged.pinned = !!target.pinned;
    this._setTabGroup(dragged.id, target.groupId || null);

    this.tabs.splice(this.tabs.indexOf(dragged), 1);
    // Recompute the target index AFTER removing the dragged tab. With a
    // pre-splice index the drop lands after the target when dragging down but
    // before it when dragging up (direction-dependent off-by-one).
    const targetIdx = this.tabs.indexOf(target);
    this.tabs.splice(targetIdx < 0 ? this.tabs.length : targetIdx, 0, dragged);
    return true;
  },

  // Drop a tab onto a group header → move it into that group (and out of any
  // stack). Returns true when something moved. This was the standing TODO at
  // the top of this file: right-click "Move to …" used to be the only way in.
  moveTabToGroup(draggedId, groupId) {
    const dragged = this.tabs.find(t => t.id === draggedId);
    if (!dragged) return false;
    if (groupId && !this.groups.some(g => g.id === groupId)) return false;
    if (dragged.groupId === (groupId || null) && !dragged.stackId) return false;
    if (dragged.stackId) this.removeTabFromStack(dragged.id);
    dragged.pinned = false;
    this._setTabGroup(dragged.id, groupId || null);
    return true;
  },

  setupDragDrop() {
    const tabsList = document.getElementById('tabs-list');
    // Group bodies live in #tab-groups-container, a SEPARATE subtree from
    // #tabs-list. Wiring only the list meant a grouped tab could never be
    // dragged at all, and nothing could be dropped into a group — the whole
    // "drag between groups" story was missing. Both containers now share one
    // set of handlers.
    const groupsContainer = document.getElementById('tab-groups-container');
    const containers = [tabsList, groupsContainer].filter(Boolean);

    const clearMarkers = () => document.querySelectorAll('.drag-over, .group-drag-over')
      .forEach(el => el.classList.remove('drag-over', 'group-drag-over'));

    for (const container of containers) {
      container.addEventListener('dragstart', (e) => {
        const tabEl = e.target.closest('.tab-item');
        // Stack headers are .tab-item too but carry no data-tab-id; they are
        // not reorderable, so refuse the drag rather than starting one that
        // carries "undefined" as its payload.
        if (!tabEl || !tabEl.dataset.tabId) return;
        tabEl.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', tabEl.dataset.tabId);
      });

      container.addEventListener('dragend', (e) => {
        const tabEl = e.target.closest('.tab-item');
        if (tabEl) tabEl.classList.remove('dragging');
        clearMarkers();
      });

      container.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        const tabEl = e.target.closest('.tab-item');
        const headerEl = e.target.closest('.tab-group-header');
        clearMarkers();
        if (tabEl && tabEl.dataset.tabId && !tabEl.classList.contains('dragging')) {
          tabEl.classList.add('drag-over');
        } else if (headerEl) {
          headerEl.classList.add('group-drag-over');
        }
      });

      container.addEventListener('drop', (e) => {
        e.preventDefault();
        const draggedId = e.dataTransfer.getData('text/plain');
        clearMarkers();
        if (!draggedId) return;

        const headerEl = e.target.closest('.tab-group-header');
        if (headerEl) {
          const groupId = headerEl.parentElement?.dataset.groupId;
          if (!this.moveTabToGroup(draggedId, groupId)) return;
        } else {
          const targetEl = e.target.closest('.tab-item');
          // A drop on empty space inside #tabs-list means "out of any group".
          if (!targetEl) {
            if (container !== tabsList) return;
            if (!this.moveTabToGroup(draggedId, null)) return;
          } else if (!this.moveTabNextTo(draggedId, targetEl.dataset.tabId)) {
            return;
          }
        }

        this.rebuildAllTabs();
        this.persistTabs();
      });
    }
  },

  // `now`: save a change of titles at once too (the window is closing).
  async persistTabs({ now = false } = {}) {
    if (now) this._persistNow = true;
    // Coalesce all mutations in a bulk restore into one final snapshot.
    if (!this._pendingPersist) {
      this._pendingPersist = Promise.resolve().then(async () => {
        this._pendingPersist = null;
        const urgent = this._persistNow; this._persistNow = false;
        // Only a real change is saved. Every loading event came here and
        // rewrote tabs.json, though the saved list (address, title, pin,
        // group…) was the same; and Spotify, Discord or Gmail change their
        // title every few seconds, so a change of titles alone waits up to
        // TITLES_SAVE_MS (found 2026-10-09).
        const snap = window.VexTabPolicy ? window.VexTabPolicy.snapshot(this.tabs) : null;
        const saved = snap ? JSON.stringify(snap) : null;
        const shape = snap ? JSON.stringify(snap.map(t => ({ ...t, title: null }))) : null;
        if (saved !== null && saved === this._savedTabs) return true;
        if (!urgent && shape !== null && shape === this._savedShape) {
          if (!this._titlesTimer) this._titlesTimer = setTimeout(() => { this._titlesTimer = null; this.persistTabs({ now: true }); }, this.TITLES_SAVE_MS);
          return true;
        }
        clearTimeout(this._titlesTimer); this._titlesTimer = null;
        const result = await VexStorage.saveTabs(this.tabs);
        if (saved !== null) { this._savedTabs = saved; this._savedShape = shape; }
        return result;
      });
      // A failed save means the session on disk is now stale — say so loudly.
      // The toast alone was easy to miss, and the console line is what turns a
      // "my tabs vanished after restart" report into a diagnosable cause.
      this._pendingPersist.catch(error => {
        console.error('[Tabs] saving the tab session failed — the stored session is now out of date:', error);
        window.showToast?.('Tabs could not be saved: ' + error.message, 'error');
      });
    }
    return this._pendingPersist;
  },

  _notifyTabsChanged() {
    if (this._changeQueued) return;
    this._changeQueued = true;
    queueMicrotask(() => {
      this._changeQueued = false;
      window.dispatchEvent(new CustomEvent('vex-tabs-changed'));
    });
  },

  getActiveTab() {
    return this.tabs.find(t => t.id === this.activeTabId);
  },

  // === Sleep/Wake ===
  // force=true bypasses "Prevent from sleeping" (used by the manual Sleep Tab
  // menu); auto-sleep paths call without force so they respect the keep-awake.
  // Persistent per-site "never sleep" list (set in Site Settings). Unlike the
  // per-tab coffee timer (keepAwakeUntil), this keeps EVERY tab on the host
  // loaded across restarts. All sleep paths (auto-sleep, memory guard, idle
  // discard) funnel through sleepTab -> _isKeptAwake, so this one gate covers them.
  _neverSleepHosts() { try { const a = JSON.parse(localStorage.getItem('vex.neverSleepHosts') || '[]'); return new Set(Array.isArray(a) ? a : []); } catch { return new Set(); } },
  _hostOfTab(tab) { try { return new URL(tab.url).hostname.replace(/^www./, ''); } catch { return ''; } },
  // A tab an extension opened behind the tab in front in the last half hour: it is being driven, so it keeps its page and its layout.
  extOpenedRecently(tab) { return !!(tab && tab.extOpenedAt && Date.now() - tab.extOpenedAt < 30 * 60 * 1000); },

  _isKeptAwake(tab) {
    if (!tab) return false;
    if (this.extOpenedRecently(tab)) return true;
    try {   // an extension holds its page through the debugger: sleeping it would close the target under the extension
      const held = WebviewManager.webviews.get(tab.id);
      if (held && window.VexExtDebugBar && window.VexExtDebugBar.holds(held.getWebContentsId())) return true;
    } catch { /* vex-allow-empty-catch: a page with no web contents yet is held by nobody */ }
    if (this.isCapturing(tab)) return true;   // recording: never slept from under it
    if (window.VexExamSafeMode && window.VexExamSafeMode.active()) return true;   // exam mode: no page is slept (js/exam-safe-mode.js)
    if (tab.keepAwakeUntil && Date.now() < tab.keepAwakeUntil) return true;
    const h = this._hostOfTab(tab);
    return !!(h && this._neverSleepHosts().has(h));
  },

  // Toggle background throttling on a LIVE tab's webContents without reloading it
  // (creation-time webpreferences can't be changed in place). Used when keep-awake
  // is turned on for an already-open tab so its background page keeps running.
  _setBackgroundThrottling(id, enabled) {
    try {
      const wv = WebviewManager.webviews.get(id);
      if (!wv || typeof wv.getWebContentsId !== 'function') return;
      const wcId = wv.getWebContentsId();
      if (wcId && window.vex && window.vex.setBackgroundThrottling) window.vex.setBackgroundThrottling(wcId, !!enabled);
    } catch {}
  },

  // Record a live tab's memory (its process, in MB) as tab.memBeforeSleep.
  // Every live tab is measured so `shared` is known (same-site tabs share one
  // process).
  async _measureBeforeSleep(tab) {
    let mine = null;
    const ids = [];
    for (const [tid, w] of WebviewManager.webviews) {
      let wc = null;
      try { wc = w.getWebContentsId(); } catch { continue; } // not attached yet
      ids.push(wc);
      if (tid === tab.id) mine = wc;
    }
    if (mine == null) return;
    const r = await window.vex.tabMemory(ids);
    const e = r.byId[mine];
    if (e) tab.memBeforeSleep = { mb: Math.round(e.memKB / 1024), shared: !!e.shared };
  },

  // A tab shown in a split-screen pane is on screen like the active tab, but
  // only the active tab was spared: "Sleep idle", auto-sleep and idle discard
  // blanked the other visible panes (found 2026-09-29).
  _inSplitPane(id) {
    return typeof SplitScreen !== 'undefined' && !!SplitScreen.active && Array.isArray(SplitScreen.panes) && SplitScreen.panes.includes(id);
  },

  // "Sleep Tab" (Ctrl+Shift+Z, Ctrl+K) means the tab in front, which sleepTab
  // never touches, so it did nothing at all (found 2026-09-29). Move to the
  // tab beside it on screen, then put it to sleep.
  // Whether a field on the page holds text the person typed (differs from what
  // the page loaded with). A page that cannot be read counts as none.
  async _hasTypedText(tabId) {
    const wv = typeof WebviewManager !== 'undefined' && WebviewManager.webviews && WebviewManager.webviews.get(tabId);
    if (!wv || typeof wv.executeJavaScript !== 'function') return false;
    try {
      return !!(await window.vexGuestEval(wv, `[...document.querySelectorAll('textarea, input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button])')].some(e => e.value !== e.defaultValue) || !!(document.activeElement && document.activeElement.isContentEditable && document.activeElement.textContent.trim())`));
    } catch (err) {
      console.warn('[Tabs] could not check the page for typed text:', err.message);
      return false;
    }
  },

  async sleepActiveTab() {
    const tab = this.getActiveTab();
    if (!tab) return false;
    if (this._isKeptAwake(tab)) { window.showToast?.('This tab is kept awake — turn that off first'); return false; }
    // sleepTab spares split panes, so this switched you to the other pane and
    // then said it could not sleep (found 2026-09-29).
    if (this._inSplitPane(tab.id)) { window.showToast?.('This tab is on screen in split view — close the split first'); return false; }
    const order = this.displayOrder();
    const at = order.findIndex(t => t.id === tab.id);
    const next = order[at + 1] || order[at - 1];
    if (!next) { window.showToast?.('Open another tab first — the one in front cannot sleep'); return false; }
    // Sleeping throws the page away, and with it anything typed into it; a
    // stray Ctrl+Shift+Z lost a half-written form (found 2026-09-29).
    if (await this._hasTypedText(tab.id) && !await vexConfirm({ title: 'Sleep this tab?', message: 'This page has text you typed that is not sent yet. Sleeping the tab loses it.', okLabel: 'Sleep anyway', danger: true })) return false;
    this.switchTab(next.id);
    await this.sleepTab(tab.id);
    const slept = !!this.tabs.find(t => t.id === tab.id && t.sleeping);
    window.showToast?.(slept ? 'Tab sleeping' : 'That tab could not sleep', slept ? 'info' : 'warn');
    return slept;
  },

  async sleepTab(id, force) {
    const tab = this.tabs.find(t => t.id === id);
    if (!tab || tab.sleeping || tab.id === this.activeTabId) return;
    if (!force && (this._isKeptAwake(tab) || this._inSplitPane(id))) return;

    tab.originalUrl = tab.url;

    // Capture scroll position before tearing down the webview, so wake can
    // restore where the user left off. Best-effort — if executeJavaScript
    // throws (page already gone, cross-origin top frame, etc.) fall back to 0.
    const wv = WebviewManager.webviews.get(id);
    if (wv) {
      // Measure what the tab uses before its process goes, so the Memory panel
      // can show what sleeping saved. Runs alongside the scroll read, under the
      // same time limit; a failed measurement never stops the sleep.
      const measured = Promise.race([
        this._measureBeforeSleep(tab).catch(err => console.error('[tabs] memory before sleep:', err)),
        new Promise((r) => setTimeout(r, 600)),
      ]);
      try {
        // Race the scroll read against a short timeout — a busy/hung guest can
        // leave executeJavaScript pending forever, which used to hang the whole
        // sleep (the "Sleep now" button appearing to do nothing).
        const pos = await Promise.race([
          wv.executeJavaScript('({x: window.scrollX, y: window.scrollY})'),
          new Promise((r) => setTimeout(() => r(null), 600)),
        ]);
        if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
          tab.scrollPosition = { x: pos.x, y: pos.y };
        }
      } catch { /* ignore */ }
      await measured;
      try { wv.remove(); } catch {}
      WebviewManager.webviews.delete(id);
    }

    tab.sleeping = true;

    // Update UI for the vertical sidebar (.tab-item) AND the horizontal tab
    // bar (.top-tab). Default layout is horizontal, so without the second
    // path Sleep Tab from the right-click menu produced no visible change.
    const el = document.querySelector(`.tab-item[data-tab-id="${id}"]`);
    if (el) el.classList.add('sleeping');
    if (typeof HorizontalTabs !== 'undefined') HorizontalTabs.render?.();

    this.persistTabs();
  },

  // draw: false: the caller draws the strip and saves the tabs itself, once (wakeAllTabs).
  wakeTab(id, { draw = true } = {}) {
    const tab = this.tabs.find(t => t.id === id);
    if (!tab || !tab.sleeping) return;

    tab.sleeping = false;
    const url = tab.originalUrl || tab.url;
    tab.url = url;

    // Recreate webview
    WebviewManager.createWebview(tab);
    this._applyMuted(tab);

    // Restore scroll position once the page has loaded. One-shot listener;
    // best-effort (cross-origin pages may ignore it, that's fine).
    const wv = WebviewManager.webviews.get(id);
    // The last picture of the page stands in until it has loaded (js/tab-thumbs.js).
    if (wv && typeof VexTabThumbs !== 'undefined') VexTabThumbs.showWhileWaking(tab, wv);
    if (wv && tab.scrollPosition) {
      // The saved (or synced) position becomes code: only finite numbers go into it, never the saved text itself.
      const num = (v) => { const n = Number(v); return Number.isFinite(n) ? Math.max(-1e7, Math.min(1e7, Math.round(n))) : 0; };
      const sx = num(tab.scrollPosition.x), sy = num(tab.scrollPosition.y);
      const restoreScroll = () => {
        try {
          wv.executeJavaScript(`window.scrollTo(${sx}, ${sy})`).catch(() => {});
        } catch { /* ignore */ }
      };
      wv.addEventListener('did-finish-load', restoreScroll, { once: true });
    }

    const el = document.querySelector(`.tab-item[data-tab-id="${id}"]`);
    if (el) el.classList.remove('sleeping');
    if (!draw) return;
    if (typeof HorizontalTabs !== 'undefined') HorizontalTabs.render?.();

    this.persistTabs();
  },

  _refreshKeepAwakeIndicator(tab) {
    try {
      const sel = '[data-tab-id="' + ((window.CSS && CSS.escape) ? CSS.escape(tab.id) : tab.id) + '"]';
      document.querySelectorAll(sel).forEach(el => el.classList.toggle('kept-awake', this._isKeptAwake(tab)));
    } catch {}
  },

  _injectKeepAwakeStyles() {
    if (document.getElementById('keepawake-styles')) return;
    const st = document.createElement('style');
    st.id = 'keepawake-styles';
    st.textContent = `
      .keepawake-ov{position:fixed;inset:0;z-index:2147483400;display:flex;align-items:center;justify-content:center;background:rgba(8,10,14,0.72);backdrop-filter:blur(4px);font-family:inherit;}
      .ka-card{width:330px;max-width:90vw;background:var(--surface,#1b1b24);border:1px solid var(--border,rgba(255,255,255,0.12));border-radius:16px;padding:18px;box-shadow:0 24px 70px rgba(0,0,0,0.6);color:var(--text,#e9e9ee);}
      .ka-title{font-size:14px;font-weight:700;margin-bottom:4px;display:flex;align-items:center;gap:6px;}
      .ka-title-icon{flex-shrink:0;}
      .ka-sub{font-size:12px;color:var(--text-muted,#9a9aa5);margin-bottom:12px;}
      .ka-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
      .ka-btn{border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0e0e16);color:var(--text,#e9e9ee);border-radius:9px;padding:9px;font-size:12.5px;cursor:pointer;font-family:inherit;}
      .ka-btn:hover{background:var(--primary,#6366f1);border-color:transparent;color:var(--on-primary,#fff);}
      .ka-wide{width:100%;margin-top:8px;}
      .ka-note{margin:6px 0 0;font-size:11.5px;line-height:1.45;}
      .ka-stop{width:100%;margin-top:8px;color:#ff6b81;border-color:rgba(224,85,106,0.4);}
      .ka-cancel{width:100%;margin-top:8px;background:transparent;border:1px solid var(--border,rgba(255,255,255,0.14));color:var(--text-muted,#9a9aa5);border-radius:9px;padding:8px;font-size:12.5px;cursor:pointer;font-family:inherit;}
    `;
    document.head.appendChild(st);
  },

  _showKeepAwakeChooser(tab) {
    if (!tab) return;
    document.querySelectorAll('.keepawake-ov').forEach(e => e.remove());
    this._injectKeepAwakeStyles();
    const HOUR = 3600 * 1000;
    const setKeep = (until, msg) => {
      tab.keepAwakeUntil = until;
      // Bring the tab to life right away so it's ready to use (and readable in the
      // background) — waking a sleeping one, or materializing a lazy stub that has
      // never had a webview. Also lift throttling on an already-live tab so a
      // background page (e.g. Gmail) keeps updating while kept awake.
      if (until) {
        try {
          if (tab.sleeping) this.wakeTab(tab.id);
          else if (tab._lazy) this._materializeTab(tab);
          else this._setBackgroundThrottling(tab.id, false);
        } catch {}
      }
      this._refreshKeepAwakeIndicator(tab);
      this.persistTabs();
      if (msg) { try { window.showToast?.(msg); } catch {} }
    };
    const ov = document.createElement('div');
    ov.className = 'keepawake-ov';
    const active = this._isKeptAwake(tab);
    ov.innerHTML = `<div class="ka-card">
        <div class="ka-title"><svg class="ka-title-icon" width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 5.5h8v4.2A3.3 3.3 0 0 1 7.7 13H6.3A3.3 3.3 0 0 1 3 9.7z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M11 6.8h1.3a1.9 1.9 0 0 1 0 3.8H11" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>Prevent "${this._escapeHtml((tab.title || 'tab').slice(0, 38))}" from sleeping</div>
        <div class="ka-sub">Keep this tab awake for:</div>
        <div class="ka-sub ka-note" style="margin-bottom:10px">A tab on a call, using the microphone or camera, or playing a sound it is not muted for, is never slept anyway — so you do not need this to stay on a call. Use it for a page you want to find exactly as you left it.</div>
        <div class="ka-grid">
          <button class="ka-btn" data-ms="${1 * HOUR}">1 hour</button>
          <button class="ka-btn" data-ms="${5 * HOUR}">5 hours</button>
          <button class="ka-btn" data-ms="${12 * HOUR}">12 hours</button>
          <button class="ka-btn" data-ms="${24 * HOUR}">24 hours</button>
          <button class="ka-btn" data-ms="custom">Custom…</button>
          <button class="ka-btn" data-ms="never">Never (until reverted)</button>
        </div>
        ${active ? '<button class="ka-stop ka-btn">Allow sleeping again</button>' : ''}
        <button class="ka-cancel">Cancel</button>
      </div>`;
    // Escape closes it like Cancel; it did nothing (found 2026-09-29).
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
    const close = () => { ov.remove(); document.removeEventListener('keydown', onKey, true); };
    document.addEventListener('keydown', onKey, true);
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    ov.querySelector('.ka-cancel').addEventListener('click', close);
    ov.querySelector('.ka-stop')?.addEventListener('click', () => { setKeep(0, 'Tab can sleep again'); close(); });
    ov.querySelectorAll('.ka-btn[data-ms]').forEach(b => b.addEventListener('click', async () => {
      const v = b.dataset.ms;
      if (v === 'never') { setKeep(Number.MAX_SAFE_INTEGER, 'Tab kept awake until you revert it'); close(); return; }
      if (v === 'custom') {
        close();
        // Native prompt() is disabled in Electron's renderer (returns null, no
        // error), so the old fallback made "Custom…" a dead button. Report the
        // missing dialog rather than swallowing it.
        if (typeof vexPromptModal !== 'function') { window.showToast?.('The input dialog is unavailable', 'error'); return; }
        const h = parseFloat(await vexPromptModal('Keep awake for how many hours?', '3'));
        if (h > 0) setKeep(Date.now() + h * HOUR, `Tab kept awake for ${h} hour${VexPlural.s(h)}`);
        else if (!Number.isNaN(h)) window.showToast?.('Enter a number of hours greater than 0', 'warn');
        return;
      }
      setKeep(Date.now() + parseInt(v, 10), `Tab kept awake for ${b.textContent}`);
      close();
    }));
    document.body.appendChild(ov);
  },

  // Resolves once every sleep has finished, so callers can redraw afterwards
  // (sleepTab first reads the scroll position and the tab's memory).
  sleepAllInactive() {
    const jobs = [];
    this.tabs.forEach(t => {
      // Skip the active tab, already-sleeping/lazy tabs, and tabs playing audio.
      if (t.id !== this.activeTabId && !this._inSplitPane(t.id) && !t.sleeping && !t._lazy && !(t.audible && !t.muted)) {
        jobs.push(this.sleepTab(t.id));
      }
    });
    return Promise.all(jobs);
  },

  // One at a time with a frame between: every page made at once held the window, its X and minimize included.
  // A timer, not an animation frame, which does not come while Vex is minimized.
  async wakeAllTabs() {
    const asleep = this.tabs.filter(t => t.sleeping).map(t => t.id);
    if (!asleep.length) return;
    try {
      for (const id of asleep) {
        this.wakeTab(id, { draw: false });
        await new Promise(r => setTimeout(r, 16));
      }
    } finally {
      if (typeof HorizontalTabs !== 'undefined') HorizontalTabs.render?.();
      this.persistTabs();
    }
  },

  // === Auto-Sleep ===
  startAutoSleep(thresholdMinutes, excludePinned) {
    this.stopAutoSleep();
    this._autoSleepInterval = setInterval(() => {
      // On battery the wait is shorter (js/battery-mode.js) — the same timer,
      // the same filters below and the same consent gate, not another path.
      const minutes = (typeof BatteryMode !== 'undefined' && typeof BatteryMode.sleepMinutes === 'function')
        ? BatteryMode.sleepMinutes(thresholdMinutes || 30) : (thresholdMinutes || 30);
      const threshold = minutes * 60 * 1000;
      const now = Date.now();
      const due = [];
      this.tabs.forEach(t => {
        if (t.id === this.activeTabId || this._inSplitPane(t.id)) return;
        if (t.sleeping || t._lazy) return;
        if (excludePinned && t.pinned) return;
        // Never auto-sleep a tab that's actively playing audio — that would
        // silence the user's music/video mid-playback. Muted tabs are fair game.
        if (t.audible && !t.muted) return;
        if (!t.lastViewedAt) t.lastViewedAt = now;
        if (now - t.lastViewedAt >= threshold) due.push(t);
      });
      if (!due.length) return;
      const sleep = () => {
        const asked = due.map(t => ({ id: t.id, url: t.url || '', title: String(t.title || '') }));
        Promise.all(due.map(t => this.sleepTab(t.id))).then(() => {
          // What Vex did by itself goes in the "Why did that happen?" list (js/vex-ledger.js).
          const slept = asked.filter(a => { const t = this.tabs.find(x => x.id === a.id); return t && t.sleeping; });
          if (!slept.length || typeof VexLedger === 'undefined') return;
          VexLedger.note({
            feature: 'tab-auto-sleep',
            what: slept.length === 1 ? 'Slept “' + (slept[0].title || 'a tab').slice(0, 50) + '”' : 'Slept ' + slept.length + ' idle tabs',
            why: (slept.length === 1 ? 'It had' : 'They had') + ' been idle for ' + minutes + ' minutes, and you let idle tabs sleep.',
            undo: { kind: 'wake-tabs', tabs: slept.slice(0, 20).map(s => ({ id: s.id, url: s.url.slice(0, 500) })) },
          });
        }).catch(err => {
          console.error('[tabs] auto-sleep failed:', err);
          if (typeof VexProblems !== 'undefined') VexProblems.note('Tabs', 'Idle tabs could not be put to sleep', err);
        });
      };
      // A tab that sleeps behind your back has reloaded by the time you come
      // back to it, losing the place you were in — which is why this asks
      // (js/sleep-consent.js). This is the ONE idle timer for tabs: the hidden
      // 30-minute hibernation that blanked tabs without asking is gone.
      if (typeof SleepConsent === 'undefined') return;   // cannot ask, so do not act
      SleepConsent.gate({
        id: 'tabs',
        title: due.length === 1
          ? '“' + String(due[0].title || 'One tab').slice(0, 40) + '” has been idle for a while. Let it sleep?'
          : due.length + ' tabs have been idle for a while. Let them sleep?',
        detail: 'Asleep they use no memory and reload where they were when you come back to them.',
        run: sleep,
      });
    }, 30000);
  },

  stopAutoSleep() {
    if (this._autoSleepInterval) {
      clearInterval(this._autoSleepInterval);
      this._autoSleepInterval = null;
    }
  },

  // === Memory-pressure guard (adaptive) ===
  // Only when total browser memory crosses the ceiling, sleep the least-
  // recently-viewed background tabs (never the active or pinned ones) until
  // back under. Light sessions are never touched; heavy ones stay capped —
  // this is what keeps Vex near its floor without disrupting normal use.
  startMemoryGuard(ceilingMB) {
    this.stopMemoryGuard();
    this._memCeiling = ceilingMB || 0;
    if (!this._memCeiling) return;
    this._memGuard = setInterval(() => this._memorySweep(), 45000);
    setTimeout(() => this._memorySweep(), 20000);
  },
  stopMemoryGuard() { if (this._memGuard) { clearInterval(this._memGuard); this._memGuard = null; } },

  // === Idle discard (Memory Saver) ===
  // When the Vex window is minimized/hidden for a few minutes, sleep every
  // eligible background tab instead of waiting out the auto-sleep timer — you get
  // the memory back while you're not looking, and tabs restore on return. Uses
  // the page Visibility API (minimizing sets document.hidden). Respects the same
  // exclusions as auto-sleep (active/pinned/audible/kept-awake).
  IDLE_DISCARD_MS: 3 * 60 * 1000,
  startIdleDiscard(enabled) {
    this._stopIdleDiscard();
    if (!enabled) return;
    this._idleDiscardHandler = () => {
      clearTimeout(this._idleDiscardTimer);
      if (document.hidden) {
        this._idleDiscardTimer = setTimeout(() => this._discardIdleTabs(), this.IDLE_DISCARD_MS);
      }
    };
    document.addEventListener('visibilitychange', this._idleDiscardHandler);
  },
  _stopIdleDiscard() {
    if (this._idleDiscardHandler) document.removeEventListener('visibilitychange', this._idleDiscardHandler);
    clearTimeout(this._idleDiscardTimer);
    this._idleDiscardHandler = null;
  },
  _discardIdleTabs() {
    if (!document.hidden) return; // window came back before the timer fired
    // Vex being behind another app is not permission to close what is in it.
    // This fired three minutes after the window lost focus, which is what
    // "apps like discord and claude keep closing when I switch" was
    // (js/sleep-consent.js).
    // Nobody is there to ask, so only "just do it" lets it act.
    if (typeof SleepConsent === 'undefined') return;
    SleepConsent.gate({
      id: 'discard',
      title: 'Sleep background tabs while Vex is behind another app',
      canAsk: false,
      run: () => {
        this.tabs.forEach(t => {
          if (t.id === this.activeTabId || this._inSplitPane(t.id) || t.sleeping || t._lazy || t.pinned) return;
          if (t.audible && !t.muted) return;
          // sleepTab is a no-op for kept-awake tabs, so never-sleep is respected.
          this.sleepTab(t.id);
        });
      },
    });
  },
  // The guard used to compare ALL of Vex with the ceiling and sleep idle tabs
  // whenever it was over. But most of a heavy session is not in tabs — the
  // Discord panel alone is ~1 GB, then the GPU process, extensions, the window
  // itself — so with the default 1.2 GB ceiling it was over for good: every
  // tab was slept within 45 s of being left, with a "High memory" toast each
  // time, and none of it could bring the total down. Now:
  //   * a tab left under five minutes ago is not idle yet;
  //   * what the idle tabs really hold is measured, and if that is too little
  //     to matter nothing is slept (the memory is somewhere tabs cannot fix);
  //   * only as many tabs as it takes to get under the ceiling are slept;
  //   * the toast comes at most once in 30 minutes, with what was freed.
  GUARD_GRACE_MS: 5 * 60000,
  GUARD_MIN_RECLAIM_MB: 150,
  GUARD_TOAST_EVERY_MS: 30 * 60000,
  _guardToastAt: 0,
  _guardUnsaid: null,

  async _memorySweep() {
    if (!this._memCeiling || !(window.vex && typeof window.vex.tabMemory === 'function')) return;
    // Over the ceiling is a reason to say something, not a licence to close
    // the user's pages (js/sleep-consent.js): under "never" it measures and
    // says so, under "ask" it asks, and only "just do it" sleeps by itself.
    if (typeof SleepConsent === 'undefined') return;
    const consent = SleepConsent.modeFor('guard');
    const now = Date.now();
    const idle = (t) => t.id !== this.activeTabId && !t.sleeping && !t._lazy && !(t.audible && !t.muted) && !this.isCapturing(t)
      && now - (t.lastViewedAt || 0) >= this.GUARD_GRACE_MS;
    const byOldest = (a, b) => (a.lastViewedAt || 0) - (b.lastViewedAt || 0);
    // Unpinned idle tabs first. Pinned tabs were never touched, so two pinned
    // claude.ai tabs could hold 550 MB (and the capture and audio services
    // with them) while the guard slept nothing; past the ceiling, a pinned tab
    // not looked at for half an hour goes too — the pin keeps its place in the
    // strip, and it wakes on a click like any other.
    const cands = [
      ...this.tabs.filter(t => idle(t) && !t.pinned).sort(byOldest),
      ...this.tabs.filter(t => idle(t) && t.pinned && now - (t.lastViewedAt || 0) >= 30 * 60000).sort(byOldest),
    ];
    const wcOf = new Map();
    for (const t of cands) {
      const wv = WebviewManager.webviews.get(t.id);
      if (!wv || typeof wv.getWebContentsId !== 'function') continue;
      try { wcOf.set(t, wv.getWebContentsId()); } catch { /* not attached yet */ }
    }
    const mem = await window.vex.tabMemory([...wcOf.values()]);
    const totalMB = ((mem && mem.totalKB) || 0) / 1024;
    if (totalMB <= this._memCeiling) return;
    if (consent === 'never') {
      this._guardNote(now, `Over the ${this._memCeiling} MB ceiling (${Math.round(totalMB)} MB) — nothing slept: Vex is set never to sleep anything by itself (Settings › Performance).`);
      return;
    }

    // What each candidate would give back. Tabs sharing one renderer process
    // free it only together, so that process is counted once.
    const seenPid = new Set();
    const gain = new Map();
    for (const [t, wc] of wcOf) {
      const row = mem.byId && mem.byId[wc];
      if (!row) continue;
      gain.set(t, seenPid.has(row.pid) ? 0 : row.memKB / 1024);
      seenPid.add(row.pid);
    }
    const reclaimable = [...gain.values()].reduce((a, b) => a + b, 0);
    if (reclaimable < this.GUARD_MIN_RECLAIM_MB) {
      this._guardNote(now, `Over the ${this._memCeiling} MB ceiling (${Math.round(totalMB)} MB), but idle tabs hold only ${Math.round(reclaimable)} MB — nothing slept. See Processes for where it is.`);
      return;
    }

    const need = totalMB - this._memCeiling;
    const pick = [];
    let planned = 0;
    for (const t of cands) {
      if (pick.length >= 5 || planned >= need) break;   // small batches; re-evaluate next tick
      if (!gain.has(t)) continue;
      pick.push(t); planned += gain.get(t);
    }
    if (!pick.length) return;
    if (consent !== 'auto') {
      // A question, answered later or never; an unanswered one is a no.
      SleepConsent.gate({
        id: 'guard',
        title: `Vex is using ${Math.round(totalMB)} MB, over your ${this._memCeiling} MB ceiling. Sleep ${pick.length} idle tab${VexPlural.s(pick.length)} to free about ${Math.round(planned)} MB?`,
        detail: 'Asleep they use no memory and reload where they were when you come back to them.',
        run: () => { this._guardSleep(pick, gain, Date.now()).catch(err => console.error('[tabs] memory guard:', err)); },
      });
      return;
    }
    await this._guardSleep(pick, gain, now);
  },

  // The tabs holding the most memory, other than `exceptId` (a page that just ran out of it), that could be put
  // to sleep: not the tab in front, not one playing sound or recording, not asleep already. Tabs that share a
  // process count once. -> [{ tab, mb }], heaviest first, at most `n`, each worth at least GUARD_MIN_TAB_MB.
  GUARD_MIN_TAB_MB: 50,
  async heaviestSleepable(n, exceptId) {
    if (!(window.vex && typeof window.vex.tabMemory === 'function')) return [];
    const cands = this.tabs.filter(t => t.id !== exceptId && t.id !== this.activeTabId && !t.sleeping && !t._lazy
      && !(t.audible && !t.muted) && !this.isCapturing(t));
    const wcOf = new Map();
    for (const t of cands) {
      const wv = WebviewManager.webviews.get(t.id);
      if (!wv || typeof wv.getWebContentsId !== 'function') continue;
      try { wcOf.set(t, wv.getWebContentsId()); } catch { /* not attached yet */ }
    }
    if (!wcOf.size) return [];
    const mem = await window.vex.tabMemory([...wcOf.values()]);
    const rows = [];
    for (const [t, wc] of wcOf) {
      const row = mem && mem.byId && mem.byId[wc];
      if (row) rows.push({ tab: t, mb: row.memKB / 1024, pid: row.pid });
    }
    rows.sort((a, b) => b.mb - a.mb);
    const seen = new Set();
    const out = [];
    for (const r of rows) {
      if (out.length >= n) break;
      if (seen.has(r.pid) || r.mb < this.GUARD_MIN_TAB_MB) continue;
      seen.add(r.pid);
      out.push({ tab: r.tab, mb: r.mb });
    }
    return out;
  },

  async _guardSleep(pick, gain, now) {
    let slept = 0, pinnedSlept = 0, freed = 0;
    for (const t of pick) {
      if (t.sleeping || t.id === this.activeTabId) continue;
      await this.sleepTab(t.id);
      slept++; freed += gain.get(t) || 0;
      if (t.pinned) pinnedSlept++;
    }
    if (!slept) return;
    const words = (n, p, mb) => `High memory — slept ${n} idle tab${VexPlural.s(n)}${p ? ` (${p} pinned, idle over 30 min)` : ''}, about ${Math.round(mb)} MB`;
    document.dispatchEvent(new CustomEvent('vex:memory-event', { detail: { note: words(slept, pinnedSlept, freed) } }));   // Memory panel trend
    // The toast: once in a while, with everything slept since the last one.
    const u = this._guardUnsaid || { slept: 0, pinned: 0, mb: 0 };
    u.slept += slept; u.pinned += pinnedSlept; u.mb += freed;
    if (now - this._guardToastAt >= this.GUARD_TOAST_EVERY_MS) {
      window.showToast?.(words(u.slept, u.pinned, u.mb));
      this._guardToastAt = now;
      this._guardUnsaid = null;
    } else this._guardUnsaid = u;
  },

  // A line for the Memory panel's trend, not a toast, and not every 45 s.
  _guardNote(now, note) {
    if (now - (this._guardNoteAt || 0) < this.GUARD_TOAST_EVERY_MS) return;
    this._guardNoteAt = now;
    document.dispatchEvent(new CustomEvent('vex:memory-event', { detail: { note } }));
  },

  // Which speakers this tab plays through. Shift-click the sound icon, or the
  // tab's right-click menu.
  async chooseAudioOutput(tab, anchor) {
    if (typeof AudioOutput === 'undefined') return;
    const items = await AudioOutput.menuFor(tab.url);
    document.querySelector('.audio-out-menu')?.remove();
    const menu = document.createElement('div');
    menu.className = 'audio-out-menu';
    menu.innerHTML = '<div class="aom-head">Play this site through</div>';
    for (const d of items) {
      const b = document.createElement('button');
      b.className = 'aom-item' + (d.chosen ? ' on' : '');
      b.textContent = d.label;
      b.addEventListener('click', () => {
        try {
          AudioOutput.setForUrl(tab.url, d.id);
          AudioOutput.applyAll();
          window.showToast?.(d.id ? 'This site now plays through ' + d.label : 'This site is back on the system default');
        } catch (err) { window.showToast?.((err && err.message) || 'Could not set it', 'error'); }
        menu.remove();
      });
      menu.appendChild(b);
    }
    if (!AudioOutput.usable(items)) {
      // Chromium will not name the outputs until something has had microphone
      // permission. Vex asks only if the user chooses to, and says why.
      const hint = document.createElement('div');
      hint.className = 'aom-hint';
      hint.textContent = 'Windows will not name your other outputs until Vex has had microphone permission once. Nothing is recorded — the microphone is opened and closed in the same moment.';
      menu.appendChild(hint);
      const unlock = document.createElement('button');
      unlock.className = 'aom-item aom-unlock';
      unlock.textContent = 'Show my devices';
      unlock.addEventListener('click', async () => {
        unlock.textContent = 'Asking…';
        try { await AudioOutput.unlockDevices(); menu.remove(); this.chooseAudioOutput(tab, anchor); }
        catch (err) { unlock.textContent = 'Windows said no: ' + ((err && err.message) || ''); }
      });
      menu.appendChild(unlock);
    }
    document.body.appendChild(menu);
    const box = (anchor || document.body).getBoundingClientRect();
    menu.style.left = Math.min(box.left, window.innerWidth - menu.offsetWidth - 8) + 'px';
    menu.style.top = Math.min(box.bottom + 4, window.innerHeight - menu.offsetHeight - 8) + 'px';
    setTimeout(() => document.addEventListener('click', function away(ev) {
      if (!menu.contains(ev.target)) { menu.remove(); document.removeEventListener('click', away); }
    }), 0);
  },

  // Rename a tab group — the group menu's Rename, and the AI agent's
  // rename_tab_group tool. Returns the group; says what is wrong otherwise.
  renameGroup(groupId, name) {
    const group = this.groups.find(g => g.id === groupId);
    if (!group) throw new Error('No tab group with id "' + groupId + '" — list_tab_groups gives the ids');
    const clean = String(name == null ? '' : name).trim();
    if (!clean) throw new Error('A group needs a name');
    group.name = clean.slice(0, 60);
    VexStorage.saveGroups(this.groups);
    this.rebuildAllTabs();
    return group;
  },

  // === Heavy-tab notice ===
  // A tab past the ceiling (vex.tabMemoryWarnMB, 800) gets a one-line notice
  // with Reload when it is in front — the same as the Discord panel's. Never
  // automatic, never while it is recording or playing, and Later is half an
  // hour of quiet for that tab.
  // The shared memory-notice ceiling (vex.memoryNoticeMB: unset → own
  // default, 0 → off) wins; vex.tabMemoryWarnMB is the older per-tab key.
  heavyTabCeilingMB() {
    const shared = localStorage.getItem('vex.memoryNoticeMB');
    if (shared !== null && shared !== '') {
      const n = Number(shared);
      if (Number.isFinite(n) && n >= 0) return n;
    }
    const v = Number(localStorage.getItem('vex.tabMemoryWarnMB'));
    return Number.isFinite(v) && v > 0 ? v : 800;
  },

  async checkHeavyTabs() {
    if (!window.vex || typeof window.vex.tabMemory !== 'function') return [];
    const ids = [], byWc = new Map();
    for (const t of this.tabs) {
      if (t.sleeping || t._lazy) continue;
      const wv = WebviewManager.webviews.get(t.id);
      if (!wv || typeof wv.getWebContentsId !== 'function') continue;
      let wc; try { wc = wv.getWebContentsId(); } catch { continue; }
      ids.push(wc); byWc.set(wc, t);
    }
    if (!ids.length) { this._renderHeavyBanner(); return []; }
    const ceiling = this.heavyTabCeilingMB();
    if (!ceiling) {   // notices off
      for (const t of byWc.values()) t._heavyMB = 0;
      this._renderHeavyBanner();
      return [];
    }
    const mem = await window.vex.tabMemory(ids);
    const heavy = [];
    for (const [wc, t] of byWc) {
      const row = mem && mem.byId && mem.byId[wc];
      const mb = row ? Math.round(row.memKB / 1024) : 0;
      t._heavyMB = mb >= ceiling ? mb : 0;
      if (t._heavyMB) heavy.push(t);
    }
    this._renderHeavyBanner();
    return heavy;
  },

  _renderHeavyBanner() {
    const host = document.getElementById('webviews-container');
    if (!host) return;
    const tab = this.tabs.find(t => t.id === this.activeTabId);
    let b = host.querySelector('.tab-mem-banner');
    const quiet = tab && tab._heavySnoozedAt && Date.now() - tab._heavySnoozedAt < 30 * 60000;
    const busy = tab && ((tab.audible && !tab.muted) || this.isCapturing(tab));
    if (!tab || !tab._heavyMB || quiet || busy) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('div');
      b.className = 'tab-mem-banner';
      b.innerHTML = '<span></span><button class="tmb-reload">Reload tab</button><button class="tmb-later" title="Quiet for half an hour">Later</button><button class="tmb-never" title="Turn memory notices off (Settings › Performance turns them back on)">Don\'t show again</button>';
      b.querySelector('.tmb-never').addEventListener('click', () => {
        try { localStorage.setItem('vex.memoryNoticeMB', '0'); } catch {}
        for (const t of this.tabs) t._heavyMB = 0;
        b.remove();
        window.showToast?.('Memory notices are off — Settings › Performance turns them back on');
      });
      b.querySelector('.tmb-reload').addEventListener('click', () => {
        const wv = WebviewManager.webviews.get(this.activeTabId);
        try { if (wv) wv.reload(); } catch {}
        const t = this.tabs.find(x => x.id === this.activeTabId);
        if (t) t._heavyMB = 0;
        document.dispatchEvent(new CustomEvent('vex:memory-event', { detail: { note: 'Reloaded a heavy tab' } }));
        b.remove();
      });
      b.querySelector('.tmb-later').addEventListener('click', () => {
        const t = this.tabs.find(x => x.id === this.activeTabId);
        if (t) t._heavySnoozedAt = Date.now();
        b.remove();
      });
      host.appendChild(b);
    }
    const mb = tab._heavyMB;
    b.querySelector('span').textContent = `This tab is using ${mb >= 1024 ? (mb / 1024).toFixed(1) + ' GB' : mb + ' MB'}. Reloading frees it.`;
  },

  startHeavyTabWatch() {
    if (this._heavyTimer) clearInterval(this._heavyTimer);
    this._heavyTimer = setInterval(() => {
      this.checkHeavyTabs().catch(err => console.error('[Tabs] heavy-tab check failed:', err.message));
    }, 60000);
  },

  // === Recently Closed ===
  reopenLastClosed() {
    const inPrivate = !!window.VexTabPolicy?.isPrivateWindow;
    const list = inPrivate ? this._closedInPrivate : getRecentlyClosed();
    if (list.length === 0) {
      window.showToast?.('No recently closed tabs');
      return;
    }
    const last = list.shift();
    if (!inPrivate) saveRecentlyClosed(list);
    // A private window's own tabs are in its own (unsaved) session, which is
    // still open while the window is.
    if (!inPrivate && window.VexTabPolicy && !window.VexTabPolicy.canRestore(last)) return;
    // Back in its group: the one still open, or the group made again as it
    // was when its last tab closed. Open, so the tab is seen.
    let groupId = null;
    if (last.groupId) {
      let group = this.groups.find(g => g.id === last.groupId);
      if (!group && last.group && last.group.id === last.groupId) {
        group = { ...last.group };
        this.groups.push(group);
      }
      if (group) {
        groupId = group.id;
        group.collapsed = false;
        VexStorage.saveGroups(this.groups);
      }
    }
    const { index, group, ...saved } = last;
    this.createTab(last.url, true, groupId, { ...saved, allowDuplicate: true, atIndex: Number.isInteger(index) ? index : null });
    // A group made again, or opened, is drawn with the tab in it.
    if (groupId) this.rebuildAllTabs();
    // A snoozed tab is also a closed one; back now, it must not come back a
    // second time when the snooze is due (found 2026-09-29).
    if (typeof TabSnooze !== 'undefined') TabSnooze.forgetUrl(last.url);
  },

  // === Mute/Unmute ===
  toggleMuteTab(id) {
    const tabId = id || this.activeTabId;
    const tab = this.tabs.find(t => t.id === tabId);
    if (!tab) return;
    const wv = WebviewManager.webviews.get(tabId);
    // A page still being made (a tab just woken or opened) has no page
    // attached yet, and isAudioMuted() threw "The WebView must be attached to
    // the DOM…" out of the speaker button (found 2026-10-10).
    if (wv && wv._attached) {
      const muted = wv.isAudioMuted();
      wv.setAudioMuted(!muted);
      tab.muted = !muted;
    } else {
      // Asleep or not loaded yet: there is no page to mute, and this used to
      // do nothing. Record it; _applyMuted sets it when the page is made
      // (found 2026-09-29), or at its dom-ready when it is being made now.
      tab.muted = !tab.muted;
      if (wv) this._applyMuted(tab);
    }
    this.renderTabUpdate(tab);
    window.showToast?.(tab.muted ? 'Tab muted' : 'Tab unmuted');
  },

  // A tab's page is made again when it wakes or first loads; a mute chosen
  // while it had none has to be put on the new page.
  _applyMuted(tab) {
    if (!tab || !tab.muted) return;
    const wv = WebviewManager.webviews.get(tab.id);
    if (!wv) return;
    wv.addEventListener('dom-ready', () => {
      // As the tab is by then: it may have been unmuted while the page loaded.
      try { wv.setAudioMuted(!!tab.muted); }
      catch (err) { console.error('[Tabs] could not mute the tab:', err.message); }
    }, { once: true });
  },

  // The element that shows this tab in the layout on screen: the top strip's
  // .top-tab, or the sidebar's .tab-item / .pinned-tab.
  _tabElement(id) {
    const sel = '[data-tab-id="' + ((window.CSS && CSS.escape) ? CSS.escape(id) : id) + '"]';
    return Array.from(document.querySelectorAll('.top-tab' + sel + ', .tab-item' + sel + ', .pinned-tab' + sel))
      .find(el => el.getClientRects().length) || null;
  },

  muteAllOtherTabs(keepId) {
    const keep = keepId || this.activeTabId;
    this.tabs.forEach(t => {
      if (t.id !== keep) {
        const wv = WebviewManager.webviews.get(t.id);
        if (wv) { wv.setAudioMuted(true); t.muted = true; }
      }
    });
    this.rebuildAllTabs();
  },

  // Close every tab except the specified one; pinned tabs are preserved.
  // Switches to the kept tab first so we never briefly activate a tab we're
  // about to destroy (which caused flicker + potential webview race conditions).
  // === Bulk closes show the dry-run list first (T3-051) ===
  // Closing this many tabs or more at once lists them in the shared preview (js/plan-preview.js): each has a tick,
  // nothing closes until the button is pressed, and the toast's Undo still brings them back. Fewer than this close
  // at once, as before. `message(n)` words the Undo toast for the number actually closed.
  BULK_PREVIEW_MIN: 3,
  async closeTabsPreviewed(ids, message, opts = {}, wording = {}) {
    const live = ids.filter(id => this.tabs.some(t => t.id === id));
    if (live.length < this.BULK_PREVIEW_MIN) return this.closeTabsWithUndo(live, message(live.length), opts);
    if (typeof VexPlan === 'undefined') throw new Error('The bulk-close preview is not loaded (js/plan-preview.js)');
    const r = await VexPlan.confirm({
      title: wording.title || ('Close ' + live.length + ' tabs?'), intro: wording.intro || 'Undo brings them back.', okLabel: 'Close them', noun: 'tab', danger: true,
      items: live.map(id => { const t = this.tabs.find(x => x.id === id); return { id, label: (t && (t.title || t.url)) || 'Untitled', detail: wording.detail || '' }; }),
      snapshot: (chosen) => VexPlan.snapshotTabs(this.tabs.filter(t => chosen.includes(t.id))),
    });
    if (!r.ok) return 0;
    return this.closeTabsWithUndo(r.chosen, message(r.chosen.length), opts);
  },

  closeOtherTabs(keepId) {
    const keep = keepId || this.activeTabId;
    if (!keep) return;
    const toClose = this.tabs.filter(t => t.id !== keep && !t.pinned).map(t => t.id);
    if (!toClose.length) {
      window.showToast?.('No other tabs to close', 'info');
      return;
    }
    return this.closeTabsPreviewed(toClose, n => `Closed ${n} other tab${VexPlural.s(n)}`, { focus: keep }, { title: 'Close ' + toClose.length + ' other tabs?', intro: 'The tab you are keeping stays open, and so do pinned tabs. Undo brings them back.' })
      .catch(err => window.showToast?.(err.message, 'error'));
  },

  // === Closing several tabs, with Undo =====================================
  // A group's Close tabs / Delete group and Close Others close at once, and
  // the toast's Undo (js/vex-undo.js) brings every tab back where it was: its
  // place in the strip, pinned, its group (name, colour, collapsed) or stack,
  // asleep or not, muted, its note, and the tab that was in front. Each comes
  // back at its address, as Reopen Closed Tab does; its back list and
  // anything typed in the page are not kept. A private or Tor tab's session
  // is wiped when it closes, so it cannot come back and the toast says so.
  // Quitting with the toast up leaves them closed, as they already are.
  // opts.focus: the tab to put in front first (Close Others' kept tab); the
  // one in front before that is what Undo goes back to.
  closeTabsWithUndo(ids, message, opts = {}) {
    const policy = window.VexTabPolicy;
    const closing = ids.map(id => this.tabs.find(t => t.id === id)).filter(Boolean);
    if (!closing.length) return 0;
    const closingIds = new Set(closing.map(t => t.id));
    const snapshot = {
      activeTabId: this.activeTabId,
      tabs: closing.map(t => ({
        index: this.tabs.indexOf(t),
        data: { ...policy.serialize(t, { history: true }), muted: !!t.muted },
        restorable: policy.canRestore(t),
      })).sort((a, b) => a.index - b.index),
      groups: this.groups.map((g, index) => ({ group: { ...g }, index })),
      stacks: this.stacks.map((s, index) => ({ stack: { ...s }, index })),
      members: new Map(this.tabs.map(t => [t.id, { groupId: t.groupId || null, stackId: t.stackId || null }])),
    };
    if (opts.focus && this.activeTabId !== opts.focus && this.tabs.some(t => t.id === opts.focus)) this.switchTab(opts.focus);
    // The tab in front moves to a tab that stays, rather than being handed
    // from one closing tab to the next (each would load its page first).
    if (closingIds.has(this.activeTabId)) {
      const order = this.displayOrder();
      const at = order.findIndex(t => t.id === this.activeTabId);
      const stays = order.slice(at + 1).find(t => !closingIds.has(t.id)) || order.slice(0, at).reverse().find(t => !closingIds.has(t.id));
      if (stays) this.switchTab(stays.id);
    }
    const before = new Set(this.tabs.map(t => t.id));
    closing.forEach(t => this.closeTab(t.id));
    // Closing the last tab opens a New Tab; Undo takes it away again.
    const madeForEmpty = this.tabs.filter(t => !before.has(t.id)).map(t => t.id);
    const lost = snapshot.tabs.filter(s => !s.restorable).length;
    // Nothing that can come back (every tab of a private window, an
    // off-the-record or Tor tab): the toast says so, with no Undo that could
    // only fail. The snapshot is dropped with it — it was never written.
    if (lost === snapshot.tabs.length) {
      window.showToast?.(`${message} — ${lost === 1 ? 'a private or Tor tab' : 'private and Tor tabs'} cannot come back`, 'info');
      return closing.length;
    }
    window.VexUndo.offer({
      message: message + (lost ? ` (${lost} private or Tor tab${VexPlural.s(lost)} cannot come back)` : ''),
      // opts.onUndo: what else the caller takes back (a session that replaced
      // these tabs closes its own again, js/sessions.js).
      undo: () => { this._restoreClosedTabs(snapshot, madeForEmpty); if (opts.onUndo) opts.onUndo(); },
    });
    return closing.length;
  },

  _restoreClosedTabs(snapshot, madeForEmpty) {
    const back = snapshot.tabs.filter(s => s.restorable);
    if (!back.length) throw new Error('Private and Tor tabs cannot come back');
    const wanted = (id) => back.some(s => s.data.groupId === id);
    // Groups that went with their last tab, in their old place and look.
    for (const { group, index } of snapshot.groups) {
      if (this.groups.some(g => g.id === group.id) || !wanted(group.id)) continue;
      this.groups.splice(Math.min(index, this.groups.length), 0, { ...group });
    }
    // Stacks as they were (a member closing moves the top, or breaks up a
    // stack of two), and the tabs that stayed back in them.
    const stackIds = new Set(back.map(s => s.data.stackId).filter(Boolean));
    for (const { stack, index } of snapshot.stacks) {
      if (!stackIds.has(stack.id)) continue;
      const now = this.stacks.findIndex(s => s.id === stack.id);
      if (now >= 0) this.stacks[now] = { ...stack };
      else this.stacks.splice(Math.min(index, this.stacks.length), 0, { ...stack });
    }
    for (const t of this.tabs) {
      const was = snapshot.members.get(t.id);
      if (was && was.stackId && stackIds.has(was.stackId) && !t.stackId) this._setTabStack(t.id, was.stackId);
    }
    // Each back in its place, under the id it had.
    const ids = new Set();
    for (const s of back) {
      const id = this.tabs.some(t => t.id === s.data.id) ? this._newId() : s.data.id;
      const tab = this._savedTabRecord(s.data, id);
      if (s.data.muted) tab.muted = true;
      if (tab.groupId && !this.groups.some(g => g.id === tab.groupId)) tab.groupId = null;
      if (tab.stackId && !this.stacks.some(st => st.id === tab.stackId)) tab.stackId = null;
      this.tabs.splice(Math.min(s.index, this.tabs.length), 0, tab);
      ids.add(s.data.id);
    }
    // They are open again, so they are not "recently closed".
    saveRecentlyClosed(getRecentlyClosed().filter(entry => !ids.has(entry.id)));
    // The New Tab that closing the last one made, if it is still untouched.
    for (const id of madeForEmpty) {
      const t = this.tabs.find(x => x.id === id);
      if (t && isStartPage(t.url) && this.tabs.length > 1) this.closeTab(id);
    }
    VexStorage.saveGroups(this.groups);
    if (typeof VexStorage.saveStacks === 'function') VexStorage.saveStacks(this.stacks);
    this.rebuildAllTabs();
    const front = this.tabs.find(t => t.id === snapshot.activeTabId) ? snapshot.activeTabId : null;
    if (front) this.switchTab(front);
    this.persistTabs();
    this._notifyTabsChanged();
  },

  // The tabs in the order the strip draws them, which is not list order: both
  // layouts put pinned tabs first and stacks last, but the top strip draws
  // loose tabs before groups and the sidebar draws groups before loose tabs.
  // A tab in no drawn section (a group that no longer exists) keeps its list
  // place at the end.
  displayOrder() {
    const tabs = this.tabs;
    const horizontal = typeof document !== 'undefined' && document.body && document.body.dataset.tabLayout === 'horizontal';
    const pinned = tabs.filter(t => t.pinned);
    const loose = tabs.filter(t => !t.pinned && !t.groupId && !t.stackId);
    const grouped = [];
    for (const g of this.groups || []) grouped.push(...tabs.filter(t => !t.pinned && t.groupId === g.id && (horizontal || !t.stackId)));
    const stacked = [];
    for (const s of this.stacks || []) stacked.push(...tabs.filter(t => !t.pinned && t.stackId === s.id));
    const seen = new Set();
    const out = [];
    for (const t of [...pinned, ...(horizontal ? [...loose, ...grouped] : [...grouped, ...loose]), ...stacked, ...tabs]) {
      if (seen.has(t.id)) continue;
      seen.add(t.id); out.push(t);
    }
    return out;
  },

  // Ctrl+Tab / Ctrl+Shift+Tab: the next or previous tab on screen, round the
  // end. It walked the internal list, which is not the order the strip draws,
  // and stopped on tabs hidden in a collapsed group (found 2026-09-30); like
  // Chrome, a collapsed group's tabs are passed over.
  // A folded stack's tabs are passed over too (they are drawn only as the
  // stack's chip).
  cycleTab(dir) {
    const order = this.displayOrder();
    const at = order.findIndex(t => t.id === this.activeTabId);
    for (let step = 1; step <= order.length; step++) {
      const t = order[((at < 0 ? 0 : at) + dir * step + order.length * step) % order.length];
      if (t && t.id !== this.activeTabId && this.isOnScreen(t)) { this.switchTab(t.id); return t; }
    }
    return null;
  },

  // Whether the strip draws this tab as a tab of its own: not one in a
  // collapsed group, nor a member of a folded stack (drawn only as its chip).
  isOnScreen(t) {
    if (!t) return false;
    if (t.pinned) return true;
    if (t.stackId) return this._expandedStackIds.has(t.stackId) || !this.stacks.some(s => s.id === t.stackId);
    return !t.groupId || !(this.groups.find(g => g.id === t.groupId) || {}).collapsed;
  },

  // The tabs drawn on screen, in the order they are drawn (Ctrl+1..9).
  shownOrder() {
    return this.displayOrder().filter(t => this.isOnScreen(t));
  },

  // The tab to put in front once `id` has gone: the next one on screen after
  // it in `order` (the strip as it stood), else the one before it. With none
  // on screen at all, the next tab there is, as before.
  _nextShownAfter(order, id) {
    const at = order.findIndex(t => t.id === id);
    const live = (t) => t.id !== id && this.tabs.includes(t);
    const after = order.slice(at + 1).filter(live);
    const before = order.slice(0, Math.max(at, 0)).reverse().filter(live);
    return after.find(t => this.isOnScreen(t)) || before.find(t => this.isOnScreen(t))
      || after[0] || before[0] || this.tabs[0];
  },

  // Ctrl+Shift+PageUp / PageDown: a tab one place left (-1) or right (1) on
  // the strip, within its own row: the pinned tabs, its group, the loose
  // tabs, or its stack. At the end of its row it stays where it is.
  moveTab(id, dir) {
    const tab = this.tabs.find(t => t.id === id);
    if (!tab || (dir !== -1 && dir !== 1)) return false;
    const sameRow = (t) => !!t.pinned === !!tab.pinned
      && (tab.pinned || ((t.groupId || null) === (tab.groupId || null) && (t.stackId || null) === (tab.stackId || null)));
    const row = this.displayOrder().filter(sameRow);
    const other = row[row.indexOf(tab) + dir];
    if (!other) return false;
    const i = this.tabs.indexOf(tab), j = this.tabs.indexOf(other);
    this.tabs[i] = other;
    this.tabs[j] = tab;
    this.rebuildAllTabs();
    this.persistTabs();
    return true;
  },

  // An extension's tabs.remove (main.js, _closeTabsForExtension) names tabs
  // by their page's webContents id. Only a tab of this window answers to one;
  // `missing` is the first id that is none of them.
  tabsByPageId(ids) {
    const pageId = (t) => {
      const wv = WebviewManager.webviews.get(t.id);
      try { return wv ? wv.getWebContentsId() : null; } catch { return null; } // not attached: no page yet
    };
    const tabs = ids.map(id => this.tabs.find(t => pageId(t) === id) || null);
    const at = tabs.indexOf(null);
    return { tabs, missing: at < 0 ? null : ids[at] };
  },

  // Where each tab with a page is, as an extension's chrome.tabs describes it
  // (main.js, _activeTabsFor): its place on screen, and its group as a
  // number (-1 for none). Electron said index 0 and group 0 for every tab.
  extensionTabLayout() {
    const out = [];
    this.displayOrder().forEach((t, index) => {
      const wv = WebviewManager.webviews.get(t.id);
      let page = null;
      try { page = wv ? wv.getWebContentsId() : null; } catch { page = null; }
      if (!Number.isInteger(page)) return;
      const grp = t.groupId ? this.groups.find(x => x.id === t.groupId) : null;
      out.push({ page, index, groupId: grp ? this.extGroupNumber(grp) : -1, pinned: !!t.pinned });
    });
    return out;
  },

  // === Tab groups, for an extension (chrome.tabGroups, tabs.group, tabs.ungroup; main.js _extApi) ===
  // An extension names a group by a number that must not change while the group lives, so each group is given one (extNum) the first time
  // an extension sees it. The extension's colours are Chrome's nine names; a group made by hand keeps its own colour and is told as the
  // nearest name.
  EXT_GROUP_COLORS: { grey: '#9aa0a6', blue: '#5b8def', red: '#e8685a', yellow: '#e8c45a', green: '#6fbf73', pink: '#f06292', purple: '#9b59b6', cyan: '#5ac8c8', orange: '#f59e0b' },

  extGroupNumber(group) {
    if (!Number.isInteger(group.extNum)) group.extNum = 1 + this.groups.reduce((m, g) => Math.max(m, Number.isInteger(g.extNum) ? g.extNum : 0), 0);
    return group.extNum;
  },

  // The nearest of Chrome's names to a colour: by distance in RGB. A colour that is a theme variable cannot be read here: blue.
  _extColorName(color) {
    const m = /^#([0-9a-f]{6})$/i.exec(String(color || ''));
    if (!m) return 'blue';
    const n = parseInt(m[1], 16);
    const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    let best = 'blue', bestD = Infinity;
    for (const [name, hex] of Object.entries(this.EXT_GROUP_COLORS)) {
      const h = parseInt(hex.slice(1), 16);
      const d = (((h >> 16) & 255) - rgb[0]) ** 2 + (((h >> 8) & 255) - rgb[1]) ** 2 + ((h & 255) - rgb[2]) ** 2;
      if (d < bestD) { bestD = d; best = name; }
    }
    return best;
  },

  _extGroupInfo(group) {
    const color = group.extColor && this.EXT_GROUP_COLORS[group.extColor] ? group.extColor : this._extColorName(group.color);
    return { id: this.extGroupNumber(group), windowId: 0, title: group.name || '', color, collapsed: !!group.collapsed };
  },

  // One operation from an extension. A group it names must be one it was told about (extNum), as in Chrome a group id it never saw is "No group
  // with id". Every failure is in Chrome's words.
  extGroupOp(op, args = {}) {
    const byNumber = (n) => {
      const g = Number.isInteger(n) ? this.groups.find(x => x.extNum === n) : null;
      if (!g) throw new Error('No group with id: ' + n + '.');
      return g;
    };
    const save = () => { VexStorage.saveGroups(this.groups); this.rebuildAllTabs(); this.persistTabs(); };
    switch (op) {
      case 'tabGroups.query': {
        const q = args.query || {};
        return this.groups.filter(g => (q.title === undefined || (g.name || '') === q.title) && (q.collapsed === undefined || !!g.collapsed === q.collapsed)
          && (q.color === undefined || this._extGroupInfo(g).color === q.color)).map(g => this._extGroupInfo(g));
      }
      case 'tabGroups.get': return this._extGroupInfo(byNumber(args.groupId));
      case 'tabGroups.update': {
        const g = byNumber(args.groupId);
        const p = args.props || {};
        if (p.title !== undefined) g.name = String(p.title).slice(0, 60);
        if (p.color !== undefined) {
          if (!this.EXT_GROUP_COLORS[p.color]) throw new Error('Invalid value for argument 2. Property \'color\': Value must be one of: grey, blue, red, yellow, green, pink, purple, cyan, orange.');
          g.extColor = p.color; g.color = this.EXT_GROUP_COLORS[p.color];
        }
        if (p.collapsed !== undefined) g.collapsed = !!p.collapsed;
        save();
        return this._extGroupInfo(g);
      }
      // Vex keeps its groups in the order of their tabs; there is no separate place for a group to move to, so this answers with the group.
      case 'tabGroups.move': return this._extGroupInfo(byNumber(args.groupId));
      case 'tabs.group': {
        const ids = Array.isArray(args.tabIds) ? args.tabIds : [];
        if (!ids.length || ids.length > 500 || !ids.every(Number.isSafeInteger)) throw new Error('tabs.group takes a tab id or a list of them');
        const { tabs, missing } = this.tabsByPageId(ids);
        if (missing != null) throw new Error('No tab with id: ' + missing + '.');
        let g;
        if (args.groupId != null) g = byNumber(args.groupId);
        else {
          g = { id: 'grp_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: '', color: GROUP_COLORS[0], collapsed: false };
          this.groups.push(g);
        }
        for (const t of tabs) this.moveTabToGroup(t.id, g.id);
        save();
        return this.extGroupNumber(g);
      }
      case 'tabs.ungroup': {
        const ids = Array.isArray(args.tabIds) ? args.tabIds : [];
        if (!ids.length || ids.length > 500 || !ids.every(Number.isSafeInteger)) throw new Error('tabs.ungroup takes a tab id or a list of them');
        const { tabs, missing } = this.tabsByPageId(ids);
        if (missing != null) throw new Error('No tab with id: ' + missing + '.');
        for (const t of tabs) this._setTabGroup(t.id, null);
        this.groups = this.groups.filter(g => this.tabs.some(t => t.groupId === g.id));   // a group with no tab left is gone, as in Chrome
        save();
        return null;
      }
      default: throw new Error('Vex does not know ' + String(op));
    }
  },

  closeTabsByPageId(ids) {
    const { tabs, missing } = this.tabsByPageId(ids);
    if (missing != null) throw new Error(`No tab with id: ${missing}.`);
    tabs.forEach(t => this.closeTab(t.id));
    return tabs.length;
  },

  // Close tabs that appear *after* the given anchor in display order;
  // pinned tabs are preserved. "After" is what is on screen: slicing the list
  // said "No tabs to the right" for a tab pinned to the front (found 2026-09-29).
  closeTabsToTheRight(anchorId) {
    const order = this.displayOrder();
    const idx = order.findIndex(t => t.id === anchorId);
    if (idx < 0) return;
    const toClose = order.slice(idx + 1).filter(t => !t.pinned).map(t => t.id);
    if (!toClose.length) {
      window.showToast?.('No tabs to the right', 'info');
      return;
    }
    return this.closeTabsPreviewed(toClose, n => `Closed ${n} tab${VexPlural.s(n)} to the right`, { focus: toClose.includes(this.activeTabId) ? anchorId : null }, { title: 'Close ' + toClose.length + ' tabs to the right?' })
      .catch(err => window.showToast?.(err.message, 'error'));
  },

  // Close tabs whose URL duplicates another open tab, keeping one of each. The
  // active tab is preferred as the copy that stays. URLs are normalized (origin
  // + path + query, trailing slash dropped) so "site.com" and "site.com/" dedupe.
  closeDuplicateTabs() {
    const toClose = this.duplicateTabIds();
    if (toClose.length) {
      this.closeTabsWithUndo(toClose, `Closed ${toClose.length} duplicate tab${VexPlural.s(toClose.length)}`);
      if (typeof document !== 'undefined') document.dispatchEvent(new CustomEvent('vex:fun-action', { detail: { kind: 'organize' } }));
    } else window.showToast?.('No duplicate tabs', 'info');
    return toClose.length;
  },

  // The tabs closeDuplicateTabs() would close, without closing any (the dry-run list, js/plan-preview.js).
  duplicateTabIds() {
    // The container is part of "the same page": a Work-container Gmail and a
    // personal one are two different tabs (as in js/duplicate-tabs.js).
    const norm = (u, t) => {
      const jar = (!t || !t.partition || t.partition === 'persist:main') ? '' : '|' + t.partition;
      try { const x = new URL(u); return (x.origin + x.pathname + x.search).replace(/\/$/, '') + jar; } catch { return u + jar; }
    };
    const seen = new Map(); // normalized url -> tab id to keep
    const active = this.tabs.find(t => t.id === this.activeTabId);
    if (active && /^https?:/i.test(active.url || '')) seen.set(norm(active.url, active), active.id);
    const toClose = [];
    for (const t of this.tabs) {
      if (!t.url || !/^https?:/i.test(t.url) || t.pinned) continue;
      const k = norm(t.url, t);
      if (seen.has(k)) { if (t.id !== seen.get(k)) toClose.push(t.id); }
      else seen.set(k, t.id);
    }
    return toClose;
  },

  // === Pin/Unpin (icon-only mode) ===
  pinTab(id) {
    const tab = this.tabs.find(t => t.id === id);
    if (!tab) return;
    // Invariant 4 (docs/PHASE-4-TAB-STACKS-PLAN.md §2): a pinned tab is never a
    // stack member. createStack/addTabToStack already refuse pinned tabs; pin
    // has to enforce the same thing from the other side, or the tab would be
    // drawn twice — once as a pinned chip and once inside its stack.
    if (tab.stackId) this.removeTabFromStack(id);
    tab.pinned = true;
    // The address it is pinned on is its home (js/pinned-home.js).
    if (typeof VexPinnedHome !== 'undefined') VexPinnedHome.onPin(tab);
    this.rebuildAllTabs();
    this.persistTabs();
  },

  unpinTab(id) {
    const tab = this.tabs.find(t => t.id === id);
    if (!tab) return;
    tab.pinned = false;
    if (typeof VexPinnedHome !== 'undefined') VexPinnedHome.onUnpin(tab);
    this.rebuildAllTabs();
    this.persistTabs();
  },

  togglePinTab(id) {
    const tab = this.tabs.find(t => t.id === (id || this.activeTabId));
    if (!tab) return;
    tab.pinned ? this.unpinTab(tab.id) : this.pinTab(tab.id);
  },

  _escapeHtml(str) { return window.escapeHtml(str); },

  // Custom prompt — Electron's renderer disables window.prompt(). Thin
  // wrapper over the unified dialog (js/vex-dialog.js). Resolves to the
  // entered string, or null on cancel/escape.
  _promptInput(title, label, defaultValue) {
    return window.vexPrompt({ title: title || 'Input', label, value: defaultValue });
  },

  // Shared dismissal wiring for any context menu we open.
  //
  // Why an overlay instead of document listeners: events inside a <webview>
  // (Chromium OOPIF guest) do NOT bubble to the host document. The previous
  // approach added document-level mousedown/click/contextmenu listeners on
  // the assumption that "mousedown on the webview ELEMENT itself does fire
  // here when the element receives focus." That assumption was wrong in
  // practice — Electron's webContentsView swallows the host-side mousedown
  // before it reaches our capture-phase listener, so the first outside-click
  // was missed entirely and the user had to click twice (round 1 fix did
  // not actually solve the bug).
  //
  // The overlay is a transparent fixed-position div sitting just below the
  // menu in z-stack. It covers the entire viewport, so any click outside the
  // menu lands on the overlay (a host-doc element) and dismisses cleanly on
  // the very first press. This matches Chrome's own context-menu behavior:
  // first click dismisses the menu, second click acts on the page.
  // Fully dismiss a context menu built with _attachMenuDismissal — removes
  // both the menu and its full-screen dismissal overlay. Item-click handlers
  // MUST use this instead of bare menu.remove() or the overlay is orphaned.
  _dismissMenu(menu) {
    if (menu && typeof menu._closeMenu === 'function') menu._closeMenu();
    else menu?.remove();
  },

  // keys: the menu is worked from the keyboard too (the tab menu and the
  // address bar's): arrows, Home and End move between its rows, Enter or
  // Space runs one, Right or Enter opens a row's list beside it and Left
  // comes back, and Escape closes it and gives focus back to what had it.
  // Opened with the menu key or Shift+F10, focus went nowhere and none of
  // that worked (release check, 2026-10-12).
  _attachMenuDismissal(menu, { keys = false } = {}) {
    // Any menu opened from the keyboard (the menu key or Shift+F10 on a focused
    // control: a sidebar button, a history row, a group) is worked from the
    // keyboard too. Only the tab and address-bar menus asked for it; the rest
    // opened with focus left behind them and no way in.
    const viaKeyboard = !keys && !!(window.VexInputModality && window.VexInputModality.keyboard);
    if (viaKeyboard) keys = true;
    const overlay = document.createElement('div');
    overlay.className = 'context-menu-overlay';
    // z-index 999 sits exactly one below .tab-context-menu's 1000, so the
    // menu paints on top of the overlay while the overlay catches every
    // outside click — including those that would otherwise be eaten by a
    // <webview> guest.
    overlay.style.cssText = 'position:fixed;inset:0;z-index:999;background:transparent;';

    const returnFocus = keys ? document.activeElement : null;
    if (keys) {
      menu.dataset.menuKeys = '';
      if (!menu.getAttribute('role')) menu.setAttribute('role', 'menu');
      for (const row of menu.children) if (row.classList.contains('tab-context-item') && !row.getAttribute('role')) row.setAttribute('role', 'menuitem');
    }
    const onKey  = (ev) => {
      if (keys && this._menuKey(menu, ev)) return;
      if (ev.key === 'Escape') close('escape');
    };
    // Guest right-clicks churn focus guest↔host for a beat AFTER the menu
    // opens (pages like Discord refocus their composer to show their own
    // caret menu), and that churn fires host-window blur. Ignore blur in the
    // first moments so the menu isn't dismissed before the user ever sees
    // it; a real app-switch after that still closes it.
    const openedAt = Date.now();
    const onBlur = (ev) => {
      // Listened for in the capture phase, so every element's blur in the
      // window lands here too: a press on a submenu's row took the focus off
      // the page (<webview>), and that blur closed the whole menu — "Page",
      // "This site" and an extension's submenu vanished when clicked (found
      // 2026-10-08). Only the window's own blur is a reason to close.
      if (ev && ev.target && ev.target.nodeType) return; // an element's (or the document's), not the window's
      if (Date.now() - openedAt < 400) {
        console.log('[Vex menu] ignoring early window-blur (guest focus churn)');
        return;
      }
      // Focus moving INTO one of our own <webview> guests blurs the host window
      // exactly like switching to another app does, and the panel guests do that
      // on their own schedule (Discord refocuses its composer, Netflix its
      // player). The 400ms grace above only covered the churn right after the
      // menu opens; a guest that grabbed focus a second later still closed the
      // menu out from under the pointer, so the click landed on nothing. That is
      // the "right-click Refresh / Switch to ... / Install my Vencord build does
      // nothing" report - the action never ran because the menu was already gone.
      // When a guest holds focus the window is still the foreground window, so
      // this blur is not a real app switch: keep the menu.
      // Decide on a later tick: when focus moves host -> guest the blur fires
      // BEFORE document.activeElement has been updated to the <webview>, so
      // reading it synchronously here still sees the old host element and would
      // close the menu anyway.
      setTimeout(() => {
        const active = document.activeElement;
        if (active && active.tagName === 'WEBVIEW') {
          console.log('[Vex menu] ignoring window-blur — focus went to a guest webview');
          return;
        }
        close('window-blur');
      }, 120);
    };
    function close(reason) {
      // Diagnostic: surfaces WHY a context menu was dismissed. The
      // guest↔host focus 'window-blur' race (which used to eat <webview>
      // menu item clicks before they fired) is invisible without this.
      console.log('[Vex menu] context menu dismissed —', reason || 'unknown');
      if (typeof menu._closeSub === 'function') menu._closeSub();
      overlay.remove();
      menu.remove();
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('blur', onBlur, true);
      // Back to what had focus when the menu went with it, unless a row's
      // action has put it elsewhere (a dialog, a panel).
      const lost = !document.activeElement || document.activeElement === document.body;
      if (returnFocus && returnFocus.isConnected && lost && reason !== 'window-blur') returnFocus.focus();
    }
    // Expose close() so item-click handlers can tear the WHOLE menu down —
    // overlay included. Calling bare menu.remove() on a click used to leave
    // the transparent z:999 dismissal overlay orphaned over the entire window,
    // silently eating the next click (and stacking one orphan per menu use).
    // That's the "group context menu / change-color feels broken" bug.
    menu._closeMenu = close;

    // mousedown (not click) so we close BEFORE the user releases — feels
    // instant and avoids any race with click handlers fired afterward.
    overlay.addEventListener('mousedown', () => close('overlay-click'), true);
    // Right-click on the overlay closes the current menu; the underlying
    // contextmenu event on the webview will then re-open a fresh menu at
    // the new position, so chained right-clicks don't stack.
    overlay.addEventListener('contextmenu', () => close('overlay-right-click'), true);

    document.addEventListener('keydown', onKey, true);
    window.addEventListener('blur', onBlur, true);

    // Insert overlay before menu in DOM order so the menu (z:1000) wins over
    // the overlay (z:999) at hit-test time even before paint reorders.
    document.body.insertBefore(overlay, menu);
    // The menu and the invisible backdrop that catches the outside click are both known to the layer manager
    // (js/vex-layer.js): closing either takes the whole menu down, so a stuck backdrop can be closed from Ctrl+K.
    if (typeof VexLayer !== 'undefined') {
      VexLayer.track(menu, { tier: 'menu', id: 'context-menu', close: () => close('layer') });
      VexLayer.track(overlay, { tier: 'menu', id: 'context-menu-backdrop', close: () => close('layer') });
    }
    if (viaKeyboard) this._menuFromKeyboard(menu);
  },

  // A menu with keys opened from the keyboard (the menu key, Shift+F10):
  // focus goes to its first row.
  _menuFromKeyboard(menu) {
    const first = menu && ([...menu.children].find(el => el.classList.contains('tab-context-item') && !el.hidden)
      || menu.querySelector('button:not([disabled])'));
    if (!first) return;
    first.tabIndex = -1;
    first.focus();
  },

  // A key while a menu with keys (above) is open. True when it was the menu's.
  // The rows are the menu's .tab-context-item children; a row's list beside
  // it (.ctx-submenu) is walked the same way while focus is in it.
  _menuKey(menu, ev) {
    if (ev.ctrlKey || ev.altKey || ev.metaKey) return false;
    const sub = document.querySelector('.ctx-submenu');
    const inSub = !!(sub && sub.contains(document.activeElement));
    const list = inSub ? sub : menu;
    const rows = [...list.children].filter(el => el.classList.contains('tab-context-item') && !el.hidden);
    if (!rows.length) return false;
    const at = rows.indexOf(document.activeElement);
    const go = (el) => { if (!el) return; el.tabIndex = -1; el.focus(); };
    const backToRow = () => {
      const row = menu.querySelector('.has-sub.open');
      if (typeof menu._closeSub === 'function') menu._closeSub();
      go(row);
    };
    const openSub = (row) => {
      row.click();
      const opened = document.querySelector('.ctx-submenu');
      go(opened && [...opened.children].find(el => el.classList.contains('tab-context-item')));
    };
    const stop = () => { ev.preventDefault(); ev.stopPropagation(); return true; };
    switch (ev.key) {
      case 'ArrowDown':
        if (!inSub && typeof menu._closeSub === 'function' && at >= 0) menu._closeSub();
        go(rows[at < 0 ? 0 : (at + 1) % rows.length]); return stop();
      case 'ArrowUp':
        if (!inSub && typeof menu._closeSub === 'function' && at >= 0) menu._closeSub();
        go(rows[at <= 0 ? rows.length - 1 : at - 1]); return stop();
      case 'Home': if (at < 0) return false; go(rows[0]); return stop();
      case 'End': if (at < 0) return false; go(rows[rows.length - 1]); return stop();
      case 'ArrowRight':
        if (at < 0 || inSub || !rows[at].classList.contains('has-sub')) return false;
        openSub(rows[at]); return stop();
      case 'ArrowLeft':
        if (!inSub) return false;
        backToRow(); return stop();
      case 'Escape':
        if (!inSub) return false;
        backToRow(); return stop();
      case 'Enter': case ' ':
        if (at < 0) return false;
        stop();
        if (!inSub && rows[at].classList.contains('has-sub')) openSub(rows[at]);
        else rows[at].click();
        return true;
      default: return false;
    }
  },

  // Clamp menu inside the viewport. Call on rAF after the menu is in the DOM
  // so getBoundingClientRect picks up actual rendered size.
  _clampMenuToViewport(menu, x, y) {
    requestAnimationFrame(() => {
      const r = menu.getBoundingClientRect();
      let nx = x, ny = y;
      if (r.right > window.innerWidth)  nx = Math.max(8, window.innerWidth  - r.width  - 8);
      if (r.bottom > window.innerHeight) ny = Math.max(8, window.innerHeight - r.height - 8);
      // Off the left or top edge too (a right-click near the window's edge,
      // a scaled window): the menu began off screen (found 2026-10-08).
      if (r.left < 8) nx = 8;
      if (r.top < 8) ny = 8;
      if (nx !== x) menu.style.left = nx + 'px';
      if (ny !== y) menu.style.top  = ny + 'px';
    });
  },

  // ===== Phase 4a — Tab Stacks: data primitives + invariants =====
  //
  // Mutual-exclusion helpers. _setTabGroup(id, groupId) is the single point
  // of truth for "this tab is in group X" — it sets tab.groupId AND clears
  // tab.stackId (and vice versa for _setTabStack). Existing group code that
  // used to do `tab.groupId = X` directly now routes through here so the
  // mutual-exclusion invariant from docs/PHASE-4-TAB-STACKS-PLAN.md §2 holds
  // at exactly one place. Pure setters: no persistence, no rerender — the
  // caller already owns that. (Confirmed transparent for groups: existing
  // tests pass unchanged.)
  _setTabGroup(tabId, groupId) {
    const tab = this.tabs.find(t => t.id === tabId);
    if (!tab) return null;
    tab.groupId = groupId || null;
    if (groupId) tab.stackId = null;
    return tab;
  },

  _setTabStack(tabId, stackId) {
    const tab = this.tabs.find(t => t.id === tabId);
    if (!tab) return null;
    tab.stackId = stackId || null;
    if (stackId) tab.groupId = null;
    return tab;
  },

  // ----- Stack operations API -----

  // Generate a fresh stack id. Format mirrors group id ('grp_' + base36).
  _newStackId() {
    return 'stk_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  },

  // Create a stack from N tabs. Requires ≥ 2 (Section 7 risk register —
  // stacks-of-1 are just heavy tabs). Returns the stack object on success,
  // null on validation failure. Clears any existing groupId on the inputs.
  createStack(tabIds, name = 'New stack', color = '#d4a574') {
    if (!Array.isArray(tabIds) || tabIds.length < 2) return null;
    const tabs = tabIds.map(id => this.tabs.find(t => t.id === id)).filter(Boolean);
    if (tabs.length < 2) return null;
    // Pinned tabs cannot join a stack (Section 2 invariant 4).
    if (tabs.some(t => t.pinned)) return null;

    const id = this._newStackId();
    const stack = { id, name: String(name), color: String(color), topTabId: tabs[0].id };
    this.stacks.push(stack);

    for (const t of tabs) this._setTabStack(t.id, id);

    if (typeof VexStorage !== 'undefined') {
      if (typeof VexStorage.saveStacks === 'function') VexStorage.saveStacks(this.stacks);
      if (typeof this.persistTabs === 'function') this.persistTabs();
    }
    return stack;
  },

  // Add a tab to an existing stack. Returns true on success.
  addTabToStack(tabId, stackId) {
    const stack = this.stacks.find(s => s.id === stackId);
    if (!stack) return false;
    const tab = this.tabs.find(t => t.id === tabId);
    if (!tab) return false;
    if (tab.pinned) return false;
    if (tab.stackId === stackId) return true; // idempotent

    this._setTabStack(tabId, stackId);

    if (typeof VexStorage !== 'undefined') {
      if (typeof VexStorage.saveStacks === 'function') VexStorage.saveStacks(this.stacks);
      if (typeof this.persistTabs === 'function') this.persistTabs();
    }
    return true;
  },

  // Remove a tab from its stack. Auto-disbands the stack if it drops below 2
  // members. Returns true if the tab was removed from a stack, false if it
  // wasn't in one to begin with.
  removeTabFromStack(tabId) {
    const tab = this.tabs.find(t => t.id === tabId);
    if (!tab || !tab.stackId) return false;
    const stackId = tab.stackId;
    this._setTabStack(tabId, null);

    // Top-tab fallback: if the removed tab was the top, pick another live
    // member as the new top. _autoDisbandIfThin runs after, so if the stack
    // is now too small the topTabId reassignment is moot — but it's cheap
    // and keeps invariant 2 from the planning doc holding mid-flight.
    const stack = this.stacks.find(s => s.id === stackId);
    if (stack && stack.topTabId === tabId) this._fallbackTopTab(stackId);

    this._autoDisbandIfThin(stackId);

    if (typeof VexStorage !== 'undefined') {
      if (typeof VexStorage.saveStacks === 'function') VexStorage.saveStacks(this.stacks);
      if (typeof this.persistTabs === 'function') this.persistTabs();
    }
    return true;
  },

  // Promote a member to be the visible "top" of the stack. The candidate
  // MUST already be a member; this method does not move tabs between stacks.
  setStackTop(stackId, tabId) {
    const stack = this.stacks.find(s => s.id === stackId);
    if (!stack) return false;
    const tab = this.tabs.find(t => t.id === tabId);
    if (!tab || tab.stackId !== stackId) return false;
    stack.topTabId = tabId;
    if (typeof VexStorage !== 'undefined' && typeof VexStorage.saveStacks === 'function') {
      VexStorage.saveStacks(this.stacks);
    }
    return true;
  },

  // Disband a stack: clear stackId on every member, remove the stack object.
  disbandStack(stackId) {
    const stack = this.stacks.find(s => s.id === stackId);
    if (!stack) return false;
    for (const t of this.tabs) {
      if (t.stackId === stackId) this._setTabStack(t.id, null);
    }
    this.stacks = this.stacks.filter(s => s.id !== stackId);
    // Phase 4c — drop any stale expand state for a stack that no longer exists.
    if (this._expandedStackIds) this._expandedStackIds.delete(stackId);
    if (typeof VexStorage !== 'undefined') {
      if (typeof VexStorage.saveStacks === 'function') VexStorage.saveStacks(this.stacks);
      if (typeof this.persistTabs === 'function') this.persistTabs();
    }
    return true;
  },

  // Internal: if a stack has fewer than 2 members, disband it. Used by
  // removeTabFromStack and the closeTab close path.
  _autoDisbandIfThin(stackId) {
    const stack = this.stacks.find(s => s.id === stackId);
    if (!stack) return;
    const memberCount = this.tabs.filter(t => t.stackId === stackId).length;
    if (memberCount < 2) this.disbandStack(stackId);
  },

  // Internal: if topTabId no longer references a live member, set the top
  // to the first remaining member (or leave the stack alone if it's about
  // to be auto-disbanded anyway).
  _fallbackTopTab(stackId) {
    const stack = this.stacks.find(s => s.id === stackId);
    if (!stack) return;
    const topStillMember = this.tabs.some(t => t.id === stack.topTabId && t.stackId === stackId);
    if (topStillMember) return;
    const firstMember = this.tabs.find(t => t.stackId === stackId);
    if (firstMember) stack.topTabId = firstMember.id;
  }
};

// === Self-heal: strip a stray context-menu dismissal overlay ===
// .context-menu-overlay is a full-window, click-catching layer a context menu
// installs so an outside click (even over a <webview>) closes it. If the menu
// goes away without its close() running, the overlay stays and then SILENTLY
// EATS EVERY CLICK in the app - buttons and menu items simply stop responding
// with no error. Several call sites already sweep it defensively before opening
// a new menu, which only helps once you manage to open one.
//
// Sweep on pointer movement (throttled, and short-circuited by a single
// querySelector when there is no overlay) so the dead layer is gone before the
// next click lands, rather than after.
let _vexOverlaySweepAt = 0;
if (typeof document !== "undefined") document.addEventListener("mousemove", () => {
    const now = Date.now();
    if (now - _vexOverlaySweepAt < 500) return;
    _vexOverlaySweepAt = now;
    if (!document.querySelector(".context-menu-overlay")) return;
    if (document.querySelector(".tab-context-menu, .tab-group-context-menu")) return; // a menu really is open
    document.querySelectorAll(".context-menu-overlay").forEach(o => o.remove());
    console.warn("[Vex menu] removed a stray dismissal overlay that was swallowing clicks");
}, true);

// "Why did that happen?" (js/vex-ledger.js): waking the tabs Vex put to sleep by itself.
// The token is plain data kept across restarts; a tab is found by its id, else by
// the address it was asleep on.
if (typeof VexLedger !== 'undefined') {
  VexLedger.registerUndo('wake-tabs', async (token) => {
    let woke = 0;
    for (const want of token.tabs || []) {
      const tab = TabManager.tabs.find(t => t.id === want.id && t.sleeping) || TabManager.tabs.find(t => t.sleeping && want.url && t.url === want.url);
      if (!tab) continue;
      TabManager.wakeTab(tab.id);
      woke++;
    }
    if (!woke) throw new Error('Those tabs are no longer asleep, or have been closed');
  });
}

// Renderer-safe export (Phase 4a — for tests/renderer/tabStacksData.test.js).
// The renderer loads this file via <script> tag where `module` is undefined,
// so the guard keeps the global TabManager surface unchanged.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { TabManager, isStartPage };
}

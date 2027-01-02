(function () {
  'use strict';

  if (RoUtilityPath() !== '/my/account') return;
  const { lt, ltn, LT } = window.RoUtilityI18n;
  let langReady = false;

  const DEFAULTS = { catalogRecent: true, usernameIdeas: true, avatarShuffle: true, sellConfirm: true, itemTemplate: true, oldTradeSearch: true, oldNavIcons: true, oldAds: false, oldTradeWindow: false, dreamItem: true, museum: true, timeMachine: true, lookingFor: true, contextCopy: true, txSpending: true, gameSpent: true, catalogSmartSearch: true, massSend: true, tradePartnerHistory: true, buyBalance: true, messageTools: true, quickSettings: true, qsJoins: true, qsOnline: true, qsTrades: true, qsInventory: true, qsFriendList: false, qsPastNames: false, qsBio: false, qsRotator: true, qsStreamer: false, qsStyle: 'list', tradePills: 'value-usd', keepR6: false, itemPrices: true, usdChart: true, owners: true, inventoryValues: true, tradeValues: true, marketplaceValues: true, catalogOwned: true, catalogCopies: true, resellerDeals: true, classicProfile: false, classicBanner: true, classicLayout: 'tabs', hiddenFriends: true, revealTerminated: true, friendCardMenu: true, searchTerminated: true, mutualFriends: true, mutualSpot: 'name', mutualPics: false, inventorySearch: true, listOrder: true, richSearch: true, searchPeople: true, searchFriends: true, searchGames: true, searchQuickPlay: true, searchItems: true, searchSlash: true, skeletonLoading: true, hoverTips: true, hideSponsored: true, hideDownloadButton: true, avatarSearch: true, avatarWearing: true, avatarWearingValues: true, avatarMoreAccessories: true, hideMakeup: true, badgeProgress: true, gameStats: true, profilePreviews: true, avatarRig: true, thumbCustomize: true, avatarSticky: true, tradeOwnership: true, tradeAge: true, exactRobux: false, badgeStats: true, privateServerToggle: true, streamerMode: false, streamerRobux: true, streamerAccount: true, streamerPayment: true, streamerName: false, streamerAvatar: false, streamerValues: false, menuLink: true, avatarRemember: true, tradeCalculator: true, itemHoardStats: true, itemMarketStats: true, itemTags: true, calcLinks: true, tradeFilter: true, tradeSort: true, tradeSearch: true, tradeCleanup: true, quickTrade: true, livePrices: true, tradeKeys: true, randomGame: true, tradeItemCard: true, itemCardEverywhere: true, itemSimilar: true, tradePreview: true, tradeProof: true, tradeWarning: true, tradeWarnAt: '15', tradeWarnSerials: false, tradeSendSummary: true, calcNav: true, tradeAds: true, tradeAdsNav: true, friendHistory: true, friendHistoryNav: true, friendHistoryBackup: true, calcRemember: true, calcEven: true, calcPercents: true, calcVerdict: 'usd', calcRobux: 'devex', calcRobuxRap: true, plusDetails: true, transferLimits: true, sessionIps: true, backupCodeDate: true, voiceStatus: true, groupCreated: true, groupJoined: true, groupCount: true, gameAvatarType: true, createSafety: true, gameUnavailable: true, oldLeftNav: false, calcRate: '3.80', currency: 'USD', robuxUsd: true, friendsPlaying: true, notInterested: true, homeQuickPlay: true, avatarSandbox: true, sandboxShowcase: true, friendsToday: true, continueOrder: true, wrapped: true, commandPalette: true, gameChanges: true, privateServers: true, combineConfigure: true, homeLayout: true, siteFont: 'default', navVerified: true, rollSounds: true, serverStats: true, serverRegions: true, recentServers: true, skipLastServer: false, serverPlayerFilter: true, preferredRegion: '', launchDetails: true, storeTotal: true, exactCounts: true, mutualGroups: true, hideChat: false, calcSort: 'usd-desc', calcSlots: '4', calcShot: 'preview', forum: true, forumTopLink: true, forumNav: true, homeGreeting: true, playtime: true, language: 'auto', adminBadge: true, goldCheck: true, starCreator: true, friendFilters: true, friendManage: true, unfriendDetector: true, cancelRequests: true, ownedSince: true, badgeDates: true, itemAcquired: true, friendsOwn: true, hiddenItems: true, showValues: true, profileUsd: true, tradeUsd: true, tradeValue: true, tradeRap: true, profileValue: true, profileRap: true, profileShort: false, itemExplorer: true, gearFix: true, avatarPreview: true, tryOnKeepWorn: true, funOutfits: true, requestFilters: true, createScanner: true, createIds: true, createDevItems: true, createUsd: true, groupFriends: true, groupDetails: true, groupManage: true, groupAdmin: true, forumStyle: 'modern', forumDensity: 'comfortable', forumAvatars: 'full', forumLast: 'headshot', forumStatJoined: true, forumStatPosts: true, forumStatRap: true, forumStatValue: true, forumStatGroup: true, txUsd: true, txGross: true, txExport: true, txFilters: true, badgeTools: true, badgeManage: true, clothesManage: true, priceWar: true, badgeAutoDelete: false, exactPrices: true, recentlyUpdated: true, genreFilters: true, stopTrailers: true, placeVisits: true, avoidFriends: false, notifyInbound: true, notifyOutbound: true, notifyCompleted: true, notifyDeclined: true, notifyLimiteds: true, notifyUgc: false, priceAlerts: true, statusBanner: true, purchaseLock: true, purchaseLockAt: '1000', groupFullDesc: true, groupFind: true, groupOnline: true, chatBot: true, chatResize: true, chatLayout: 'roblox', navCollapse: true, scrollbarFix: true, scrollbarStyle: 'floating', customTheme: false, plusTheme: '', groupHiddenGames: true, userOutfits: true, creatorItems: true, classicFaceThumbs: true, itemSize: true, itemProps: true, lastOnSale: true, classicNames: false, classicGames: true, classicCatalog: true, classicDevelop: true, classicGroups: true, classicPackages: true, devProducts: true, playRegionTag: true, subplacePicker: true, studioStatus: false, catalogRobloxOnly: false, catalogVerified: true, skipR6Warning: false, accessoryAdjust: true, outfitRotator: true, classicLogo: 'today', classicPremium: false, classicVerified: false, fakeRobux: false, fakeRobuxAmount: '1000000', fakeRobuxMode: 'amount', fakeRobuxMult: '5', fakeBuy: false, itemUsd: true, itemDemand: true, itemCopies: true, itemChange: true, itemOwnedRow: true, friendsSince: true, fakeRequests: false, fakeRequestsAdd: 'amount', fakeRequestsAmount: '500', sendRobux: true, profileTrade: true, menuHighlight: 'fill', socialBadge: true, socialMessages: true, socialFilter: true, profileNotes: true, notesBackup: true, profilePills: 'joined', tryInGame: true, friendsLiveFirst: false, classicAdmin: false, fakeBadges: false, classicSite: false, classicSite2020: false, classicFrontPage: true, classicYear: '2017', itemTradesRow: true, tradeAnalyze: true, navCounters: 'white', itemSaleDetails: true, itemResale: true, itemUploader: true, tradeAllowance: true, gameGear: true, gameMaturity: true, profileTrusted: true, betaPrograms: true, createSelect: true, createTier: true, createStoreDates: true, createVersion: true, createDevex: true, createO18: true, createBenchmark: true, createLaunches: true, createFees: true, createHolds: true, storePlusPrice: true, tradeFilterInfo: true, usernamePrice: true, avatarLimiteds: true, inventoryLimiteds: true, showUsd: true, showRap: true, itemValue: true, marketUsd: true, marketValue: true, cardUsd: true, cardValue: true, cardRap: true, inventoryUsd: true, inventoryValue: true, inventoryRap: true, adsUsd: true, adsValue: true, adsRap: true, calcValue: true, searchUsd: true, searchValue: true, searchRap: true, avatarValue: true, botValue: true, avatarClearBack: false, avatarMoreLayered: false, settingsView: 'simple', experiments: {} };
  const STATE_LAYER = 'absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)] group-disabled/interactable:bg-none';

  const TABS = [
    { key: 'info', hash: '#!/routility', label: LT('About'), title: 'RoUtility' },
    { key: 'show', hash: '#!/routility/show', label: LT('What to Show'), title: LT('What to Show') },
    { key: 'whatsnew', hash: '#!/routility/whatsnew', label: LT('What’s New'), title: LT('What’s New') },
    { key: 'browsing', hash: '#!/routility/browsing', label: LT('General'), title: LT('General'), section: LT('Browsing') },
    { key: 'search', hash: '#!/routility/search', label: LT('Search'), title: LT('Search'), section: LT('Browsing') },
    { key: 'notifications', hash: '#!/routility/notifications', label: LT('Notifications'), title: LT('Notifications'), section: LT('Browsing') },
    { key: 'chat', hash: '#!/routility/chat', label: LT('Chat & Messages'), title: LT('Chat & Messages'), section: LT('Browsing') },
    { key: 'streamer', hash: '#!/routility/streamer', label: LT('Streamer Mode'), title: LT('Streamer Mode'), section: LT('Browsing') },
    { key: 'themes', hash: '#!/routility/themes', label: LT('Themes'), title: LT('Themes'), section: LT('Appearance') },
    { key: 'classic', hash: '#!/routility/classic', label: LT('Classic Roblox'), title: LT('Classic Roblox'), section: LT('Appearance') },
    { key: 'menu', hash: '#!/routility/menu', label: LT('Sidebar'), title: LT('Sidebar'), section: LT('Appearance') },
    { key: 'fun', hash: '#!/routility/fun', label: LT('Fun'), title: LT('Fun'), section: LT('Appearance') },
    { key: 'profiles', hash: '#!/routility/profiles', label: LT('Profiles'), title: LT('Profiles'), section: LT('Social') },
    { key: 'friends', hash: '#!/routility/friends', label: LT('Friends'), title: LT('Friends'), section: LT('Social') },
    { key: 'communities', hash: '#!/routility/communities', label: LT('Communities'), title: LT('Communities'), section: LT('Social') },
    { key: 'forum', hash: '#!/routility/forum', label: LT('Forum'), title: LT('Forum'), section: LT('Social') },
    { key: 'home', hash: '#!/routility/home', label: LT('Home & Charts'), title: LT('Home & Charts'), section: LT('Games') },
    { key: 'games', hash: '#!/routility/games', label: LT('Games & Servers'), title: LT('Games & Servers'), section: LT('Games') },
    { key: 'badges', hash: '#!/routility/badges', label: LT('Badges'), title: LT('Badges'), section: LT('Games') },
    { key: 'create', hash: '#!/routility/create', label: LT('Creator Hub'), title: LT('Creator Hub'), section: LT('Games') },
    { key: 'items', hash: '#!/routility/items', label: LT('Items'), title: LT('Items'), section: LT('Marketplace') },
    { key: 'inventory', hash: '#!/routility/inventory', label: LT('Inventory'), title: LT('Inventory'), section: LT('Marketplace') },
    { key: 'avatar', hash: '#!/routility/avatar', label: LT('Avatar Editor'), title: LT('Avatar Editor'), section: LT('Marketplace') },
    { key: 'trading', hash: '#!/routility/trading', label: LT('Trading'), title: LT('Trading'), section: LT('Marketplace') },
    { key: 'calculator', hash: '#!/routility/calculator', label: LT('Trade Calculator'), title: LT('Trade Calculator'), section: LT('Marketplace') },
    { key: 'account', hash: '#!/routility/account', label: LT('Account & Security'), title: LT('Account & Security'), section: LT('Account') },
    { key: 'robux', hash: '#!/routility/robux', label: LT('Robux & Transactions'), title: LT('Robux & Transactions'), section: LT('Account') },
    { key: 'experiments', hash: '#!/routility/experiments', label: LT('Roblox Experiments'), title: LT('Roblox Experiments'), foot: true },
  ];
  const isOurs = (hash) => TABS.some(t => t.hash === hash);
  let open = isOurs(location.hash) ? location.hash : null;
  let lastNativeHash = !open && location.hash.startsWith('#!/') ? location.hash : '#!/info';
  let pane = null;
  let booting = open;
  let settleTimer = 0;
  let userNav = false;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function stateLayer() {
    const d = el('div', STATE_LAYER);
    d.setAttribute('aria-hidden', 'true');
    return d;
  }

  function timeAgo(ts) {
    const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
    if (s < 60) return lt('just now');
    const m = Math.round(s / 60);
    if (m < 60) return ltn(m, '{n} minute ago', '{n} minutes ago');
    const h = Math.round(m / 60);
    return ltn(h, '{n} hour ago', '{n} hours ago');
  }

  function row(title, description, control, compact) {
    const section = el('section', 'flex items-center gap-large');
    const text = el('div', 'routility-set-text fill basis-0 flex flex-col gap-xsmall');
    text.appendChild(el('h3', 'text-title-large content-emphasis padding-none', title));
    const p = el('p', 'text-body-small content-muted margin-none', description);
    text.appendChild(p);
    const side = el('div', compact ? 'flex shrink-0' : 'flex flex-col gap-small fill basis-0');
    side.appendChild(control);
    section.appendChild(text);
    section.appendChild(side);
    section.description = p;
    return section;
  }

  function toggle(label, checked, onChange) {
    const wrap = el('label', 'foundation-web-toggle flex items-start gap-medium cursor-pointer flex-row-reverse');
    const btn = el('button', 'relative clip group/interactable focus-visible:outline-focus disabled:outline-none cursor-pointer grow-0 shrink-0 basis-auto flex items-center padding-xxsmall stroke-none radius-circle transition-colors width-1000 height-600 group/toggle data-[state=unchecked]:bg-action-standard data-[state=checked]:bg-system-contrast');
    btn.type = 'button';
    btn.setAttribute('role', 'switch');
    btn.setAttribute('data-slot', 'toggle');
    btn.setAttribute('aria-label', label);
    btn.appendChild(stateLayer());
    btn.appendChild(el('span', 'motion-safe:transition-[flex-grow] ease-standard-out duration-300 group-data-[state=unchecked]/toggle:size-0 group-data-[state=checked]/toggle:fill'));
    const knob = el('span', 'transition-colors radius-circle flex justify-center items-center size-500 data-[state=unchecked]:bg-[var(--color-content-emphasis)] data-[state=checked]:bg-[var(--inverse-content-emphasis)]');
    knob.appendChild(el('span', 'icon icon-filled-check transition-opacity size-500 group-data-[state=unchecked]/toggle:opacity-[0] group-data-[state=checked]/toggle:opacity-[1] group-data-[state=checked]/toggle:[transition-delay:50ms]'));
    btn.appendChild(knob);
    btn.appendChild(el('span', 'motion-safe:transition-[flex-grow] ease-standard-out duration-300 group-data-[state=unchecked]/toggle:fill group-data-[state=checked]/toggle:size-0'));

    const set = (on) => {
      const s = on ? 'checked' : 'unchecked';
      btn.setAttribute('aria-checked', String(on));
      btn.setAttribute('data-state', s);
      btn.value = on ? 'on' : 'off';
      knob.setAttribute('data-state', s);
    };
    set(checked);
    btn.routilitySet = set;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const on = btn.getAttribute('aria-checked') !== 'true';
      set(on);
      onChange(on);
    });
    wrap.appendChild(btn);
    return wrap;
  }

  function select(label, options, value, onChange) {
    const wrap = el('div', 'relative');
    const btn = el('button', 'relative clip group/interactable outline-none foundation-web-input flex items-center justify-between width-full cursor-pointer bg-none stroke-standard radius-medium height-1200 padding-x-large text-body-large stroke-contrast-alpha focus-within:stroke-system-emphasis content-default');
    btn.type = 'button';
    btn.setAttribute('role', 'combobox');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', label);
    btn.appendChild(stateLayer());
    const textWrap = el('div', 'grow-1 text-truncate-split text-align-x-left');
    const inner = el('span');
    inner.style.pointerEvents = 'none';
    const current = el('span', 'foundation-web-menu-item-title text-no-wrap text-truncate-split content-emphasis');
    inner.appendChild(current);
    textWrap.appendChild(inner);
    btn.appendChild(textWrap);
    const chevron = el('span', 'size-600 icon icon-regular-chevron-large-down content-default');
    chevron.setAttribute('aria-hidden', 'true');
    btn.appendChild(chevron);
    wrap.appendChild(btn);

    let selected = value;
    let popover = null;
    const flagImg = (src) => {
      const img = el('img', 'routility-flag');
      img.src = src;
      img.alt = '';
      return img;
    };
    const show = () => {
      const opt = options.find(o => o.value === selected);
      current.textContent = opt.label;
      inner.querySelector('.routility-flag')?.remove();
      if (opt.icon) inner.prepend(flagImg(opt.icon));
    };
    inner.classList.add('routility-select-current');
    show();

    const close = (refocus) => {
      if (!popover) return;
      popover.remove();
      popover = null;
      btn.setAttribute('aria-expanded', 'false');
      document.removeEventListener('mousedown', outside, true);
      document.removeEventListener('keydown', keys, true);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', place);
      if (refocus === true) btn.focus({ preventScroll: true });
    };
    const place = () => {
      if (!popover) return;
      const r = btn.getBoundingClientRect();
      const menu = popover.querySelector('.foundation-web-menu');
      const at = menu ? menu.scrollTop : 0;
      if (menu) menu.style.maxHeight = menu.style.overflowY = '';
      popover.style.cssText = `position: fixed; left: ${r.left}px; top: ${r.bottom + 4}px; min-width: ${r.width}px; width: max-content; max-width: calc(100vw - 16px); z-index: 1050;`;
      const w = popover.offsetWidth;
      if (w > r.width) popover.style.left = Math.max(8, r.right - w) + 'px';
      if (!menu) return;
      const below = innerHeight - r.bottom - 12;
      const above = r.top - 12;
      const up = popover.offsetHeight > below && above > below;
      const extra = popover.offsetHeight - menu.offsetHeight;
      const room = Math.max(120, Math.floor((up ? above : below) - extra));
      if (menu.offsetHeight > room) {
        menu.style.maxHeight = room + 'px';
        menu.style.overflowY = 'auto';
      }
      if (up) popover.style.top = r.top - 4 - popover.offsetHeight + 'px';
      menu.scrollTop = at;
    };
    const outside = (e) => { if (!popover.contains(e.target) && !btn.contains(e.target)) close(); };
    const keys = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close(true);
      } else if (e.key === 'Tab') {
        close(true);
      } else if (/^(ArrowDown|ArrowUp|Home|End)$/.test(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        const list = [...popover.querySelectorAll('[role="option"]')];
        const i = list.indexOf(document.activeElement);
        const n = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : e.key === 'ArrowDown' ? Math.min(list.length - 1, i + 1) : Math.max(0, i - 1);
        list[n].focus();
      }
    };
    const onScroll = (e) => {
      if (!popover || (e.target instanceof Node && popover.contains(e.target))) return;
      const r = btn.getBoundingClientRect();
      if (!btn.isConnected || r.bottom < 0 || r.top > innerHeight) return close();
      place();
    };

    btn.setAttribute('aria-haspopup', 'listbox');
    btn.addEventListener('keydown', (e) => {
      if (popover || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
      e.preventDefault();
      btn.click();
    });
    btn.addEventListener('click', () => {
      if (popover) return close();
      popover = el('div', 'routility-popover');
      place();
      const list = el('div', 'padding-y-small foundation-web-portal-zindex');
      list.setAttribute('role', 'listbox');
      const menu = el('div', 'foundation-web-menu bg-surface-100 stroke-standard stroke-default shadow-transient-high radius-large' + (options.length > 8 ? ' routility-select-long' : ''));
      const group = el('div', 'padding-small');
      group.setAttribute('role', 'group');
      for (const opt of options) {
        const item = el('button', 'relative clip group/interactable focus-visible:outline-focus disabled:outline-none foundation-web-menu-item flex items-center content-default text-truncate-split focus-visible:hover:outline-none cursor-pointer stroke-none bg-none text-align-x-left width-full text-body-large padding-x-large padding-y-medium gap-x-large radius-medium');
        item.type = 'button';
        item.tabIndex = -1;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', String(opt.value === selected));
        item.setAttribute('data-state', opt.value === selected ? 'checked' : 'unchecked');
        item.appendChild(stateLayer());
        if (opt.icon) item.appendChild(flagImg(opt.icon));
        const t = el('div', 'grow-1 text-truncate-split flex flex-col gap-y-xsmall');
        t.appendChild(el('span', 'foundation-web-menu-item-title text-no-wrap text-truncate-split content-emphasis', opt.label));
        item.appendChild(t);
        item.addEventListener('click', () => {
          selected = opt.value;
          show();
          close(true);
          onChange(opt.value);
        });
        group.appendChild(item);
      }
      menu.appendChild(group);
      list.appendChild(menu);
      popover.appendChild(list);
      document.body.appendChild(popover);
      place();
      btn.setAttribute('aria-expanded', 'true');
      document.addEventListener('mousedown', outside, true);
      document.addEventListener('keydown', keys, true);
      window.addEventListener('scroll', onScroll, true);
      window.addEventListener('resize', place);
      const pick = popover.querySelector('[aria-selected="true"]') || popover.querySelector('[role="option"]');
      if (pick) {
        pick.focus({ preventScroll: true });
        menu.scrollTop = pick.offsetTop - (menu.clientHeight - pick.offsetHeight) / 2;
      }
    });
    return wrap;
  }

  function button(label, onClick) {
    const btn = el('button', 'foundation-web-button relative clip group/interactable focus-visible:outline-focus disabled:outline-none cursor-pointer relative flex items-center justify-center stroke-none padding-y-none select-none radius-medium text-label-medium height-1000 padding-x-medium bg-action-standard content-action-standard');
    btn.type = 'button';
    btn.appendChild(stateLayer());
    const outer = el('span', 'flex items-center min-width-0 gap-small');
    const text = el('span', 'padding-y-xsmall text-truncate-end text-no-wrap', label);
    outer.appendChild(text);
    btn.appendChild(outer);
    btn.addEventListener('click', () => onClick(btn, text));
    return btn;
  }

  const EXP_URL = 'https://apis.roblox.com/product-experimentation-platform/v1/projects/1/values';
  let expJob = null;

  function robloxExperiments() {
    if (expJob) return expJob;
    const layers = [...new Set(EXPERIMENTS.filter(x => !x.id.startsWith('guac:')).map(x => x.id.slice(0, x.id.lastIndexOf('|'))))];
    const bundles = [...new Set(EXPERIMENTS.filter(x => x.id.startsWith('guac:')).map(x => x.id.slice(5, x.id.lastIndexOf('|'))))];
    const body = JSON.stringify({ layers: Object.fromEntries(layers.map(l => [l, {}])) });
    const post = (token) => fetch(EXP_URL, { method: 'POST', credentials: 'include', headers: Object.assign({ 'content-type': 'application/json' }, token ? { 'x-csrf-token': token } : {}), body });
    const server = (async () => {
      let r = await post();
      const token = r.status === 403 && r.headers.get('x-csrf-token');
      if (token) r = await post(token);
      const d = r.ok ? await r.json() : null;
      return d && d.layers ? d.layers : null;
    })().catch(() => null);
    const guac = Promise.all(bundles.map(n => fetch('https://apis.roblox.com/guac-v2/v1/bundles/' + n, { credentials: 'include' }).then(r => (r.ok ? r.json() : null)).catch(() => null)));
    expJob = Promise.all([server, guac]).then(([lay, packs]) => {
      const out = new Map();
      for (const x of EXPERIMENTS) {
        const cut = x.id.lastIndexOf('|');
        const key = x.id.slice(cut + 1);
        let src = null;
        if (x.id.startsWith('guac:')) src = packs[bundles.indexOf(x.id.slice(5, cut))];
        else if (lay) src = (lay[x.id.slice(0, cut)] || {}).parameters || {};
        if (src && typeof src === 'object') out.set(x.id, key in src ? src[key] : x.off);
      }
      return out;
    });
    expJob.then(m => { if (!m.size) expJob = null; });
    return expJob;
  }

  function experimentRow(x, settings, save) {
    const mine = () => {
      const o = settings.experiments;
      return o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, x.id) ? o[x.id] : undefined;
    };
    let roblox;
    const sw = toggle(lt(x.title), false, (on) => {
      const next = { ...(settings.experiments && typeof settings.experiments === 'object' ? settings.experiments : {}) };
      const v = on ? x.on : x.off;
      if (roblox !== undefined && v === roblox) delete next[x.id];
      else next[x.id] = v;
      save({ experiments: next });
      draw();
    });
    const tg = sw.querySelector('[role="switch"]');
    const reset = button(lt('Use Roblox’s'), () => {
      const next = { ...(settings.experiments || {}) };
      delete next[x.id];
      save({ experiments: next });
      draw();
    });
    reset.classList.add('routility-exp-reset');
    const side = el('div', 'flex items-center gap-medium');
    side.append(reset, sw);
    const r = row(lt(x.title), lt(x.desc), side, true);
    r.classList.add('routility-set-row', 'routility-exp-row');
    r.dataset.key = 'exp:' + x.id;
    const status = el('p', 'text-body-small content-muted margin-none routility-exp-status');
    r.description.after(status);
    const draw = () => {
      const pick = mine();
      const isOn = (v) => v === x.on;
      const now = pick !== undefined ? pick : roblox;
      if (tg && tg.routilitySet) tg.routilitySet(now !== undefined && isOn(now));
      reset.hidden = pick === undefined;
      if (roblox === undefined) status.textContent = pick === undefined ? lt('Checking what Roblox gives you…') : lt('You picked this one.');
      else if (pick === undefined) status.textContent = isOn(roblox) ? lt('Roblox has this on for you.') : lt('Roblox has this off for you.');
      else status.textContent = isOn(roblox) ? lt('Roblox has this on for you. You turned it off.') : lt('Roblox has this off for you. You turned it on.');
    };
    draw();
    robloxExperiments().then(m => {
      if (!m.has(x.id)) {
        if (roblox === undefined) status.textContent = lt('Couldn’t check what Roblox gives you. Reload to try again.');
        return;
      }
      roblox = m.get(x.id);
      draw();
    });
    return r;
  }

  function discordRows(def, card) {
    const KINDS = [['inbound', LT('Trade Received')], ['outbound', LT('Trade Sent')], ['completed', LT('Trade Completed')], ['declined', LT('Trade Declined')], ['limiteds', LT('New Roblox Limiteds')], ['ugc', LT('New UGC Limiteds')], ['alerts', LT('Price Alerts')]];
    const ask = (msg) => new Promise(r => chrome.runtime.sendMessage(msg, (res) => { void chrome.runtime.lastError; r(res || null); }));
    const box = el('div', 'routility-hook');
    box.dataset.key = 'discordHook';
    card.appendChild(box);
    let note = '';
    let bad = false;
    let testKind = 'inbound';
    const field = (placeholder, type) => {
      const wrap = el('label', 'foundation-web-input flex items-center relative clip stroke-standard bg-none height-1000 radius-medium padding-x-medium gap-x-small stroke-contrast-alpha focus-within:stroke-system-emphasis routility-hook-field');
      const input = el('input', 'width-full min-width-0 padding-none bg-none stroke-none outline-none content-emphasis text-body-medium');
      input.type = type || 'text';
      input.placeholder = placeholder;
      input.autocomplete = 'off';
      input.spellcheck = false;
      wrap.appendChild(input);
      wrap.input = input;
      return wrap;
    };
    const chips = (state, onFlip) => {
      const list = el('div', 'routility-hook-chips');
      for (const [k, label] of KINDS) {
        const b = button(lt(label), () => {
          const on = !b.classList.contains('routility-hook-on');
          b.classList.toggle('routility-hook-on', on);
          b.classList.toggle('bg-action-emphasis', on);
          b.classList.toggle('content-action-emphasis', on);
          b.classList.toggle('bg-action-standard', !on);
          b.classList.toggle('content-action-standard', !on);
          b.setAttribute('aria-pressed', String(on));
          onFlip(k, on);
        });
        const on = !!state[k];
        b.classList.toggle('routility-hook-on', on);
        b.classList.toggle('bg-action-emphasis', on);
        b.classList.toggle('content-action-emphasis', on);
        b.classList.toggle('bg-action-standard', !on);
        b.classList.toggle('content-action-standard', !on);
        b.setAttribute('aria-pressed', String(on));
        list.appendChild(b);
      }
      return list;
    };
    const line = (title, desc, control, compact) => {
      const r = row(title, desc, control, compact);
      r.classList.add('routility-set-row');
      return r;
    };
    const draw = async () => {
      const h = await ask({ type: 'hookGet' });
      box.textContent = '';
      if (!h) return;
      const controls = el('div', 'routility-hook-controls');
      if (h.saved) {
        const remove = button(lt('Remove'), async () => {
          await ask({ type: 'hookSet', patch: { url: '' } });
          note = '';
          bad = false;
          draw();
        });
        controls.append(remove);
      } else {
        const input = field('https://discord.com/api/webhooks/…', 'password');
        const save = button(lt('Save'), async (btn, text) => {
          const url = input.input.value.trim();
          if (!url) return;
          btn.disabled = true;
          text.textContent = lt('Saving…');
          const r = await ask({ type: 'hookSet', patch: { url } });
          note = r && r.ok ? '' : ((r && r.error) || lt('Couldn’t save it. Try again.'));
          bad = !!note;
          draw();
        });
        input.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') save.click(); });
        controls.append(input, save);
      }
      const main = line(lt(def.title), bad && note ? note : h.saved ? lt('Saved, ending in {tail}', { tail: h.tail }) : lt(def.desc), controls);
      if (bad && note) main.description.classList.add('routility-hook-bad');
      box.appendChild(main);
      if (!h.saved) return;
      box.appendChild(line(lt('Send to Discord'), lt('Pick which notifications post to Discord.'), chips(h.on, (k, v) => ask({ type: 'hookSet', patch: { on: { [k]: v } } }))));
      const tester = el('div', 'routility-hook-controls');
      const test = button(lt('Send Test'), async (btn, text) => {
        btn.disabled = true;
        text.textContent = lt('Sending…');
        let sample = null;
        if (testKind === 'limiteds') {
          try {
            const res = await fetch('https://catalog.roblox.com/v2/search/items/details?Category=1&CreatorName=Roblox&CreatorType=User&SalesTypeFilter=2&SortType=3&Limit=10&IncludeNotForSale=true', { credentials: 'include' });
            const x = res.ok ? ((await res.json()).data || [])[0] : null;
            if (x) sample = { id: x.id, name: x.name, price: x.price, totalQuantity: x.totalQuantity };
          } catch {}
        }
        const r = await ask({ type: 'hookTest', kind: testKind, sample });
        btn.disabled = false;
        const err = r && r.ok ? '' : ((r && r.error) || lt('Couldn’t send it. Try again.'));
        text.textContent = err ? lt('Send Test') : lt('Sent');
        testRow.description.textContent = err || lt('Sends a sample of the message you pick to your webhook.');
        testRow.description.classList.toggle('routility-hook-bad', !!err);
        if (!err) setTimeout(() => { if (text.isConnected) text.textContent = lt('Send Test'); }, 2000);
      });
      tester.append(select(lt('Test a Message'), KINDS.map(([k, label]) => ({ value: k, label: lt(label) })), testKind, (v) => { testKind = v; }), test);
      const testRow = line(lt('Test a Message'), lt('Sends a sample of the message you pick to your webhook.'), tester);
      box.appendChild(testRow);
      const who = el('div', 'routility-hook-controls');
      const id = field(h.ping === 'role' ? lt('Role ID') : lt('Your Discord user ID'));
      id.input.inputMode = 'numeric';
      id.input.value = h.pingId || '';
      id.hidden = h.ping !== 'me' && h.ping !== 'role';
      id.input.addEventListener('change', () => ask({ type: 'hookSet', patch: { pingId: id.input.value } }));
      who.append(select(lt('Ping in Discord'), [{ value: 'none', label: lt('Nobody') }, { value: 'me', label: lt('You') }, { value: 'role', label: lt('A Role') }, { value: 'here', label: '@here' }, { value: 'everyone', label: '@everyone' }], h.ping, async (v) => {
        await ask({ type: 'hookSet', patch: { ping: v } });
        draw();
      }), id);
      box.appendChild(line(lt('Ping in Discord'), lt('Who gets pinged when a message posts. For yourself or a role, paste the ID from Discord with Developer Mode on.'), who));
      if (h.ping !== 'none') box.appendChild(line(lt('Ping For'), lt('Which messages ping. The rest post quietly.'), chips(h.pingFor, (k, v) => ask({ type: 'hookSet', patch: { pingFor: { [k]: v } } }))));
    };
    draw();
  }

  function twin(btn, other) {
    const outer = btn.querySelector(':scope > span.flex');
    if (!outer) return btn;
    const ghost = el('span', 'padding-y-xsmall text-no-wrap routility-twin-ghost', other);
    ghost.setAttribute('aria-hidden', 'true');
    outer.classList.add('routility-twin');
    outer.appendChild(ghost);
    return btn;
  }

  function header(text, intro) {
    const head = el('div', 'settings-v2-header routility-set-head');
    head.appendChild(el('h2', 'text-heading-medium content-emphasis margin-none', text));
    if (intro) head.appendChild(el('p', 'text-body-medium content-muted margin-none routility-set-intro', intro));
    return head;
  }

  function h(tag, cls, kids, style) {
    const n = el(tag, cls);
    if (typeof kids === 'string') n.textContent = kids;
    else if (kids) for (const k of kids) if (k) n.appendChild(typeof k === 'string' ? document.createTextNode(k) : k);
    if (style) Object.assign(n.style, style);
    return n;
  }

  const around = (str, key, node) => {
    const [a, b] = str.split(key);
    return [a, node, b || ''];
  };

  const SVG = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5" fill="currentColor"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3.5" width="18" height="17" rx="3"/><path d="M9 3.5v17M12.5 9h5M12.5 13h5"/></svg>',
    person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.9-4 3.8-6 7.5-6s6.6 2 7.5 6"/></svg>',
    people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17.5 14.5c2 .4 3.4 2 4 4.5"/></svg>',
    avatar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8" y="2.5" width="8" height="7" rx="1.5"/><path d="M6 11.5h12v6H6zM8 17.5v4M16 17.5v4"/></svg>',
    game: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r="1" fill="currentColor"/><circle cx="17.5" cy="13.5" r="1" fill="currentColor"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/></svg>',
    forum: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M17 8h3a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-1v3l-4-3h-4a2 2 0 0 1-2-2v-1"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    create: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5l4 4"/><path d="M4 20l9.5-9.5"/><path d="M12.5 3.5l3-1 6 6-1 3-3 1-6-6z"/><path d="M3 21l2-2"/></svg>',
    calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/><path d="M8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M10 4.5Q11 12 18.5 13Q11 14 10 21.5Q9 14 1.5 13Q9 12 10 4.5Z"/><path d="M18.5 2.5Q19 5 21.5 5.5Q19 6 18.5 8.5Q18 6 15.5 5.5Q18 5 18.5 2.5Z"/></svg>',
  };

  const CAT_SVG = {
    themes: '<svg viewBox="0 0 24 24"><path d="M12 2.8c-5.2 0-9.4 3.9-9.4 8.9 0 4.6 3.7 8.7 8.2 8.7 1.2 0 2-.8 2-1.9 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.9-1.8h2.2c2.9 0 5.3-2.3 5.3-5.2 0-3.9-4-6.1-9.2-6.1z" fill="currentColor"/><circle cx="7.4" cy="11.2" r="1.5" fill="var(--rt-cat-cut)"/><circle cx="10.2" cy="7.2" r="1.5" fill="var(--rt-cat-cut)"/><circle cx="14.8" cy="7.2" r="1.5" fill="var(--rt-cat-cut)"/><circle cx="17.6" cy="11" r="1.5" fill="var(--rt-cat-cut)"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M5.2 3.6h13.6c1.5 0 2.6 1.1 2.6 2.6v8.4c0 1.5-1.1 2.6-2.6 2.6h-6.6l-4.6 3.6c-.6.5-1.4 0-1.4-.7v-2.9h-1c-1.5 0-2.6-1.1-2.6-2.6V6.2c0-1.5 1.1-2.6 2.6-2.6z" fill="currentColor"/><circle cx="8.2" cy="10.4" r="1.4" fill="var(--rt-cat-cut)"/><circle cx="12" cy="10.4" r="1.4" fill="var(--rt-cat-cut)"/><circle cx="15.8" cy="10.4" r="1.4" fill="var(--rt-cat-cut)"/></svg>',
    streamer: '<svg viewBox="0 0 24 24"><path d="M12 5.2c-5 0-8.6 4.2-9.8 6-.3.5-.3 1.1 0 1.6 1.2 1.8 4.8 6 9.8 6s8.6-4.2 9.8-6c.3-.5.3-1.1 0-1.6-1.2-1.8-4.8-6-9.8-6z" fill="currentColor"/><circle cx="12" cy="12" r="3.6" fill="var(--rt-cat-cut)"/><path d="M4 20.4 20.4 4" stroke="var(--rt-cat-cut)" stroke-width="4.4" stroke-linecap="round"/><path d="M4 20.4 20.4 4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    robux: '<svg viewBox="0 0 23.5 24"><path d="M19.78 4.897A4.369 4.369 0 0122 8.69v6.62a4.37 4.37 0 01-2.22 3.792l-5.812 3.311a4.487 4.487 0 01-4.437 0l-5.813-3.31A4.37 4.37 0 011.5 15.31V8.69c0-1.565.846-3.011 2.218-3.793l5.813-3.31a4.487 4.487 0 014.437 0l5.813 3.31zM10.31 3.09L4.648 6.313a2.836 2.836 0 00-1.44 2.463v6.448c0 1.015.548 1.954 1.44 2.463l5.66 3.223c.892.508 1.99.508 2.882 0l5.66-3.223a2.838 2.838 0 001.442-2.463V8.776c0-1.017-.55-1.955-1.441-2.463L13.19 3.09a2.914 2.914 0 00-2.882 0zm2.624 1.801l4.466 2.543a2.33 2.33 0 011.184 2.024v5.087a2.33 2.33 0 01-1.184 2.023l-4.466 2.544a2.394 2.394 0 01-2.367 0L6.1 16.568a2.33 2.33 0 01-1.183-2.023V9.458c0-.835.451-1.606 1.183-2.024l4.466-2.543a2.394 2.394 0 012.367 0zM9.188 14.53h5.124V9.473H9.189v5.057z" fill="currentColor" fill-rule="evenodd"/></svg>',
    badges: '<svg viewBox="0 0 24 24"><path d="M7.4 13.6 5 21.2c-.2.6.4 1.1 1 .9l3-1.2 1.8 2.6c.4.5 1.2.4 1.4-.2l1.2-4z" fill="currentColor" opacity="0.6"/><path d="M16.6 13.6l2.4 7.6c.2.6-.4 1.1-1 .9l-3-1.2-1.8 2.6c-.4.5-1.2.4-1.4-.2l-1.2-4z" fill="currentColor" opacity="0.6"/><circle cx="12" cy="9.4" r="7" fill="currentColor"/><path d="M12 5.6l1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4z" fill="var(--rt-cat-cut)"/></svg>',
    classic: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 2.8a9.2 9.2 0 1 1 0 18.4 9.2 9.2 0 0 1 0-18.4zM11 7v5.6l4.2 2.5 1-1.6-3.2-1.9V7z" fill="currentColor"/></svg>',
    account: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 2.4 4.6 5.3c-.6.2-1 .8-1 1.4v4.7c0 4.6 3.2 8.6 7.8 9.9.4.1.8.1 1.2 0 4.6-1.3 7.8-5.3 7.8-9.9V6.7c0-.6-.4-1.2-1-1.4zm-1.1 12.4-3-3 1.4-1.4 1.6 1.6 4.2-4.2 1.4 1.4z" fill="currentColor"/></svg>',
    inventory: '<svg viewBox="0 0 24 24"><path d="M9 6.8V5.2c0-1 .8-1.8 1.8-1.8h2.4c1 0 1.8.8 1.8 1.8v1.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path fill-rule="evenodd" d="M7 6.8h10a3.4 3.4 0 0 1 3.4 3.4v8.4c0 1.3-1.1 2.4-2.4 2.4H6c-1.3 0-2.4-1.1-2.4-2.4v-8.4A3.4 3.4 0 0 1 7 6.8zm2 6.2v1.8h6V13z" fill="currentColor"/></svg>',
    browsing: '<svg viewBox="0 0 24 24"><rect x="3.5" y="6.2" width="17" height="4" rx="2" fill="currentColor" opacity="0.55"/><circle cx="15.5" cy="8.2" r="3.3" fill="currentColor"/><rect x="3.5" y="13.8" width="17" height="4" rx="2" fill="currentColor" opacity="0.55"/><circle cx="8.5" cy="15.8" r="3.3" fill="currentColor"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="5.6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M15 15l4.6 4.6" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3.2" fill="currentColor"/><rect x="10" y="7" width="8" height="2.2" rx="1.1" fill="var(--rt-cat-cut)"/><rect x="10" y="11" width="8" height="2.2" rx="1.1" fill="var(--rt-cat-cut)"/><rect x="10" y="15" width="5.5" height="2.2" rx="1.1" fill="var(--rt-cat-cut)"/><rect x="5.6" y="6.6" width="2.2" height="10.8" rx="1.1" fill="var(--rt-cat-cut)"/></svg>',
    notifications: '<svg viewBox="0 0 24 24"><path d="M12 3.2c-3.6 0-6 2.7-6 6.2v3.6L4.4 16c-.4.8.1 1.6 1 1.6h13.2c.9 0 1.4-.8 1-1.6L18 13V9.4c0-3.5-2.4-6.2-6-6.2z" fill="currentColor"/><path d="M9.4 19.2a2.7 2.7 0 0 0 5.2 0z" fill="currentColor"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M12 3.4 3 10.6c-.6.5-.2 1.4.5 1.4H5v7.2c0 .7.5 1.2 1.2 1.2h11.6c.7 0 1.2-.5 1.2-1.2V12h1.5c.7 0 1.1-.9.5-1.4z" fill="currentColor"/><rect x="10" y="14" width="4" height="6.4" rx="1" fill="var(--rt-cat-cut)"/></svg>',
    profiles: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.2" r="4.3" fill="currentColor"/><path d="M4 20.2c0-4.2 3.6-6.8 8-6.8s8 2.6 8 6.8z" fill="currentColor"/></svg>',
    friends: '<svg viewBox="0 0 24 24"><circle cx="15.6" cy="8.4" r="3.4" fill="currentColor" opacity="0.6"/><path d="M12.6 19.8c.4-3.4 1.6-5.6 4.4-5.6 2.6 0 4.6 2 4.6 5.6z" fill="currentColor" opacity="0.6"/><circle cx="8.8" cy="8" r="3.9" fill="currentColor"/><path d="M2.4 20.2c0-3.9 2.9-6.2 6.4-6.2s6.4 2.3 6.4 6.2z" fill="currentColor"/></svg>',
    games: '<svg viewBox="0 0 24 24"><path d="M7.6 6.6h8.8c2.6 0 4.1 1.6 4.6 4l.9 5.1c.5 2.6-2.3 4-4 2l-1.8-2H7.9l-1.8 2c-1.7 2-4.5.6-4-2l.9-5.1c.5-2.4 2-4 4.6-4z" fill="currentColor"/><path d="M7.8 9.4v4.2M5.7 11.5h4.2" stroke="var(--rt-cat-cut)" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="10.3" r="1.2" fill="var(--rt-cat-cut)"/><circle cx="18" cy="12.5" r="1.2" fill="var(--rt-cat-cut)"/></svg>',
    avatar: '<svg viewBox="0 0 24 24"><rect x="8.6" y="2.6" width="6.8" height="5.8" rx="1.4" fill="currentColor"/><rect x="7.6" y="9.2" width="8.8" height="6.4" rx="1" fill="currentColor"/><rect x="3.8" y="9.2" width="3.2" height="6.4" rx="1" fill="currentColor" opacity="0.7"/><rect x="17" y="9.2" width="3.2" height="6.4" rx="1" fill="currentColor" opacity="0.7"/><rect x="7.6" y="16.2" width="4.1" height="5.2" rx="1" fill="currentColor" opacity="0.85"/><rect x="12.3" y="16.2" width="4.1" height="5.2" rx="1" fill="currentColor" opacity="0.85"/></svg>',
    items: '<svg viewBox="0 0 24 24"><path d="M7.4 5.2c0-.8.6-1.4 1.4-1.4h6.4c.8 0 1.4.6 1.4 1.4v9.8H7.4z" fill="currentColor"/><rect x="7.4" y="12" width="9.2" height="2.6" fill="var(--rt-cat-cut)"/><path d="M2.6 16.4c0-.8.7-1.4 1.6-1.4h15.6c.9 0 1.6.6 1.6 1.4 0 2-3.6 3.6-9.4 3.6S2.6 18.4 2.6 16.4z" fill="currentColor"/></svg>',
    trading: '<svg viewBox="0 0 24 24"><path d="M4 8.5h13.5M14 4.6l3.9 3.9L14 12.4" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 15.5H6.5M10 11.6l-3.9 3.9 3.9 3.9" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/></svg>',
    calculator: '<svg viewBox="0 0 24 24"><rect x="4.6" y="2.6" width="14.8" height="18.8" rx="3" fill="currentColor"/><rect x="7.2" y="5.2" width="9.6" height="3.8" rx="1" fill="var(--rt-cat-cut)"/><g fill="var(--rt-cat-cut)"><circle cx="8.4" cy="12.4" r="1.25"/><circle cx="12" cy="12.4" r="1.25"/><circle cx="15.6" cy="12.4" r="1.25"/><circle cx="8.4" cy="16.4" r="1.25"/><circle cx="12" cy="16.4" r="1.25"/><circle cx="15.6" cy="16.4" r="1.25"/></g></svg>',
    communities: '<svg viewBox="0 0 24 24"><circle cx="5.6" cy="9.4" r="2.6" fill="currentColor" opacity="0.6"/><circle cx="18.4" cy="9.4" r="2.6" fill="currentColor" opacity="0.6"/><path d="M1.6 18.6c.2-2.8 1.7-4.4 4-4.4 1.4 0 2.4.5 3 1.4M22.4 18.6c-.2-2.8-1.7-4.4-4-4.4-1.4 0-2.4.5-3 1.4" fill="currentColor" opacity="0.6"/><circle cx="12" cy="8" r="3.6" fill="currentColor"/><path d="M5.8 20.2c0-3.8 2.7-6.2 6.2-6.2s6.2 2.4 6.2 6.2z" fill="currentColor"/></svg>',
    forum: '<svg viewBox="0 0 24 24"><path d="M9.6 9.8h9.6c1.2 0 2.2 1 2.2 2.2v5c0 1.2-1 2.2-2.2 2.2h-.8v2.4l-3-2.4H9.6c-1.2 0-2.2-1-2.2-2.2v-5c0-1.2 1-2.2 2.2-2.2z" fill="currentColor" opacity="0.6"/><path d="M4.8 3.2h10c1.3 0 2.4 1.1 2.4 2.4v5.4c0 1.3-1.1 2.4-2.4 2.4H8.6l-3.4 2.7v-2.7h-.4c-1.3 0-2.4-1.1-2.4-2.4V5.6c0-1.3 1.1-2.4 2.4-2.4z" fill="currentColor"/><rect x="5.6" y="6.6" width="8.4" height="1.8" rx="0.9" fill="var(--rt-cat-cut)"/><rect x="5.6" y="9.6" width="5.4" height="1.8" rx="0.9" fill="var(--rt-cat-cut)"/></svg>',
    create: '<svg viewBox="0 0 24 24"><path d="M12 2.8 20.4 7.4 12 12 3.6 7.4z" fill="currentColor"/><path d="M3.6 8.6 11.4 12.9v8.6L3.6 17.1z" fill="currentColor" opacity="0.72"/><path d="M20.4 8.6 12.6 12.9v8.6l7.8-4.4z" fill="currentColor" opacity="0.48"/></svg>',
    fun: '<svg viewBox="0 0 24 24"><path d="M10 4.2Q11.2 11.8 18.8 13Q11.2 14.2 10 21.8Q8.8 14.2 1.2 13Q8.8 11.8 10 4.2Z" fill="currentColor"/><path d="M18.6 1.8Q19.2 4.8 22.2 5.4Q19.2 6 18.6 9Q18 6 15 5.4Q18 4.8 18.6 1.8Z" fill="currentColor" opacity="0.6"/><circle cx="4.6" cy="5" r="1.4" fill="currentColor" opacity="0.6"/></svg>',
  };

  const GROUP_ICONS = { Browsing: 'magnifying-glass', Appearance: 'paint-brush', Social: 'two-people', Games: 'controller', Marketplace: 'building-store', Account: 'shield-check' };

  function icon(name, cls) {
    const s = el('span', 'routility-set-svg ' + (cls || ''));
    s.innerHTML = SVG[name];
    s.setAttribute('aria-hidden', 'true');
    return s;
  }

  const LOGO = chrome.runtime.getURL('assets/icons/logo.png');
  const BOT_PIC = chrome.runtime.getURL('assets/icons/bot.webp');
  const botFace = () => { const i = el('img', 'rt-m-botface'); i.src = BOT_PIC; i.alt = ''; return i; };
  const line = (w, cls) => h('span', 'rt-m-line' + (cls ? ' ' + cls : ''), null, { width: w + 'px' });
  const logoImg = () => {
    const i = el('img', 'rt-m-logo');
    i.src = LOGO;
    i.alt = '';
    return i;
  };
  const usd = (t, cls) => h('span', 'rt-m-usd' + (cls ? ' ' + cls : ''), [logoImg(), t]);
  const rb = (t, cls) => h('span', 'rt-m-rb' + (cls ? ' ' + cls : ''), [el('span', 'icon-robux-16x16 rt-m-robux'), t]);
  const pill = (t, kind) => h('span', 'rt-m-pill' + (kind ? ' rt-m-' + kind : ''), t);
  const gemIcons = (item) => ((window.RoUtilityUI && window.RoUtilityUI.tagIcons) || (() => []))(item).map((n) => {
    n.classList.add('rt-m-gem');
    return n;
  });
  const circle = (size, cls) => h('span', 'rt-m-circle' + (cls ? ' ' + cls : ''), null, { width: size + 'px', height: size + 'px' });
  const tile = (size, kids, cls) => h('span', 'rt-m-tile' + (cls ? ' ' + cls : ''), kids, { width: size + 'px', height: size + 'px' });
  const r = (kids, cls) => h('div', 'rt-m-row' + (cls ? ' ' + cls : ''), kids);
  const c = (kids, cls) => h('div', 'rt-m-col' + (cls ? ' ' + cls : ''), kids);
  const strong = (t) => h('span', 'rt-m-strong', t);
  const muted = (t) => h('span', 'rt-m-muted', t);
  const field = (t, focus) => h('div', 'rt-m-field' + (focus ? ' rt-m-focus' : ''), [icon('search', 'rt-m-glass'), h('span', null, t)]);
  const verified = () => icon('check', 'rt-m-verified');
  const U = { shayph: '201084480', roblox: '1', cv: '73072929', linkmon: '2207291', builderman: '156', shedletsky: '261', luke: '80254', telamon: '13645', merely: '13416513' };
  const G = { adoptMe: '383310974', brookhaven: '1686885941', bloxFruits: '994732206', tds: '1176784616', mm2: '66654135', jailbreak: '245662005', pizza: '47545', nds: '65241' };
  const GR = { roblox: '1200769', interns: '2868472', videoStars: '4199740' };
  const A = { empyreus: '21070012', frigidus: '48545806', fedora: '1285307', valk: '1365767', stv: '1180433861', v3000: '74214775' };
  const KNOWN = {
    [A.empyreus]: { usd: 700000, rap: 13577229 },
    [A.frigidus]: { usd: 500000, rap: 28059680 },
    [A.fedora]: { usd: 8300, rap: 3242116, demand: 'High' },
    [A.valk]: { usd: 864, rap: 254169 },
    [A.stv]: { usd: 25000, rap: 2580879 },
    [A.v3000]: { usd: 32.2, rap: 13417 },
  };

  const FIAT_SYMBOLS = { USD: '$', EUR: '€', GBP: '£', CAD: 'C$', AUD: 'A$', JPY: '¥', CNY: '¥', KRW: '₩', INR: '₹', BRL: 'R$', MXN: 'MX$', TRY: '₺', CHF: 'CHF\u00a0', SGD: 'S$', HKD: 'HK$' };
  const fiat = { settings: null, rates: null };
  try {
    const early = JSON.parse(localStorage.getItem('routilityEarly')) || {};
    fiat.settings = early.routilitySettings || null;
    fiat.rates = (early.routilityFiatRates || {}).rates || null;
  } catch {}

  function fxOf(code) {
    return !code || code === 'USD' ? 1 : Number(fiat.rates && fiat.rates[code]) || 0;
  }

  function cashNow() {
    const want = fiat.settings && FIAT_SYMBOLS[fiat.settings.currency] ? fiat.settings.currency : 'USD';
    const rate = fxOf(want);
    return rate > 0 ? { code: want, symbol: FIAT_SYMBOLS[want], rate } : { code: 'USD', symbol: '$', rate: 1 };
  }

  function money(v) {
    const c = cashNow();
    const n = Number(v) * c.rate;
    if (!(n > 0)) return c.symbol + '0';
    const cents = n < 100 && c.code !== 'JPY' && c.code !== 'KRW';
    return c.symbol + n.toLocaleString('en-US', cents ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 });
  }

  const sumOf = (ids, field, data) => ids.split(',').reduce((n, id) => n + ((data[id] || KNOWN[id] || {})[field] || 0), 0);
  const poster = (focus) => {
    const stat = {
      joined: () => h('div', null, [h('b', null, lt('Joined:') + ' '), '06 May 2022']),
      posts: () => h('div', null, [h('b', null, lt('Total Posts:') + ' '), '1,284']),
      value: () => h('span', 'rt-m-poster-pill rt-m-poster-usd', [logoImg(), money(12400)]),
      rap: () => h('span', 'rt-m-poster-pill rt-m-poster-rap', [el('span', 'icon-robux-16x16 rt-m-robux'), '30,749,100']),
      group: () => h('div', 'rt-m-poster-link', 'Limited Traders'),
    }[focus]();
    const who = h('div', 'rt-m-poster-who', [h('span', 'rt-m-poster-online'), h('span', 'rt-m-poster-name', 'Builderman')]);
    return h('div', 'rt-m-poster', [who, stat]);
  };

  const face = (id, size) => {
    const n = circle(size);
    n.dataset.rtUser = id;
    return n;
  };
  const thumb = (id, size, kids, cls) => {
    const n = tile(size, kids, cls);
    n.dataset.rtAsset = id;
    return n;
  };
  const game = (id, size, kids, cls) => {
    const n = tile(size, kids, cls);
    n.dataset.rtGame = id;
    return n;
  };
  const communityIcon = (id, size) => {
    const n = tile(size, null, 'rt-m-group');
    n.dataset.rtGroup = id;
    return n;
  };
  const liveUsd = (ids, cls) => {
    const t = h('span', null, money(sumOf(ids, 'usd', {})));
    t.dataset.rtUsd = ids;
    return h('span', 'rt-m-usd' + (cls ? ' ' + cls : ''), [logoImg(), t]);
  };
  const liveRap = (ids, cls) => {
    const t = h('span', null, sumOf(ids, 'rap', {}).toLocaleString('en-US'));
    t.dataset.rtRap = ids;
    return h('span', 'rt-m-rb' + (cls ? ' ' + cls : ''), [el('span', 'icon-robux-16x16 rt-m-robux'), t]);
  };
  const liveValue = (ids, cls) => {
    const t = h('span', null, sumOf(ids, 'rap', {}).toLocaleString('en-US'));
    t.dataset.rtValue = ids;
    return h('span', 'rt-m-rb rt-m-strong' + (cls ? ' ' + cls : ''), [logoImg(), t]);
  };
  const sample = (kid, label) => r([thumb(A.valk, 40), c([strong('Valkyrie Helm'), r([kid, muted(label)])])]);
  const notice = (title, line, pic) => h('div', 'rt-m-card', [r([h('span', 'rt-m-tiny rt-m-strong', 'RoUtility'), muted(lt('now'))], 'rt-m-spread'), strong(title), r([pic, muted(line)])]);
  const g = (kids, cols, cls) => h('div', 'rt-m-grid' + (cls ? ' ' + cls : ''), kids, { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` });
  const cell = (kids) => h('div', 'rt-m-cell', kids);
  const person = (id, name, handle, extra) => r([face(id, 28), c([r([strong(name), extra]), muted(handle)])]);
  const flag = (code) => {
    const i = el('img', 'rt-m-flag');
    i.src = chrome.runtime.getURL(`assets/flags/${code}.svg`);
    i.alt = '';
    return i;
  };
  const stat = (value, label) => h('div', 'rt-m-stat', [strong(value), h('span', 'rt-m-tiny rt-m-muted', label)]);
  const fontCell = (family, label) => c([h('span', 'rt-m-big rt-m-font', 'Aa', { fontFamily: family }), h('span', 'rt-m-tiny rt-m-muted', label)], 'rt-m-center');

  const MOCKS = {
    showUsd: () => sample(liveUsd(A.valk, 'rt-m-strong'), lt('Price')),
    showValues: () => sample(liveValue(A.valk), lt('Value')),
    showRap: () => sample(liveRap(A.valk, 'rt-m-strong'), 'RAP'),
    itemPrices: () => r([thumb(A.fedora, 46), c([strong('Sparkle Time Fedora'), r([liveRap(A.fedora), liveUsd(A.fedora)]), r([pill(lt('High demand'), 'up'), pill(lt('Raising'))])])]),
    marketplaceValues: () => g([A.empyreus, A.fedora, A.valk].map(id => cell([thumb(id, 36), liveUsd(id, 'rt-m-tiny')])), 3, 'rt-m-full'),
    usdChart: () => {
      const box = c([r([pill('Robux'), pill(cashNow().code, 'active')])]);
      const chart = h('span', 'rt-m-chart');
      chart.innerHTML = '<svg viewBox="0 0 180 34" preserveAspectRatio="none"><path d="M0 28 L20 24 L40 26 L60 18 L80 20 L100 12 L120 15 L140 8 L160 10 L180 4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
      box.appendChild(chart);
      return box;
    },
    resellerDeals: () => c([r([face(U.cv, 18), rb('224,000'), pill(lt('{pct} under RAP', { pct: '12%' }), 'up')]), r([face(U.linkmon, 18), rb('274,500'), pill(lt('{pct} over RAP', { pct: '8%' }), 'down')])]),
    owners: () => c([r([pill(lt('Resellers')), pill(lt('Owners'), 'active')]), r([face(U.linkmon, 18), face(U.cv, 18), face(U.roblox, 18), pill(lt('Hoards'))])]),
    tradeValues: () => {
      const give = `${A.valk},${A.v3000}`;
      const get = A.stv;
      const diff = h('span', 'rt-m-pill rt-m-up');
      diff.dataset.rtDiff = `${give}|${get}`;
      diff.textContent = '+' + money(sumOf(get, 'usd', {}) - sumOf(give, 'usd', {}));
      return r([c([r([thumb(A.valk, 26), thumb(A.v3000, 26)]), liveUsd(give, 'rt-m-tiny')]), h('span', 'rt-m-arrow', '⇄'), c([r([thumb(A.stv, 26)]), liveUsd(get, 'rt-m-tiny')]), diff], 'rt-m-spread');
    },
    randomGame: () => c([r([strong(lt('Charts')), h('span', 'rt-m-pill', lt('Random Experience'))], 'rt-m-spread'), r([game(G.adoptMe, 34), game(G.bloxFruits, 34, null, 'rt-m-pick'), game(G.mm2, 34), game(G.brookhaven, 34)])], 'rt-m-w190'),
    privateServerToggle: () => c([r([strong(lt('Your private servers')), h('span', 'rt-m-pill', lt('Show'))], 'rt-m-spread'), r([strong(lt('Other Servers'))], 'rt-m-spread'), r([h('span', 'rt-m-stack', [face(U.builderman, 22), face(U.shedletsky, 22), face(U.telamon, 22)]), muted(lt('{n} of {max}', { n: 3, max: 12 })), pill(lt('Join'))], 'rt-m-spread')], 'rt-m-w190'),
    badgeStats: () => c([r([muted(lt('Rarity')), strong(lt('{pct} (Insane)', { pct: '0.3%' }))], 'rt-m-spread'), r([muted(lt('Won Yesterday')), strong('1,204')], 'rt-m-spread'), r([muted(lt('Won Ever')), strong('2,481,930')], 'rt-m-spread')], 'rt-m-w190'),
    messageTools: () => c([r([strong(lt('Messages')), muted(ltn(12, '{n} unread', '{n} unread'))]), r([pill(lt('Mark All as Read'), 'active'), pill(lt('Archive All Read'))])], 'rt-m-w190 rt-m-gap2'),
    catalogSmartSearch: () => r([h('span', 'rt-m-pill', 'RSTF'), muted(lt('Red Sparkle Time Fedora first'))]),
    catalogRecent: () => c([strong(lt('Recently Updated')), h('span', 'rt-m-tiny', lt('Went limited, {time}', { time: ltn(2, '{n} day ago', '{n} days ago') }), { color: '#00b06f' })]),
    catalogRobloxOnly: () => r([h('span', 'rt-m-pill', lt('By Roblox')), muted(lt('on every search'))]),
    studioStatus: () => r([h('span', 'rt-m-pill', lt('In Studio')), muted(lt('instead of Online'))]),
    playRegionTag: () => r([h('span', 'rt-m-pill', lt('Roblox picks')), muted(lt('under Play'))]),
    subplacePicker: () => c([r([strong(lt('Server Regions')), pill(lt('Main place') + ' ▾')], 'rt-m-spread'), r([pill('Epic Minigames (Large)', 'active')]), r([pill(lt('Join')), muted(ltn(3, '{n} server', '{n} servers'))])], 'rt-m-w190'),
    quickSettings: () => c([muted(lt('Quick Settings')), r([h('span', 'rt-m-tiny rt-m-strong', lt('Joins')), pill(lt('Friends'), 'active')], 'rt-m-spread'), r([h('span', 'rt-m-tiny rt-m-strong', lt('Online Status')), pill(lt('No One'))], 'rt-m-spread')], 'rt-m-w190 rt-m-gap2'),
    contextCopy: () => c([h('span', 'rt-m-pill', lt('Open link in new tab')), r([h('img', 'rt-m-logo-sm', null, { width: '14px', height: '14px' }), strong(lt('Copy User ID'))]), h('span', 'rt-m-tiny rt-m-muted', lt('Copied User ID {id}', { id: 156 }))], 'rt-m-w190 rt-m-gap2'),
    menuLink: () => h('div', 'rt-m-card', [strong(lt('Settings')), h('span', 'rt-m-strong rt-m-hl', 'RoUtility'), muted(lt('Quick Sign In')), muted(lt('Help & Safety'))]),
    streamerMode: () => r([rb('122,369', 'rt-m-big rt-m-blur'), h('span', 'rt-m-big rt-m-blur', money(38.54))]),
    exactPrices: () => r([thumb(A.empyreus, 40), c([h('span', 'rt-m-strike', '13M+'), r([h('span', 'rt-m-arrow', '\u2192'), rb('13,577,229', 'rt-m-strong')])])]),
    placeVisits: () => r([c([muted(lt('Followers')), strong('16,734,201')]), c([muted(lt('Place Visits')), strong('2,481,930,117')])], 'rt-m-spread rt-m-w190'),
    stopTrailers: () => c([game(G.adoptMe, 40, [h('span', 'rt-m-playbtn')], 'rt-m-video'), muted(lt('Paused until you press play'))], 'rt-m-center'),
    avatarPreview: () => r([face(U.linkmon, 46), c([r([pill(lt('Try On')), pill(lt('Preview'), 'active')]), r([pill('R6'), pill('R15', 'active')])])]),
    tryInGame: () => r([face(U.linkmon, 46), c([r([pill(lt('Try On')), pill(lt('Try In-Game'), 'active')]), muted('Avatar Sandbox')])]),
    exactRobux: () => r([h('span', 'rt-m-strike', '122K+'), h('span', 'rt-m-arrow', '→'), rb('122,369', 'rt-m-big')]),
    tradeCalculator: () => c([r([c([muted(lt('You give')), r([thumb(A.valk, 24), thumb(A.v3000, 24)])]), h('span', 'rt-m-arrow', '⇄'), c([muted(lt('You receive')), r([thumb(A.stv, 24)])])], 'rt-m-spread'), r([muted(lt('Verdict')), h('span', 'rt-m-strong rt-m-green', lt('You gain USD'))], 'rt-m-spread')], 'rt-m-w190'),
    itemSimilar: () => c([strong(lt('Similar Price')), r([A.fedora, A.stv, A.empyreus, A.frigidus].map(id => thumb(id, 36)))], 'rt-m-w190'),
    itemMarketStats: () => c([r([muted(lt('Market Cap')), strong('$3,000,000')], 'rt-m-spread'), r([muted(lt('Existing')), strong('13')], 'rt-m-spread'), r([muted(lt('Sentiment')), strong(lt('Good'))], 'rt-m-spread')], 'rt-m-w190'),
    itemHoardStats: () => c([r([muted(lt('Premium Copies')), strong('482')], 'rt-m-spread'), r([muted(lt('Hoarded')), strong(lt('{pct} of copies', { pct: '61%' }))], 'rt-m-spread')], 'rt-m-w190'),
    itemTags: () => r([thumb(A.fedora, 40), c([strong('Sparkle Time Fedora'), r(gemIcons({ rare: true, projected: true, hoarded: true, status: 'volatile', status_label: 'Volatile' }))])]),
    calcLinks: () => c([r([muted(lt('Trade')), h('span', 'rt-m-strong rt-m-blue-text', lt('Value it in the Trade Calculator'))], 'rt-m-spread')], 'rt-m-w190'),
    tradeItemCard: () => { const box = h('div', 'rt-m-card', [r([thumb(A.valk, 22), c([strong('Valkyrie Helm'), liveUsd(A.valk, 'rt-m-tiny')])]), h('span', 'rt-m-chart rt-m-chart-sm')]); box.querySelector('.rt-m-chart').innerHTML = '<svg viewBox="0 0 180 34" preserveAspectRatio="none"><path d="M0 26 L30 24 L60 27 L90 18 L120 20 L150 10 L180 8" fill="none" stroke="currentColor" stroke-width="2"/></svg>'; return box; },
    tradePreview: () => h('div', 'rt-m-card', [r([c([muted(lt('You give')), r([thumb(A.valk, 22), thumb(A.v3000, 22)]), strong(money(896))]), c([muted(lt('You receive')), r([thumb(A.stv, 22)]), strong(money(25000))])], 'rt-m-spread')]),
    tradeSendSummary: () => c([r([h('div', 'rt-m-send-side', [muted(lt('You give')), liveUsd(A.stv, 'rt-m-tiny')]), h('div', 'rt-m-send-side', [muted(lt('You receive')), liveUsd(A.v3000, 'rt-m-tiny')])]), h('div', 'rt-m-alert', [h('span', 'rt-m-alert-dot'), lt('You’re giving more')]), r([h('span', 'rt-m-check'), h('span', 'rt-m-tiny rt-m-strong', lt('I’ve reviewed this trade'))])], 'rt-m-w190 rt-m-gap2'),
    tradeWarning: () => h('div', 'rt-m-alert', [h('span', 'rt-m-alert-dot'), lt('You’re giving {pct} more value', { pct: '45%' })]),
    tradeFilter: () => c([field('dominus', true), r([face(U.linkmon, 20), strong('Linkmon99'), muted(ltn(2, '{n} day ago', '{n} days ago'))]), muted(ltn(3, '{n} trade with "{query}"', '{n} trades with "{query}"', { query: 'dominus' }))], 'rt-m-w190'),
    tradeKeys: () => r([h('span', 'rt-m-key', '↑'), h('span', 'rt-m-key', '↓'), c([r([face(U.cv, 18), strong('CV10K')]), r([face(U.linkmon, 18), muted('Linkmon99')])])]),
    tradeAge: () => r([face(U.cv, 28), c([strong('CV10K'), muted(lt('Inbound')), h('span', 'rt-m-tiny rt-m-muted', ltn(2, '{n} day ago', '{n} days ago'))]), h('span', 'rt-m-tip', ltn(3, 'Expires in {n} day', 'Expires in {n} days'))]),
    tradeOwnership: () => c([h('div', 'rt-m-alert', [h('span', 'rt-m-alert-dot'), lt('They no longer own: {item}', { item: 'Valkyrie Helm' })]), r([thumb(A.stv, 28), h('span', 'rt-m-dim', [thumb(A.valk, 28)])])], 'rt-m-w190'),
    classicProfile: () => r([face(U.linkmon, 48), c([strong('Linkmon99'), muted('@Linkmon99'), r([pill(lt('About'), 'active'), pill(lt('Creations'))])])]),
    friendsSince: () => c([strong('Linkmon99'), muted('@Linkmon99'), muted(lt('Friends since {date}', { date: new Date(2021, 2, 4).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) }))]),
    mutualFriends: () => c([r([muted(ltn(168, '{n} Friend', '{n} Friends')), muted(lt('{n} Following', { n: 42 }))]), h('span', 'rt-m-chip', [h('span', 'rt-m-stack', [face(U.roblox, 16), face(U.cv, 16), face(U.linkmon, 16)]), lt('{n} Mutual', { n: 13 })])]),
    hiddenFriends: () => c([strong(lt('Friends ({n})', { n: 24 })), r([U.builderman, U.shedletsky, U.luke, U.telamon, U.merely, U.cv].map(id => face(id, 24)))]),
    friendCardMenu: () => r([face(U.cv, 28), c([strong('CV10K'), muted(lt('Online'))]), h('div', 'rt-m-cardmenu', [h('span', 'rt-m-cardmenu-dots', '•••'), h('div', 'rt-m-cardmenu-list', [h('span', null, lt('Unfriend')), h('span', null, lt('Block'))])])]),
    searchTerminated: () => r([circle(28), c([strong('ava_builds'), muted('@ava_builds'), h('span', 'rt-m-tiny rt-m-alert-text', lt('Terminated'))])]),
    revealTerminated: () => r([circle(28), c([h('span', 'rt-m-strike', lt('Account Deleted')), r([strong('ava_builds'), muted(lt('Banned'))])])]),
    inventoryValues: () => g([A.frigidus, A.stv, A.v3000].map(id => cell([thumb(id, 36), liveUsd(id, 'rt-m-tiny')])), 3, 'rt-m-full'),
    profilePills: (s = {}) => {
      const style = /^(separate|gray|price)$/.test(s.profilePills) ? s.profilePills : 'joined';
      const logo = el('img', 'routility-worth-logo');
      logo.src = LOGO;
      logo.alt = '';
      const cash = cashNow();
      const worth = h('span', 'rt-m-vpill bg-shift-300 content-action-utility routility-worth-pill', [logo, '42M']);
      const rap = h('span', 'rt-m-vpill bg-shift-300 content-action-utility routility-rap-pill', [el('span', 'icon-robux-16x16 routility-rap-icon'), '13.8M']);
      const price = h('span', 'rt-m-vpill bg-shift-300 content-action-utility routility-value-pill', cash.symbol + Math.round(139734 * cash.rate / 1000) + 'K');
      if (style === 'price') {
        const logo2 = el('img', 'routility-worth-logo');
        logo2.src = LOGO;
        logo2.alt = '';
        const usd = h('span', 'rt-m-vpill bg-shift-300 content-action-utility routility-worth-pill', [logo2, cash.symbol + Math.round(139734 * cash.rate / 1000) + 'K']);
        return r([h('span', 'flex routility-split-pill', [usd, rap])], 'routility-value-row routility-pills-price');
      }
      return r([...(style === 'joined' ? [h('span', 'flex routility-split-pill', [worth, rap])] : [worth, rap]), price], 'routility-value-row routility-pills-' + style);
    },
    sellConfirm: () => c([strong(lt('Last Check')), r([pill(lt('Cancel')), pill(lt('Sell for R$ {price}', { price: '9,000' }), 'active')])]),
    purchaseLock: () => c([h('span', 'rt-m-pill rt-m-hold', lt('Buy')), muted(lt('Hold to confirm'))]),
    buyBalance: () => c([r([muted(lt('Balance after purchase')), r([h('span', 'icon-robux-16x16'), strong('166,237')])], 'rt-m-spread')], 'rt-m-w190'),
    groupFullDesc: () => c([h('span', 'rt-m-line', null, { width: '150px' }), h('span', 'rt-m-line', null, { width: '130px' }), h('span', 'rt-m-line', null, { width: '160px' }), h('span', 'rt-m-line', null, { width: '90px' })]),
    classicFaceThumbs: () => r([thumb('494291269', 56), c([strong('Super Super Happy Face'), muted(lt('Face, like it used to look'))])]),
    itemProps: () => r([['pbr', 'PBR Texture'], ['particles', 'Particles']].map(([key, words]) => { const chip = h('span', 'rt-m-prop'); const icon = h('img'); icon.src = chrome.runtime.getURL(`assets/icons/props/${key}.svg`); icon.alt = ''; chip.append(icon, h('span', null, words)); return chip; }), 'rt-m-prop-row'),
    itemSize: () => r([muted(lt('Size')), strong(lt('{size} studs', { size: '1.6 × 0.6 × 1.6' }))], 'rt-m-spread rt-m-w190'),
    itemUsd: () => r([rb('254,169'), usd(money(864), 'rt-m-strong')]),
    itemDemand: () => r([muted(lt('Demand')), strong(lt('High'))], 'rt-m-spread rt-m-w190'),
    itemCopies: () => r([muted(lt('Copies')), strong('10,647')], 'rt-m-spread rt-m-w190'),
    itemChange: () => r([muted(lt('Price Change')), h('span', 'rt-m-green', '+' + money(120) + ' (8%)')], 'rt-m-spread rt-m-w190'),
    itemTradesRow: () => c([muted(lt('Recent Trades')), h('span', 'rt-m-strong rt-m-blue-text', ltn(12, '{n} trade in the past week', '{n} trades in the past week', { n: 12 }))]),
    itemOwnedRow: () => r([muted(lt('You own')), strong(ltn(2, '{n} copy, {serials}', '{n} copies, {serials}', { serials: '#48, #1,204' }))], 'rt-m-spread rt-m-w190'),
    itemUploader: () => r([muted(lt('Uploaded By')), h('span', null, [face(U.linkmon, 16), ' ', strong('Linkmon99'), ' ', muted('@Linkmon99')])], 'rt-m-spread rt-m-w190'),
    itemSaleDetails: () => c([r([muted(lt('Stock')), strong(lt('{left} left of {total}', { left: '1,204', total: '5,000' }))], 'rt-m-spread'), r([muted(lt('Limit')), strong(ltn(1, '{n} per person', '{n} per person'))], 'rt-m-spread'), r([muted(lt('Restocks')), strong(ltn(4, '{n} time', '{n} times'))], 'rt-m-spread')], 'rt-m-w190'),
    priceWar: () => r([pill(lt('Undercut'), 'active'), pill(lt('Match cheapest'))]),
    itemResale: () => r([muted(lt('Seller Fee')), h('span', null, [strong(lt('{pct}% fee', { pct: 30 })), muted(', ' + lt('lowest price') + ' '), rb('95')])], 'rt-m-spread rt-m-w190'),
    tradeAllowance: () => r([h('span', null, null, { width: '8px', height: '8px', borderRadius: '50%', background: '#335fff', display: 'inline-block', marginRight: '6px' }), muted(lt('Unlimited trades'))]),
    lastOnSale: () => r([muted(lt('Last On Sale')), h('span', null, [strong(lt('{date} for', { date: 'Jun 05, 2024' }) + ' '), rb('250')])], 'rt-m-spread rt-m-w190'),
    itemAcquired: () => c([r([muted(lt('Created')), strong('Jan 3, 2013')], 'rt-m-spread'), r([muted(lt('Acquired')), h('span', null, [strong('Oct 1, 2026'), muted(', ' + ltn(9, '{n} day ago', '{n} days ago'))])], 'rt-m-spread')], 'rt-m-w190'),
    friendsOwn: () => r([h('span', 'rt-m-pill', [h('span', null, [face(U.builderman, 14), face(U.linkmon, 14)], { display: 'inline-flex', marginRight: '4px' }), ltn(114, '{n} Friend owns', '{n} Friends own')], { display: 'inline-flex', alignItems: 'center', padding: '3px 8px' })]),
    itemTemplate: () => r([h('span', null, [thumb(A.valk, 40)], { display: 'inline-flex', padding: '4px', borderRadius: '6px', background: 'repeating-conic-gradient(#959aa3 0 25%, #b3b7bf 0 50%) 0 0 / 12px 12px' }), c([strong(lt('Texture') + ', 512 x 512'), r([pill(lt('Save'), 'active')])])]),
    itemExplorer: () => h('div', 'rt-m-card rt-m-rx', [h('span', 'rt-m-rx-row', [h('span', 'rt-m-rx-dot', null, { background: '#f2b134' }), 'Accessory']), h('span', 'rt-m-rx-row rt-m-rx-sel', [h('span', 'rt-m-rx-dot', null, { background: '#5aa7ff' }), 'Handle'], { paddingLeft: '18px' }), h('span', 'rt-m-rx-row', [h('span', 'rt-m-rx-dot', null, { background: '#ff8a5b' }), 'HatAttachment'], { paddingLeft: '34px' })]),
    gearFix: () => r([thumb(A.valk, 34), h('span', 'rt-m-card', [thumb('27494652', 34)], { padding: '4px', outline: '1px dashed var(--rt-m-blue)' })]),
    ownedSince: () => g([[A.valk, ltn(9, '{n}y', '{n}y')], [A.fedora, ltn(12, '{n}d', '{n}d')]].map(([id, t]) => c([thumb(id, 40), h('span', 'rt-m-tiny', [h('span', 'rt-m-muted', lt('By') + ' '), h('span', 'rt-m-strong', 'Roblox'), h('span', 'rt-m-muted', ', ' + t)])], 'rt-m-center')), 2),
    badgeDates: () => r([game(G.tds, 34), c([strong('Beat Wave 40'), muted(lt('Earned {date}', { date: 'Mar 3, 2021' }))])]),
    listOrder: () => r([muted(lt('Newest')), thumb(A.valk, 26), thumb(A.stv, 26), thumb(A.v3000, 26), muted(lt('Oldest'))]),
    inventorySearch: () => c([field(lt('Search {query}', { query: 'valkyrie' })), g([thumb(A.valk, 26), thumb(A.stv, 26), thumb(A.v3000, 26, [h('span', 'rt-m-badge', '×2')]), tile(26, null, 'rt-m-ghost'), tile(26, null, 'rt-m-ghost')], 5)]),
    richSearch: () => c([field('linkmon', true), h('div', 'rt-m-menu', [r([face(U.linkmon, 16), strong('Linkmon99')]), r([thumb(A.empyreus, 16), liveUsd(A.empyreus, 'rt-m-tiny')])])]),
    searchPeople: () => person(U.roblox, 'Roblox', '@Roblox', verified()),
    searchFriends: () => person(U.cv, 'CV10K', '@CV10K', pill(lt('Friend'))),
    searchGames: () => r([game(G.tds, 30), c([strong('Tower Defense Simulator'), muted(lt('{rating}, {n} playing', { rating: '94%', n: '26,687' }))])]),
    searchItems: () => r([thumb(A.empyreus, 36), c([strong('Dominus Empyreus'), r([liveUsd(A.empyreus, 'rt-m-tiny'), h('span', 'rt-m-tiny rt-m-muted', [liveRap(A.empyreus)])])])]),
    searchSlash: () => r([h('span', 'rt-m-key', '/'), h('span', 'rt-m-arrow', '→'), field(lt('Search'), true)]),
    avatarRemember: () => c([r([pill(lt('Recent')), pill(lt('Accessories'), 'active'), pill(lt('Body'))]), r([muted(lt('Accessories')), h('span', 'rt-m-arrow', '›'), strong(lt('Head'))]), r([A.valk, A.stv, A.fedora, A.empyreus].map(id => thumb(id, 24)))], 'rt-m-w190'),
    avatarSearch: () => c([field(lt('Search head accessories')), g([A.valk, A.stv, A.fedora, A.empyreus, A.frigidus].map(id => thumb(id, 28)), 5)]),
    avatarSticky: () => r([c([face(U.linkmon, 44), muted('Linkmon99')], 'rt-m-gap2'), c([[A.valk, A.stv, A.fedora, A.v3000], [A.empyreus, A.frigidus, A.valk, A.fedora], [A.stv, A.v3000, A.empyreus, A.frigidus]].map(row => r(row.map(id => thumb(id, 22)))), 'rt-m-scrolling')]),
    accessoryAdjust: () => r([h('span', 'rt-m-tc-frame', [thumb(A.valk, 44)]), c([r([h('span', 'rt-m-pill rt-m-active', lt('Move')), pill(lt('Rotate')), pill(lt('Scale'))]), r([muted('Y'), strong('+0.12')])])]),
    outfitRotator: () => c([r([strong(lt('Outfit Rotator')), pill(lt('Every 15 Minutes'), 'active')], 'rt-m-spread'), r([thumb(A.valk, 26), thumb(A.fedora, 26), thumb(A.empyreus, 26), thumb(A.stv, 26)])], 'rt-m-w190'),
    thumbCustomize: () => r([h('span', 'rt-m-tc-frame', [thumb(A.valk, 44)]), c([r([muted(lt('Field of View')), strong('25°')], 'rt-m-spread'), h('span', 'rt-m-bar rt-m-bar-blue', [h('span', null, null, { width: '33%' })]), r([muted(lt('Rotation')), strong('25.5°')], 'rt-m-spread'), h('span', 'rt-m-bar rt-m-bar-blue', [h('span', null, null, { width: '71%' })])], 'rt-m-tc-ctrls')]),
    avatarRig: () => c([r([strong(lt('Avatar Type')), r([muted('R6'), h('span', 'rt-m-switch', [h('span')]), strong('R15')])], 'rt-m-spread'), r([muted(lt('Body Type')), muted('100%')], 'rt-m-spread'), h('span', 'rt-m-bar rt-m-bar-blue', [h('span', null, null, { width: '100%' })])], 'rt-m-w190'),
    avatarClearBack: () => r([h('span', 'rt-m-pill rt-m-gone', lt('Backdrop')), pill(lt('Avatar'))]),
    hideMakeup: () => r([pill(lt('Clothing')), h('span', 'rt-m-pill rt-m-gone', lt('Makeup')), pill(lt('Body'))]),
    avatarWearing: () => c([r([strong(lt('Wearing')), liveUsd(`${A.fedora},${A.valk},${A.stv},${A.v3000},${A.frigidus}`, 'rt-m-tiny')], 'rt-m-spread'), muted(lt('{n} items, {worn}/{max} accessories', { n: 5, worn: 5, max: 10 })), g([A.fedora, A.valk, A.stv, A.v3000, A.frigidus].map(id => thumb(id, 24)), 5)], 'rt-m-w190'),
    avatarShuffle: () => c([r([pill(lt('Shuffle Outfit'), 'active'), pill(lt('Restore'))]), g([A.fedora, A.valk, A.stv, A.v3000, A.frigidus].map(id => thumb(id, 24)), 5)]),
    skipLastServer: () => c([r([strong(lt('Recent Servers'))]), r([h('span', 'rt-m-pill rt-m-gone', lt('Blocked')), pill(lt('Join'), 'active')])]),
    avoidFriends: () => c([r([pill(lt('Play'), 'active')]), r([face(U.cv, 18), face(U.linkmon, 18), muted(lt('not in that server'))])]),
    notifyInbound: () => notice(lt('Trade Received'), lt('From {user}', { user: '@Builderman' }), face(U.builderman, 16)),
    notifyOutbound: () => notice(lt('Trade Sent'), lt('To {user}', { user: '@Shedletsky' }), face(U.shedletsky, 16)),
    notifyCompleted: () => notice(lt('Trade Completed'), lt('With {user}', { user: '@Telamon' }), face(U.telamon, 16)),
    notifyDeclined: () => notice(lt('Trade Declined'), lt('{user} declined it', { user: '@Merely' }), face(U.merely, 16)),
    notifyLimiteds: () => notice(lt('New Roblox Limited'), lt('R$ {price}, {copies} copies', { price: '1,000', copies: '5,000' }), thumb(A.fedora, 18)),
    notifyUgc: () => notice(lt('New UGC Limited'), lt('R$ {price}, {copies} copies', { price: '250', copies: '100' }), thumb(A.stv, 18)),
    priceAlerts: () => c([r([thumb(A.valk, 24), c([strong('Valkyrie Helm'), muted(lt('Alert at R$ {price}', { price: '250,000' }))])]), r([h('span', 'rt-m-tiny rt-m-strong rt-m-hl', lt('Price Alert'))])], 'rt-m-w190'),
    forumStatJoined: () => poster('joined'),
    forumStatPosts: () => poster('posts'),
    forumStatValue: () => poster('value'),
    forumStatRap: () => poster('rap'),
    forumStatGroup: () => poster('group'),
    fakeRequests: () => r([strong(lt('Friends')), h('span', 'rt-m-pill rt-m-badge', '500+')]),
    fakeRobux: () => r([h('span', 'rt-m-strike', '1,250'), h('span', 'rt-m-arrow', '→'), rb('1,000,000', 'rt-m-big')]),
    fakeBuy: () => h('div', 'rt-m-card rt-m-buy', [
      r([h('span', 'rt-m-tiny rt-m-strong', lt('Purchase Completed')), rb('998,800', 'rt-m-tiny')], 'rt-m-spread'),
      r([h('span', 'rt-m-buy-check', [icon('check')]), h('span', 'rt-m-tiny rt-m-buy-text', around(lt('You have successfully bought {item}'), '{item}', h('span', 'rt-m-strong', 'Valkyrie Helm')))]),
    ]),
    skipR6Warning: () => c([h('span', 'rt-m-tiny rt-m-strike', lt('R6 characters have limitations…')), r([pill('R6', 'active'), muted(lt('switches right away'))])]),
    classicGames: () => r([h('span', 'rt-m-tiny rt-m-strike', lt('Charts')), strong(lt('Games'))]),
    classicCatalog: () => r([h('span', 'rt-m-tiny rt-m-strike', lt('Marketplace')), strong(lt('Catalog'))]),
    classicDevelop: () => r([h('span', 'rt-m-tiny rt-m-strike', lt('Create')), strong(lt('Develop'))]),
    classicGroups: () => r([h('span', 'rt-m-tiny rt-m-strike', lt('Communities')), strong(lt('Groups'))]),
    classicPackages: () => r([h('span', 'rt-m-tiny rt-m-strike', lt('Bundles')), strong(lt('Packages'))]),
    keepR6: () => r([face(U.linkmon, 46), c([r([pill('R6', 'active'), pill('R15')]), muted(lt('Dynamic head on, still R6'))])]),
    avatarMoreLayered: () => r([pill(lt('Jackets') + ' 2'), muted(lt('Layered'))]),
    avatarMoreAccessories: () => c([muted(lt('{worn}/{max} accessories', { worn: 5, max: 10 })), g([A.empyreus, A.frigidus, A.fedora, A.valk, A.stv].map(id => thumb(id, 28)).concat([tile(28, [h('span', 'rt-m-plus', '+')], 'rt-m-dash')]), 6)], 'rt-m-w190'),
    gameStats: () => r([c([muted(lt('Visits')), strong('44,988,572,987')]), c([muted(lt('Updated')), strong(ltn(1, '{n} hour ago', '{n} hours ago'))])], 'rt-m-spread'),
    badgeTools: () => r([pill(lt('Rarest First'), 'active'), pill(lt('Not Owned'))]),
    badgeManage: () => r([pill(lt('All'), 'active'), pill(lt('Common')), pill(lt('Rare'))]),
    clothesManage: () => r([pill(lt('All'), 'active'), pill(lt('T-Shirts')), pill(lt('Shirts')), pill(lt('Pants'))]),
    badgeAutoDelete: () => r([strong(lt('Delete New Badges Automatically'))]),
    badgeProgress: () => c([r([strong(lt('Badges')), muted(lt('{n} of {total} owned', { n: 8, total: 144 }))]), h('span', 'rt-m-bar', [h('span', null, null, { width: '30%' })]), r([game(G.tds, 20), strong('Beat Wave 40'), pill(lt('Owned'), 'up')])]),
    skeletonLoading: () => r([h('span', 'rt-m-sk', null, { width: '40px', height: '40px', borderRadius: '8px' }), c([h('span', 'rt-m-sk', null, { width: '110px', height: '8px' }), h('span', 'rt-m-sk', null, { width: '70px', height: '8px' })])]),
    hideSponsored: () => r([game(G.adoptMe, 38), c([game(G.pizza, 38, null, 'rt-m-gone'), h('span', 'rt-m-tiny rt-m-strike', lt('Sponsored'))], 'rt-m-gap2'), game(G.mm2, 38), game(G.bloxFruits, 38)], 'rt-m-top'),
    hoverTips: () => c([h('span', 'rt-m-tip', lt('Demand: {level}', { level: lt('High') })), pill(lt('High'))], 'rt-m-center'),
    itemCardEverywhere: () => r([g([A.frigidus, A.fedora].map(id => thumb(id, 34)), 2), h('div', 'rt-m-card', [r([thumb(A.frigidus, 18), strong('Frigidus')]), liveUsd(A.frigidus, 'rt-m-tiny'), muted(lt('Marketplace'))])]),
    tradeAds: () => c([r([face(U.builderman, 22), strong('builderman'), muted(ltn(2, '{n}m ago', '{n}m ago'))]), r([pill(lt('Offering {n}', { n: 2 })), h('span', 'rt-m-arrow', '⇄'), pill(lt('Rares')), pill(lt('Upgrade'))])]),
    tradeAdsNav: () => h('div', 'rt-m-card', [muted(lt('Trade Calculator')), h('span', 'rt-m-strong rt-m-hl', lt('Trade Ads')), muted(lt('Communities'))]),
    oldTradeSearch: () => c([field('#7', true), muted(lt('Your very first trade')), r([face(U.linkmon, 20), strong('Linkmon99')])], 'rt-m-w190'),
    oldNavIcons: () => c([['home', lt('Home')], ['profile', lt('Profile')]].map(([icon, name]) => r([h('span', 'icon-nav-' + icon), strong(name)]))),
    oldTradeWindow: () => c([strong(lt('Trade Request')), r([h('span', 'rt-m-pill rt-m-otw-blue', lt('Accept')), h('span', 'rt-m-pill rt-m-otw-gray', lt('Decline'))])], 'rt-m-otw'),
    oldAds: () => {
      const img = el('img');
      img.alt = '';
      img.src = chrome.runtime.getURL('assets/ads/wide-1.webp');
      img.width = 190;
      return r([img]);
    },
    dreamItem: () => c([r([strong('Dominus Rex'), muted(lt('Step {n}', { n: 1 }))], 'rt-m-spread'), r([h('span', 'rt-m-pill rt-m-up', '4,650,000'), h('span', 'rt-m-pill', '$14,500')])]),
    museum: () => c([strong(lt('{name}’s Museum', { name: 'Shedletsky' })), h('span', 'rt-m-muted', lt('Drag to look around, WASD to walk, click an item for details'), { whiteSpace: 'normal' })]),
    lookingFor: () => c([strong(lt('Looking For')), r([pill(lt('Lowballs')), pill(lt('Rares')), pill(lt('Demand'))])]),
    timeMachine: () => c([r([strong(new Date(2026, 6, 18).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })), h('span', 'rt-m-pill rt-m-up', '$374,579')], 'rt-m-spread'), muted(lt('Changed that week'))]),
    massSend: () => c([r([r([face(U.builderman, 18), h('span', 'rt-m-strong', 'Builderman')]), h('span', 'rt-m-pill rt-m-up', lt('Sent'))], 'rt-m-spread'), r([r([face(U.linkmon, 18), h('span', 'rt-m-strong', 'Linkmon99')]), h('span', 'rt-m-pill', lt('Skipped'))], 'rt-m-spread'), muted(lt('Sent {sent} of {max}, skipped {skipped}', { sent: 1, max: 25, skipped: 1 }))]),
    calcNav: () => h('div', 'rt-m-card', [muted(lt('Trade')), h('span', 'rt-m-strong rt-m-hl', lt('Trade Calculator')), muted(lt('Communities'))]),
    groupFriends: () => r([pill(ltn(570247, '{n} Member', '{n} Members', { n: '570,247' })), h('span', 'rt-m-pill', [face(U.builderman, 14), document.createTextNode(' ' + ltn(4, '{n} Friend', '{n} Friends'))])]),
    groupDetails: () => c([r([muted('570.2K+'), h('span', 'rt-m-arrow', '\u2192'), strong(ltn(570247, '{n} Member', '{n} Members', { n: '570,247' }))]), r([pill(lt('Founder, Rank {rank}', { rank: 255 })), pill([rb('144'), '\u00a0\u2248 $0.55'])])]),
    friendManage: () => c([r([strong(lt('My Friends')), muted(ltn(248, '{n} friend', '{n} friends'))]), r([pill(lt('Offline')), pill(lt('Terminated')), h('span', 'rt-m-pill rt-m-down', lt('Unfriend {n}', { n: 6 }))])]),
    cancelRequests: () => r([pill(lt('Pending')), h('span', 'rt-m-pill rt-m-down', lt('Cancel Request'))]),
    socialBadge: () => r([face(U.shedletsky, 28), strong('Shedletsky'), verified(), h('span', 'rt-m-social-badge')]),
    socialMessages: () => c([r([face(U.builderman, 24), strong('builderman')]), h('span', 'rt-m-pill rt-m-social-note', lt('hey, we met in Adopt Me!'))]),
    unfriendDetector: () => c([r([h('span', 'rt-m-pill rt-m-down', '2'), strong(lt('No Longer Friends'))]), r([face(U.shedletsky, 22), muted('Shedletsky'), pill(lt('Noticed {date}', { date: 'Oct 12' }))])]),
    friendHistory: () => r([c([strong(lt('Added')), r([face(U.builderman, 22), muted('builderman')])]), c([strong(lt('No Longer Friends')), r([face(U.shedletsky, 22), muted('Shedletsky')])])]),
    friendHistoryNav: () => h('div', 'rt-m-card', [muted(lt('Friends')), h('span', 'rt-m-strong rt-m-hl', lt('Friend History')), muted(lt('Avatar'))]),
    groupManage: () => c([r([strong(lt('My Communities')), muted(lt('{n} of {max}', { n: 80, max: 100 }))]), r([pill(lt('Owned')), pill(lt('Highest Rank')), h('span', 'rt-m-pill rt-m-down', lt('Leave {n}', { n: 5 }))])]),
    groupAdmin: () => r([strong(lt('Audit Log')), pill(lt('Export CSV'))]),
    chatBot: () => c([
      r([h('span', 'rt-m-bub rt-m-bub-out', 'dom emp for 2 frigidus')], 'rt-m-end'),
      r([botFace(), h('div', 'rt-m-bub rt-m-bub-in', [r([thumb(A.empyreus, 24), h('span', 'rt-m-arrow', '→'), thumb(A.frigidus, 24), thumb(A.frigidus, 24)]), pill(lt('Win {pct}', { pct: '+42.9%' }), 'up')])], 'rt-m-top'),
    ], 'rt-m-chat'),
    quickTrade: () => c([r([h('span', 'rt-m-pill', 'Linkmon99'), h('span', 'rt-m-pill rt-m-up', lt('Open'))], 'rt-m-spread'), r([muted(lt('Recent')), face(U.cv, 18), face(U.builderman, 18), face(U.shedletsky, 18)])]),
    livePrices: () => r([h('span', 'rt-m-pill rt-m-up', '$1,240 ↑'), h('span', 'rt-m-pill rt-m-down', '$310 ↓')]),
    tradeCleanup: () => c([r([h('span', 'rt-m-pill rt-m-down', lt('Decline Overpays')), muted(lt('{n} of {max}', { n: 3, max: 12 }))]), r([h('span', 'rt-m-pill', lt('Cancel Unowned Items')), muted(lt('{n} of {max}', { n: 1, max: 4 }))])]),
    groupHiddenGames: () => r([tile(34, null, 'rt-m-dash'), c([strong('Building Testing'), muted(lt('Not on the community page'))])]),
    userOutfits: () => r([tile(34), tile(34), tile(34), c([strong(ltn(3, '{n} Outfit', '{n} Outfits')), muted(lt('Saved by this player'))])]),
    navCollapse: () => r([h('span', 'rt-m-rail', [icon('home'), icon('person'), icon('people'), icon('game')]), c([strong(lt('Collapse')), muted(lt('Icons only, more room'))])]),
    chatResize: () => r([h('div', 'rt-m-win', [h('span', 'rt-m-grip'), r([botFace(), line(46)]), line(70, 'rt-m-dark'), line(54, 'rt-m-dark')]), c([strong('400 × 520'), muted(lt('Drag the corner'))])]),
    groupFind: () => c([r([pill(lt('Find: {query}', { query: 'builderman' }))]), r([face(U.builderman, 22), strong('builderman'), pill(lt('Admin, Rank {rank}', { rank: 254 }))])]),
    createScanner: () => c([r([strong(lt('Scripts')), h('span', 'rt-m-pill rt-m-down', lt('{n} High Risk', { n: 1 }))]), r([muted('require(4815162342)'), pill(lt('Line {n}', { n: 12 }))])]),
    createIds: () => c([r([muted(lt('Universe ID')), strong('10032450273'), pill(lt('Copy'))]), r([muted(lt('Place ID')), strong('9539954854'), pill(lt('Copy'))])]),
    createDevItems: () => r([strong('78680392428952'), pill(lt('Copy')), pill(lt('Download'))]),
    createUsd: () => r([rb('5,000', 'rt-m-strong'), muted('\u2248 ' + money(19))]),
    createDevex: () => c([r([muted(lt('Robux at {rate}', { rate: '$0.0035' })), strong('$420.00')], 'rt-m-spread'), r([muted(lt('Robux at {rate}', { rate: '$0.0038' })), strong('$1,140.00')], 'rt-m-spread'), r([strong(lt('Total')), strong('$1,560.00')], 'rt-m-spread')], 'rt-m-w190'),
    createO18: () => r([muted(lt('18+ DevEx rate: ')), h('span', 'rt-m-strong', lt('Eligible at ${rate}', { rate: '0.0054' }), { color: '#39c582' })]),
    createBenchmark: () => c([r([strong(lt('Day 1 retention')), h('span', 'rt-m-pill rt-m-up', lt('Above average'))], 'rt-m-spread'), r([h('span', 'rt-m-strong', '9.2%', { fontSize: '18px' })]), r([muted(lt('Average {value}', { value: '6.9%' })), muted(lt('Top 10% {value}', { value: '12%' }))], 'rt-m-spread')], 'rt-m-w190'),
    createLaunches: () => r([pill(lt('Publishing: Everyone')), pill(lt('{n} public launches left', { n: 5 }))]),
    createFees: () => c([strong(lt('When your Limited resells')), r([muted(lt('Seller')), strong('40%'), muted(lt('You')), strong('30%'), muted('Roblox'), strong('30%')])]),
    createHolds: () => c([muted(lt('Pending from sales')), rb('581', 'rt-m-strong'), muted(lt('From {n} sales that are still pending', { n: 270 }))]),
    storePlusPrice: () => r([rb('612', 'rt-m-strong'), h('span', 'rt-m-muted', '765', { textDecoration: 'line-through' })]),
    tradeFilterInfo: () => c([r([h('span', null, null, { width: '8px', height: '8px', borderRadius: '50%', background: '#335fff', display: 'inline-block', marginRight: '6px' }), muted(lt('Unlimited trades'))]), r([muted(lt('Filter: {level}', { level: lt('Medium') })), muted(lt('Trades from: {who}', { who: lt('Friends') }))])]),
    usernamePrice: () => r([strong('luaClass'), muted(lt('Changing costs')), rb('800', 'rt-m-strong'), h('span', 'rt-m-muted', '1,000', { textDecoration: 'line-through' })]),
    usernameIdeas: () => c([r([pill(lt('Chill'), 'active'), pill(lt('Funny')), pill(lt('Cute'))]), r([pill('foldingsunday'), pill('whyisdoug')])]),
    avatarLimiteds: () => r([muted(lt('Waist')), muted(lt('Gear')), h('span', 'rt-m-pill rt-m-up', lt('Limiteds'))]),
    inventoryLimiteds: () => c([muted(lt('Accessories')), h('span', 'rt-m-pill rt-m-up', lt('Limiteds')), muted(lt('Animations'))]),
    friendFilters: () => c([r([pill(lt('All')), pill(lt('Trusted')), pill(lt('Verified'))]), r([pill('Roblox Plus', 'active'), pill(lt('Admin')), pill(lt('Online'))])]),
    requestFilters: () => c([r([strong(lt('Requests')), pill(lt('Filter ({n})', { n: 2 }), 'active')]), r([pill(lt('Verified: Only')), pill(lt('Mutual Friends: {n}+', { n: 1 }))])]),
    adminBadge: () => r([face(U.builderman, 28), strong('Builderman'), verified(), h('span', 'icon icon-filled-tilt rt-m-admin')]),
    goldCheck: () => r([face(U.merely, 28), strong('Merely'), verified(), h('span', 'icon icon-regular-shield-check rt-m-admin')]),
    starCreator: () => r([face(U.shayph, 28), strong('Shayph'), verified(), h('span', 'rt-m-star')]),
    classicAdmin: () => r([face(U.builderman, 28), strong('Builderman'), h('span', 'rt-m-admin-old')]),
    fakeBadges: () => r([face(U.linkmon, 28), strong('Linkmon99'), verified(), h('span', 'icon icon-regular-roblox-plus rt-m-admin'), h('span', 'icon icon-filled-tilt rt-m-admin')]),
    homeGreeting: () => r([h('span', 'rt-m-greet-avatar', [face(U.builderman, 40)]), h('span', 'rt-m-greet-text', lt('Hello, {name}!', { name: 'Builderman' }))]),
    playtime: () => c([r([strong(lt('Most Played')), pill(lt('7 Days'), 'active')], 'rt-m-spread'), r([muted('Adopt Me!'), muted(lt('{h}h {m}m', { h: 12, m: 40 }))], 'rt-m-spread'), r([muted('Jailbreak'), muted(lt('{h}h {m}m', { h: 3, m: 5 }))], 'rt-m-spread')], 'rt-m-w190'),
    forum: () => {
      const badge = el('img', 'rt-m-fpost-badge');
      badge.src = chrome.runtime.getURL('assets/icons/forum/moderator.png?v=2');
      badge.alt = lt('moderator');
      const author = c([r([h('span', 'rt-m-fpost-dot'), h('span', 'rt-m-fpost-name', 'InceptionTime')], 'rt-m-fpost-who'), face('7733466', 32), badge], 'rt-m-fpost-author');
      const post = c([h('span', 'rt-m-fpost-heading', 'Rules for all Forums'), h('span', 'rt-m-fpost-text', 'The rules below apply to ALL the ROBLOX forums.')], 'rt-m-fpost-body');
      return h('div', 'rt-m-fpost', [h('div', 'rt-m-fpost-bar'), r([author, post], 'rt-m-fpost-row')]);
    },
    forumTopLink: () => r([muted(lt('Charts')), muted(lt('Marketplace')), muted(lt('Create')), h('span', 'rt-m-strong rt-m-hl', lt('Forum'))]),
    forumNav: () => h('div', 'rt-m-card', [muted(lt('Communities')), h('span', 'rt-m-strong rt-m-hl', lt('Forum')), muted(lt('Newsroom'))]),
    calcRemember: () => r([pill(lt('Last trade'), 'active'), thumb(A.valk, 26), h('span', 'rt-m-arrow', '⇄'), thumb(A.stv, 26)]),
    calcPercents: () => r([h('span', 'rt-m-strong rt-m-green', '+' + money(24104)), pill('+2,690%', 'up')]),
    calcEven: () => c([muted(lt('Add to even it out')), r([thumb(A.v3000, 26, [h('span', 'rt-m-badge', '+')]), thumb(A.valk, 26, [h('span', 'rt-m-badge', '+')]), tile(26, null, 'rt-m-ghost')])]),
    exactCounts: () => c([muted(lt('Followers')), r([h('span', 'rt-m-strike', '16.7M'), h('span', 'rt-m-arrow', '→'), h('span', 'rt-m-strong rt-m-big', '16,734,201')])]),
    mutualGroups: () => c([r([muted(ltn(168, '{n} Friend', '{n} Friends')), muted(lt('{n} Following', { n: 42 }))]), h('span', 'rt-m-chip', [h('span', 'rt-m-stack', [communityIcon(GR.roblox, 16), communityIcon(GR.interns, 16), communityIcon(GR.videoStars, 16)]), ltn(3, '{n} Mutual community', '{n} Mutual communities')])]),
    genreFilters: () => r([pill(lt('All Genres')), pill(lt('Obby & Platformer'), 'active'), pill(lt('Action'))], 'rt-m-chips'),
    recentlyUpdated: () => c([strong(lt('Recently Updated')), r([game(G.adoptMe, 46, [h('span', 'rt-m-tiny rt-m-muted', ltn(2, '{n}h ago', '{n}h ago'))]), game(G.tds, 46, [h('span', 'rt-m-tiny rt-m-muted', ltn(3, '{n}d ago', '{n}d ago'))])])], 'rt-m-w190'),
    friendsPlaying: () => c([strong(lt('Friends Playing')), r([[G.adoptMe, [U.cv, U.builderman]], [G.tds, [U.linkmon]], [G.jailbreak, [U.roblox]]].map(([gid, ids]) => game(gid, 46, [h('span', 'rt-m-tile-faces', ids.map(id => face(id, 16)))])))], 'rt-m-w190'),
    notInterested: () => r([game(G.brookhaven, 46, [h('span', 'rt-m-dots', '⋯')]), h('div', 'rt-m-card', [h('span', 'rt-m-strong rt-m-hl', lt('Not interested')), muted(lt('Report'))])]),
    rollSounds: () => r([h('span', 'rt-m-key', '♪'), muted(lt('tick, tick, tick, chime'))]),
    creatorItems: () => c([r([strong(lt('Avatar Items')), h('span', 'rt-m-tiny rt-m-muted', lt('By {creator}', { creator: 'Uplift Games' }))], 'rt-m-spread'), r([A.fedora, A.frigidus, A.v3000].map(id => thumb(id, 36)))], 'rt-m-w190'),
    devProducts: () => c([r([strong(lt('Developer Products')), h('span', 'rt-m-tiny rt-m-muted', '48')], 'rt-m-spread'), r([rb('24'), rb('48'), rb('96')])], 'rt-m-w190'),
    storeTotal: () => c([r([strong(lt('Passes')), h('span', 'rt-m-tiny rt-m-muted', lt('All {n} passes', { n: 12 }))], 'rt-m-spread'), r([rb('4,350', 'rt-m-big'), muted(lt('You own {n}', { n: 3 }))])], 'rt-m-w190'),
    serverStats: () => c([strong(lt('{n} of {max} people max', { n: 3, max: 5 })), h('span', 'rt-m-bar', [h('span', null, null, { width: '60%' })]), r([pill('100%'), pill(lt('{n} ms', { n: 38 }), 'up'), pill(lt('Join')), pill(lt('Invite'))])], 'rt-m-w190'),
    serverRegions: () => c([['us', 'Ashburn, Virginia', ltn(42, '{n} server', '{n} servers'), true], ['de', 'Frankfurt, Germany', ltn(18, '{n} server', '{n} servers')], ['sg', 'Singapore', ltn(9, '{n} server', '{n} servers')]].map(([code, city, count, top]) => r([flag(code), top ? strong(city) : muted(city), pill(count, top ? 'active' : '')], 'rt-m-spread rt-m-region')), 'rt-m-w190'),
    launchDetails: () => r([h('span', 'rt-m-launch-logo', [h('span', 'routility-roblox-mark routility-spin rt-m-mark')]), c([strong('Minesweeper'), h('span', 'rt-m-tiny rt-m-muted', lt('Joining server…')), r([pill('3/5'), pill(lt('{n} ms', { n: 38 }), 'up'), pill(lt('{h}h {m}m', { h: 3, m: 44 }))], 'rt-m-launch-pills')], 'rt-m-launch-info')], 'rt-m-launch'),
    siteFont: () => r([fontCell('', 'Roblox'), fontCell('"Builder Sans", sans-serif', 'Builder'), fontCell('system-ui, sans-serif', lt('System'))], 'rt-m-spread'),
    statusBanner: () => r([h('span', 'rt-m-pill', lt('Game Join')), muted(lt('Partial Disruption'))]),
    menuHighlight: () => c([h('span', 'rt-m-tab rt-m-tab-on', lt('General')), h('span', 'rt-m-tab', lt('Search'))], 'rt-m-tabs'),
    scrollbarFix: () => r([c([line(120, 'rt-m-dark'), line(150), line(130), line(90)]), h('span', 'rt-m-scroll', [h('span')])], 'rt-m-top'),
    hideChat: () => r([muted(lt('Bottom right')), h('span', 'rt-m-pill rt-m-gone', lt('Chat'))]),
    classicSite2020: () => {
      const tile20 = (gid, name, votes, playing) => c([game(gid, 46, null, 'rt-m-y20-thumb'), h('span', 'rt-m-y20-name', name), h('span', 'rt-m-y20-info', [h('span', 'rt-m-y20-icon rt-m-y20-votes'), votes, h('span', 'rt-m-y20-icon rt-m-y20-players'), playing])], 'rt-m-y20-tile');
      return r([tile20(G.adoptMe, 'Adopt Me!', '84%', '478K'), tile20(G.jailbreak, 'Jailbreak', '88%', '39.2K'), tile20(G.mm2, 'Murder Mystery 2', '92%', '54.5K')], 'rt-m-y20');
    },
    classicLogo: (s) => {
      const v = s && s.classicLogo === true ? '2016' : s && s.classicLogo;
      const logo = el('img', 'rt-m-classic-logo');
      logo.src = 'https://images.rbxcdn.com/b48b9cc9bf67813b.svg';
      logo.alt = '';
      if (v === '2017red') return r([h('span', 'rt-m-classic-logo rt-m-logo-2017red')]);
      if (v !== '2016') return r([h('span', 'routility-roblox-mark rt-m-mark'), strong('Roblox')]);
      return r([logo]);
    },
    classicPremium: () => r([strong('Linkmon99'), h('span', 'icon rt-m-premium')]),
    classicVerified: () => r([strong('builderman'), h('span', 'rt-m-classic-verified')]),
    classicNames: () => r([strong(lt('Games')), strong(lt('Catalog')), strong(lt('Develop')), strong(lt('Groups'))], 'rt-m-spread'),
    navVerified: () => r([face(U.roblox, 24), strong('Roblox'), verified()]),
    robuxUsd: () => r([rb('400', 'rt-m-big'), h('span', 'rt-m-tip', '≈ ' + money(1.52))]),
    txUsd: () => c([r([muted(lt('Purchases')), rb('8,000'), muted('≈ ' + money(30.40))], 'rt-m-spread'), r([strong(lt('Net')), h('span', 'rt-m-rb', ['+', el('span', 'icon-robux-16x16 rt-m-robux'), '1,250']), muted('≈ ' + money(4.75))], 'rt-m-spread')], 'rt-m-w190'),
    txGross: () => { const [pre, post] = lt('{amount} before fees').split('{amount}'); return r([rb('25,200'), h('span', 'rt-m-rb rt-m-muted', [pre, el('span', 'icon-robux-16x16 rt-m-robux'), '36,000', post].filter(Boolean))]); },
    txFilters: () => r([pill(lt('Item: {name}', { name: 'Dominus' })), pill(lt('Pending')), pill(lt('Apply'), 'active')]),
    txSpending: () => c([r([muted('Adopt Me!'), rb('12,400')], 'rt-m-spread'), r([muted('Blox Fruits'), rb('8,150')], 'rt-m-spread')], 'rt-m-w190'),
    gameSpent: () => c([muted(lt('You’ve Spent')), rb('12,400')]),
    txExport: () => r([pill(lt('Export CSV')), muted(ltn(1240, '{n} row exported', '{n} rows exported', { n: '1,240' }))]),
    streamerRobux: () => r([rb('122,369', 'rt-m-blur'), h('span', 'rt-m-blur', money(38.54))]),
    streamerAccount: () => c([muted(lt('Email')), h('span', 'rt-m-strong rt-m-blur', 'name@example.com')]),
    streamerPayment: () => c([muted(lt('Saved Payment Method')), h('span', 'rt-m-strong rt-m-blur', 'Visa •••• 4242  Exp 08/29')]),
    streamerName: () => r([face(U.roblox, 22), h('span', 'rt-m-strong rt-m-blur', 'masonbuilds')]),
    streamerAvatar: () => r([h('span', 'rt-m-blur rt-m-blur-strong', [face(U.roblox, 30)]), strong('masonbuilds')]),
    streamerValues: () => r([thumb(A.valk, 26), h('span', 'rt-m-blur', [liveUsd(A.valk)])]),
    profilePreviews: () => h('div', 'rt-m-card', [r([h('span', 'rt-m-face', [face(U.linkmon, 26), h('span', 'rt-m-dot')]), c([strong('Linkmon99'), muted('@Linkmon99')])]), h('span', 'rt-m-tiny rt-m-green', lt('Playing {game}', { game: 'Tower Defense' }))]),
    profileNotes: () => c([r([strong(lt('Note')), muted(lt('Only visible to you'))]), h('span', 'rt-m-pill rt-m-note-preview', lt('met in Adopt Me, good trader'))]),
  };

  function ask(msg) {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage(msg, (res) => {
          void chrome.runtime.lastError;
          resolve(res);
        });
      } catch {
        resolve(null);
      }
    });
  }

  function putImg(host, src) {
    if (!src || host.querySelector('img')) return;
    const img = el('img', 'rt-m-img');
    img.alt = '';
    img.addEventListener('load', () => img.classList.add('rt-m-img-in'), { once: true });
    img.src = src;
    host.appendChild(img);
  }

  const pageThumbs = (url) => fetch(url, { credentials: 'include' }).then(res => (res.ok ? res.json() : null)).then(j => Object.fromEntries(((j && j.data) || []).filter(d => (d.state === 'Completed' || d.state === 'Blocked') && d.imageUrl).map(d => [String(d.targetId), d.imageUrl]))).catch(() => ({}));
  const PAGE_PICS = {
    getAssetThumbs: (ids) => pageThumbs('https://thumbnails.roblox.com/v1/assets?assetIds=' + ids.join(',') + '&size=150x150&format=Webp&isCircular=false'),
    getHeadshots: (ids) => pageThumbs('https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=' + ids.join(',') + '&size=150x150&format=Webp&isCircular=false'),
  };

  async function pics(type, ids) {
    if (!ids.length) return {};
    const got = Object.assign({}, await ask({ type, ids }).catch(() => null));
    const missing = ids.filter(id => !got[id]);
    const direct = missing.filter(id => /^\d+$/.test(id)).slice(0, 100);
    if (direct.length) Object.assign(got, await PAGE_PICS[type](direct));
    return got;
  }

  async function retryPics(root, key, type, ids) {
    for (let i = 1; ids.length && i <= 3; i++) {
      await new Promise(res => setTimeout(res, 1500 * i));
      if (!root.isConnected) return;
      const got = await pics(type, ids);
      const attr = 'data-' + key.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
      for (const n of root.querySelectorAll(`[${attr}]`)) if ((got || {})[n.dataset[key]]) putImg(n, got[n.dataset[key]]);
      ids = ids.filter(id => !(got || {})[id]);
    }
  }

  async function fillMocks(root) {
    const games = [...new Set([...root.querySelectorAll('[data-rt-game]')].map(n => n.dataset.rtGame))];
    const groups = [...new Set([...root.querySelectorAll('[data-rt-group]')].map(n => n.dataset.rtGroup))];
    const iconsOf = (url) => fetch(url, { credentials: 'include' }).then(res => (res.ok ? res.json() : null)).then(j => Object.fromEntries(((j && j.data) || []).filter(d => d.state === 'Completed').map(d => [String(d.targetId), d.imageUrl]))).catch(() => ({}));
    Promise.all([
      games.length ? iconsOf('https://thumbnails.roblox.com/v1/games/icons?universeIds=' + games.join(',') + '&size=150x150&format=Webp&isCircular=false') : {},
      groups.length ? iconsOf('https://thumbnails.roblox.com/v1/groups/icons?groupIds=' + groups.join(',') + '&size=150x150&format=Webp&isCircular=false') : {},
    ]).then(([gi, gr]) => {
      for (const n of root.querySelectorAll('[data-rt-game]')) putImg(n, gi[n.dataset.rtGame]);
      for (const n of root.querySelectorAll('[data-rt-group]')) putImg(n, gr[n.dataset.rtGroup]);
    });
    const users = [...new Set([...root.querySelectorAll('[data-rt-user]')].map(n => n.dataset.rtUser))];
    const assets = [...new Set([...root.querySelectorAll('[data-rt-asset]')].map(n => n.dataset.rtAsset))];
    const priced = [...new Set([...root.querySelectorAll('[data-rt-usd], [data-rt-rap], [data-rt-value], [data-rt-diff]')].flatMap(n => (n.dataset.rtUsd || n.dataset.rtRap || n.dataset.rtValue || n.dataset.rtDiff).split(/[,|]/)))];
    const [heads, thumbs, prices] = await Promise.all([
      pics('getHeadshots', users),
      pics('getAssetThumbs', assets),
      priced.length ? ask({ type: 'getPrices', ids: priced, names: [] }) : null,
    ]);
    for (const n of root.querySelectorAll('[data-rt-user]')) putImg(n, (heads || {})[n.dataset.rtUser]);
    for (const n of root.querySelectorAll('[data-rt-asset]')) putImg(n, (thumbs || {})[n.dataset.rtAsset]);
    retryPics(root, 'rtUser', 'getHeadshots', users.filter(id => !(heads || {})[id]));
    retryPics(root, 'rtAsset', 'getAssetThumbs', assets.filter(id => !(thumbs || {})[id]));
    const data = (prices && prices.ready && prices.ids) || {};
    for (const n of root.querySelectorAll('[data-rt-usd]')) n.textContent = money(sumOf(n.dataset.rtUsd, 'usd', data));
    for (const n of root.querySelectorAll('[data-rt-rap]')) n.textContent = sumOf(n.dataset.rtRap, 'rap', data).toLocaleString('en-US');
    for (const n of root.querySelectorAll('[data-rt-value]')) n.textContent = (sumOf(n.dataset.rtValue, 'value', data) || sumOf(n.dataset.rtValue, 'rap', data)).toLocaleString('en-US');
    for (const n of root.querySelectorAll('[data-rt-diff]')) {
      const [give, get] = n.dataset.rtDiff.split('|');
      const d = sumOf(get, 'usd', data) - sumOf(give, 'usd', data);
      n.textContent = (d >= 0 ? '+' : '−') + money(Math.abs(d));
      n.classList.toggle('rt-m-up', d >= 0);
      n.classList.toggle('rt-m-down', d < 0);
    }
  }

  const PAGES = {
    show: {
      intro: LT('Pick which numbers RoUtility adds next to limiteds: the price in your currency, the RoUtility Value and RAP. Turn one off at the top to hide it everywhere, or pick place by place below.'),
      full: true,
      groups: [
        { title: LT('Everywhere'), rows: [
          { key: 'showUsd', title: LT('Price in Your Currency'), desc: LT('What a limited sells for, in dollars or the currency you pick below. Off hides it everywhere.') },
          { key: 'showValues', title: LT('RoUtility Value'), desc: LT('What a limited is worth in Robux, with the RoUtility logo. Off hides it everywhere.') },
          { key: 'showRap', title: LT('RAP'), desc: LT('Recent Average Price: what a limited sold for lately, in Robux. Off hides it everywhere.') },
          { same: 'currency' },
        ] },
        { title: LT('Place by Place'), note: LT('Turn one off to hide it in just that spot'), grid: true, rows: [
          { key: 'itemUsd', parent: 'itemPrices', title: LT('Price on Item Pages'), desc: LT('The box under Best Price on a limited’s page.'), place: 'item', col: 'usd' },
          { key: 'itemValue', parent: 'itemPrices', title: LT('Value on Item Pages'), desc: LT('The box under Best Price on a limited’s page.'), place: 'item', col: 'value' },
          { key: 'marketUsd', parent: 'marketplaceValues', title: LT('Price in the Marketplace'), desc: LT('Limiteds in the Marketplace.'), place: 'market', col: 'usd' },
          { key: 'marketValue', parent: 'marketplaceValues', title: LT('Value in the Marketplace'), desc: LT('Limiteds in the Marketplace.'), place: 'market', col: 'value' },
          { key: 'cardUsd', parent: 'tradeItemCard', title: LT('Price on Hover Cards'), desc: LT('The card that pops up when you hover a limited.'), place: 'cards', col: 'usd' },
          { key: 'cardValue', parent: 'tradeItemCard', title: LT('Value on Hover Cards'), desc: LT('The card that pops up when you hover a limited.'), place: 'cards', col: 'value' },
          { key: 'cardRap', parent: 'tradeItemCard', title: LT('RAP on Hover Cards'), desc: LT('The card that pops up when you hover a limited.'), place: 'cards', col: 'rap' },
          { key: 'profileUsd', parent: 'inventoryValues', title: LT('Price on Profiles'), desc: LT('The pills under a player’s name and their collectibles.'), place: 'profile', col: 'usd' },
          { key: 'profileValue', parent: 'inventoryValues', title: LT('Value on Profiles'), desc: LT('The pills under a player’s name and their collectibles.'), place: 'profile', col: 'value' },
          { key: 'profileRap', parent: 'inventoryValues', title: LT('RAP on Profiles'), desc: LT('The pills under a player’s name and their collectibles.'), place: 'profile', col: 'rap' },
          { key: 'inventoryUsd', parent: 'inventoryValues', title: LT('Price in Inventories'), desc: LT('Items and totals on inventory pages.'), place: 'inventory', col: 'usd' },
          { key: 'inventoryValue', parent: 'inventoryValues', title: LT('Value in Inventories'), desc: LT('Items and totals on inventory pages.'), place: 'inventory', col: 'value' },
          { key: 'inventoryRap', parent: 'inventoryValues', title: LT('RAP in Inventories'), desc: LT('Items and totals on inventory pages.'), place: 'inventory', col: 'rap' },
          { key: 'tradeUsd', parent: 'tradeValues', title: LT('Price in Trades'), desc: LT('Your trade list and the trade window, with each side’s totals.'), place: 'trades', col: 'usd' },
          { key: 'tradeValue', parent: 'tradeValues', title: LT('Value in Trades'), desc: LT('Your trade list and the trade window, with each side’s totals.'), place: 'trades', col: 'value' },
          { key: 'tradeRap', parent: 'tradeValues', title: LT('RAP in Trades'), desc: LT('Your trade list and the trade window, with each side’s totals.'), place: 'trades', col: 'rap' },
          { key: 'adsUsd', parent: 'tradeAds', title: LT('Price in Trade Ads'), desc: LT('Items and totals on the Trade Ads page.'), place: 'ads', col: 'usd' },
          { key: 'adsValue', parent: 'tradeAds', title: LT('Value in Trade Ads'), desc: LT('Items and totals on the Trade Ads page.'), place: 'ads', col: 'value' },
          { key: 'adsRap', parent: 'tradeAds', title: LT('RAP in Trade Ads'), desc: LT('Items and totals on the Trade Ads page.'), place: 'ads', col: 'rap' },
          { key: 'calcValue', parent: 'tradeCalculator', title: LT('Value in the Trade Calculator'), desc: LT('Items and totals in the Trade Calculator.'), place: 'calc', col: 'value' },
          { key: 'searchUsd', parent: 'searchItems', title: LT('Price in Search'), desc: LT('Limiteds in the search box at the top of the page.'), place: 'search', col: 'usd' },
          { key: 'searchValue', parent: 'searchItems', title: LT('Value in Search'), desc: LT('Limiteds in the search box at the top of the page.'), place: 'search', col: 'value' },
          { key: 'searchRap', parent: 'searchItems', title: LT('RAP in Search'), desc: LT('Limiteds in the search box at the top of the page.'), place: 'search', col: 'rap' },
          { key: 'avatarValue', parent: 'avatarWearingValues', title: LT('Value in the Avatar Editor'), desc: LT('The total of what you’re wearing, in the Wearing panel.'), place: 'avatar', col: 'value' },
          { key: 'botValue', parent: 'chatBot', title: LT('Value in the RoUtility Bot'), desc: LT('Item answers in the RoUtility Bot chat.'), place: 'bot', col: 'value' },
          { key: 'forumStatValue', parent: 'forum', title: LT('Value on the Forum'), desc: LT('The stats next to each poster on the RoUtility Forum.'), place: 'forum', col: 'value' },
          { key: 'forumStatRap', parent: 'forum', title: LT('RAP on the Forum'), desc: LT('The stats next to each poster on the RoUtility Forum.'), place: 'forum', col: 'rap' },
        ] },
        { title: LT('Robux in Your Currency'), rows: [
          { same: 'robuxUsd' },
          { same: 'txUsd' },
          { same: 'createUsd' },
          { same: 'usdChart' },
        ] },
      ],
    },
    browsing: {
      intro: LT('Changes that apply everywhere on Roblox.'),
      groups: [
        { title: LT('Loading & Hints'), rows: [
          { key: 'skeletonLoading', title: LT('Placeholders While Pages Load'), desc: LT('Clean placeholders while Roblox pages load, instead of spinners and loading stripes.') },
          { key: 'statusBanner', title: LT('Roblox Status Banner'), desc: LT('A banner at the top of Roblox when something is down or slow, like game joins or the avatar shop, straight from Roblox’s status page. Dismiss it and it stays hidden until the status changes.') },
          { key: 'hoverTips', title: LT('Hover Hints'), desc: LT('Short explanations when you hover RoUtility pills, labels and badges.') },
          { key: 'commandPalette', title: LT('Quick Jump With Ctrl K'), desc: LT('Press Ctrl K (Cmd K on a Mac) or click the magnifying glass in the search bar to jump to a page, a friend or any RoUtility setting, and turn settings on or off right there.') },
        ] },
        { title: LT('Name Badges'), rows: [
          { key: 'navVerified', title: LT('Verified Badge on Your Name'), desc: LT('If your account is verified, the blue check next to your name in the top bar and the side menu, before Roblox Plus like on your profile.') },
          { key: 'adminBadge', title: LT('Admin Badge'), desc: LT('Roblox’s admin logo next to friends and players in search who are Roblox admins, after the verified and Plus badges, like on their profile.') },
          { key: 'goldCheck', title: LT('Protected Shield'), desc: LT('A shield after the name on the profiles of accounts Roblox protects, next to the blue check if they have one. RoUtility checks whether Roblox blocks their username from being used as a display name, which is how it protects names. Members of the Official Group of Roblox, Video Stars, Roblox Interns, the Community Feedback Program and the Community Safety Council get it too. Hover it to see why.') },
          { key: 'starCreator', title: LT('Star Creator'), desc: LT('A shooting star next to the names of Roblox Star Creators, the members of Roblox’s Video Stars program, on profiles, friends and search.') },
        ] },
        { title: LT('Your Status'), rows: [
          { key: 'studioStatus', title: LT('Appear In Studio'), desc: LT('Everyone sees your status as In Studio instead of Online or the game you’re in, while a Roblox tab is open. When you turn it off, your normal status comes back within a minute or two.') },
        ] },
        { title: LT('RoUtility Account'), rows: [
          { key: 'socialBadge', title: LT('RoUtility Badge'), desc: LT('A small RoUtility logo next to your name for other RoUtility users, once you verify with Roblox. Turn it off to hide that you use RoUtility. This also turns off friend request messages.') },
          { custom: 'socialVerify', parent: 'socialBadge', title: LT('Verify with Roblox'), desc: LT('Your badge and friend request messages turn on once Roblox confirms this is your account. Roblox opens a window where you click Allow, the same sign-in as the RoUtility Forum. You only do this once.') },
        ] },
        { title: LT('Top Bar'), rows: [
          { key: 'hideDownloadButton', title: LT('Hide Download Button'), desc: LT('Hides the Download button in the top navigation bar.') },
          { key: 'menuLink', title: LT('Settings Menu Link'), desc: LT('A RoUtility item above Settings in the gear menu at the top right, straight to this page.') },
        ] },
        { title: LT('Shortcuts'), rows: [
          { key: 'contextCopy', title: LT('Copy IDs on Right-Click'), desc: LT('Right-click a profile, item, model, bundle, experience, community or badge (or an empty spot on its page) for Copy User ID, Copy Asset ID and so on, with a quick confirmation.') },
        ] },
      ],
    },
    themes: {
      intro: LT('Make Roblox look the way you like: every Roblox Plus theme for free, your own colors, another font and a scrollbar that matches.'),
      groups: [
        { title: LT('Theme'), rows: [
          { key: 'customTheme', title: LT('Custom Theme'), desc: LT('Pick your own colors for Roblox: backgrounds, cards, text, links and the Play button. Start from a preset or set each color yourself.') },
          { custom: 'themeEditor', parent: 'customTheme', title: LT('Theme Editor'), desc: LT('Your colors, the theme presets and your saved themes.'), keywords: 'theme themes color colors colour palette preset presets background dark light' },
        ] },
        { title: LT('Roblox Plus Themes'), rows: [
          { custom: 'plusThemes', title: LT('Roblox Plus Themes'), desc: LT('Every app theme from Roblox Plus, free for everyone.'), keywords: 'plus premium theme themes color colour calm dynamic classic nebula nitro circuit kinetic inferno plum quantum cosmic polar charge lime lava star pixel free' },
        ] },
        { title: LT('Font'), rows: [
          { key: 'siteFont', title: LT('Website Font'), desc: LT('Roblox’s current font, Builder Sans (the one Roblox used before), your computer’s own font, or a font file you pick. Your font is saved in this browser only.'), options: [['default', LT('Roblox default')], ['builder', 'Builder Sans'], ['system', LT('System font')], ['custom', LT('Your Own Font')]], fontInput: 'custom' },
        ] },
        { title: LT('Scrollbar'), rows: [
          { key: 'scrollbarFix', title: LT('Match Scrollbar to Theme'), desc: LT('Roblox’s scrollbar follows your computer’s light or dark mode instead of Roblox’s theme. This makes it match the theme, with a see-through track.') },
          { key: 'scrollbarStyle', parent: 'scrollbarFix', title: LT('Scrollbar Style'), desc: LT('Floating hides the scrollbar until you scroll, then shows a slim bar over the page that fades out when you stop. Pick Roblox default to keep the normal scrollbar.'), options: [['floating', LT('Floating')], ['default', LT('Roblox default')]] },
        ] },
        { title: LT('Settings Menu'), rows: [
          { key: 'menuHighlight', title: LT('Selected Tab'), desc: LT('How the open tab looks in the Settings menu: a highlight with a colored bar on the left like Roblox, or just the highlight.'), options: [['fill', LT('Highlight only')], ['bar', LT('Bar and highlight')]] },
        ] },
      ],
    },
    classic: {
      intro: LT('Bring back the old Roblox look: the old logo and icons, the old names and classic faces.'),
      groups: [
        { title: LT('Logo & Icons'), rows: [
          { key: 'classicSite', offWith: ['classicSite2020'], title: LT('2017 Roblox Theme'), desc: LT('The 2017 to 2019 Roblox look: the blue top bar, the old pages and green Play buttons, with Classic Names. A Roblox Plus or custom theme keeps its colors.') },
          { key: 'classicFrontPage', parent: 'classicSite', title: LT('Classics Row'), desc: LT('A Classics row at the top of the Games page with the big games from the Roblox front page of the year you pick, with their live player counts.') },
          { key: 'classicYear', parent: 'classicFrontPage', title: LT('Classics Year'), desc: LT('Which year’s front page games show in the Classics row.'), options: [2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019].map(y => [String(y), String(y)]) },
          { key: 'oldLeftNav', parent: 'classicSite', title: LT('Old Sidebar'), desc: LT('The old left menu with this theme. It’s the same switch as Old Sidebar in the Sidebar tab, so turning one on turns on both.') },
          { key: 'oldNavIcons', parent: 'classicSite', title: LT('Old Sidebar Icons'), desc: LT('Roblox’s own icons from 2017 in the left menu. Pages Roblox didn’t have back then keep their icons.') },
          { key: 'oldTradeWindow', parent: 'classicSite', title: LT('Old Trade Window'), desc: LT('Clicking a trade on the Trades page opens it in a copy of Roblox’s old trade window, with values and prices added. Accept, Counter and Decline still go through Roblox’s own buttons. The trade details next to the list are hidden while this is on. The Trades list and the send trade page get their 2017 look too.') },
          { key: 'oldAds', parent: 'classicSite', title: LT('Old Ad Spots'), desc: LT('Ads that Roblox players made in 2016, back in the spots where they used to be. They’re only pictures saved in RoUtility: nothing to click, no tracking and nobody pays for them.') },
          { key: 'classicSite2020', offWith: ['classicSite'], title: LT('2020 Roblox Theme'), desc: LT('The 2020 Roblox look in dark mode, rebuilt from Roblox’s own 2020 styles: the Gotham font, square game tiles with likes and players, the Avatar Shop and the 2020 Avatar Editor. Turning it on turns off the 2017 theme. A Roblox Plus or custom theme keeps its colors.') },
          { key: 'oldLeftNav', parent: 'classicSite2020', title: LT('Old Sidebar'), desc: LT('The old left menu with this theme. It’s the same switch as Old Sidebar in the Sidebar tab, so turning one on turns on both.') },
          { key: 'oldAds', parent: 'classicSite2020', title: LT('Old Ad Spots'), desc: LT('Ads that Roblox players made in 2016, back in the spots where they used to be. They’re only pictures saved in RoUtility: nothing to click, no tracking and nobody pays for them.') },
          { key: 'classicLogo', title: LT('Roblox Logo'), desc: LT('Which Roblox logo shows in the top left corner: today’s, the red and white one from 2006 to 2016, or the red one with the tilted O from 2017 to 2018.'), options: [['today', LT('Today’s')], ['2016', LT('2006 to 2016')], ['2017red', LT('2017 to 2018, red')]], legacy: { true: '2016', false: 'today', 2017: 'today' } },
          { key: 'classicPremium', title: LT('Classic Premium Icon'), desc: LT('The old Premium icon next to names instead of the Roblox Plus icon.') },
          { key: 'classicVerified', title: LT('Classic Verified Badge'), desc: LT('The original verified badge next to names, with sharp corners and the brighter blue.') },
          { key: 'classicAdmin', title: LT('Classic Admin Badge'), desc: LT('The old red R logo as the Roblox admin badge next to names, and the old Administrator badge in Roblox Badges.') },
          { key: 'classicFaceThumbs', title: LT('Classic Face Thumbnails'), desc: LT('Classic faces show their flat face image on item pages again, instead of the head render Roblox uses now.') },
        ] },
        { title: LT('Old Names'), rows: [
          { key: 'classicNames', title: LT('Classic Names'), desc: LT('The old Roblox names in the menus, headings and tab titles. Pick which ones below.') },
          { key: 'classicGames', parent: 'classicNames', title: LT('Games'), desc: LT('Charts and Experiences are called Games.') },
          { key: 'classicCatalog', parent: 'classicNames', title: LT('Catalog'), desc: LT('The Marketplace is called the Catalog.') },
          { key: 'classicDevelop', parent: 'classicNames', title: LT('Develop'), desc: LT('Create in the top bar is called Develop.') },
          { key: 'classicGroups', parent: 'classicNames', title: LT('Groups'), desc: LT('Communities are called Groups.') },
          { key: 'classicPackages', parent: 'classicNames', title: LT('Packages'), desc: LT('Bundles are called Packages.') },
        ] },
      ],
    },
    chat: {
      intro: LT('The Chat in the bottom right corner and your Messages inbox.'),
      groups: [
        { title: LT('Chat'), rows: [
          { key: 'chatBot', title: LT('RoUtility Bot'), desc: LT('A RoUtility chat at the top of your Chat list. Ask it what a limited is worth, paste a trade to see if it’s a win, or ask how to do something and it finds the right feature. It’s there even if chat is turned off in your Roblox privacy settings. Only you can see it.') },
          { key: 'chatResize', title: LT('Resizable Chat'), desc: LT('Drag the top left corner of a chat window to make it bigger. Every chat window, the RoUtility Bot included, uses the same size. Double-click the corner to reset.') },
          { key: 'chatLayout', title: LT('Chat Layout'), desc: LT('Separate boxes is the chat from before, with each conversation in its own box. One window is Roblox’s new chat, with your chat list and the open conversation side by side. Roblox default keeps whichever one Roblox gives you. Reload Roblox to see the change.'), options: [['roblox', LT('Roblox default')], ['boxes', LT('Separate Boxes')], ['window', LT('One Window')]] },
          { key: 'hideChat', title: LT('Hide Chat'), desc: LT('Removes the Chat bar from the bottom right corner of the website.') },
        ] },
        { title: LT('Messages'), rows: [
          { key: 'messageTools', title: LT('Message Tools'), desc: LT('Mark All as Read and Archive All Read on your Messages page, for every page of your inbox at once, plus your unread count next to the title. Archived messages stay in the Archive tab.') },
        ] },
      ],
    },
    streamer: {
      intro: LT('Hide private details while you stream or share your screen.'),
      groups: [
        { title: LT('Streamer Mode'), rows: [
          { key: 'streamerMode', title: LT('Streamer Mode'), desc: LT('Blurs private details while you stream or share your screen. Hover over anything blurred to peek.') },
          { key: 'streamerRobux', parent: 'streamerMode', title: LT('Robux & Credit'), desc: LT('Your Robux balance and credit in the top bar.') },
          { key: 'streamerAccount', parent: 'streamerMode', title: LT('Account Info'), desc: LT('Email, phone, birthday, location, names, previous usernames, social links and the locations of your logged-in devices in Settings.') },
          { key: 'streamerPayment', parent: 'streamerMode', title: LT('Payment Info'), desc: LT('Saved cards, PayPal, billing email and address, Roblox Credit and gift card details on the Payments page.') },
          { key: 'streamerName', parent: 'streamerMode', title: LT('Your Name'), desc: LT('Your name in the top bar, the side menu and the Home greeting.') },
          { key: 'streamerAvatar', parent: 'streamerMode', title: LT('Your Avatar'), desc: LT('Your headshot in the top bar, the side menu and the Home greeting, and your avatar on your own profile and in the avatar editor.') },
          { key: 'streamerValues', parent: 'streamerMode', title: LT('Item Values'), desc: LT('RoUtility values of your avatar in the editor and the value pills on profiles.') },
        ] },
      ],
    },
    search: {
      intro: LT('Extra results in the Roblox search box at the top of every page and on the people search page.'),
      groups: [
        { title: LT('Search Box'), rows: [
          { key: 'richSearch', title: LT('Extra Results in the Search Box'), desc: LT('Extra results at the top of the Roblox search box.') },
          { key: 'searchSlash', title: LT('Press / to Search'), desc: LT('Jump to the search box from anywhere on Roblox. Use the arrow keys to move through results.') },
        ] },
        { title: LT('What Shows Up'), note: LT('Needs Extra Results in the Search Box'), rows: [
          { key: 'searchPeople', parent: 'richSearch', title: LT('People'), desc: LT('Matching players with their avatar and verified badge.') },
          { key: 'searchFriends', parent: 'richSearch', title: LT('Friends First'), desc: LT('Friends whose name contains what you type, shown first.') },
          { key: 'searchGames', parent: 'richSearch', title: LT('Top Game'), desc: LT('The best matching experience with its rating and players.') },
          { key: 'searchQuickPlay', parent: 'searchGames', title: LT('Quick Play'), desc: LT('A Play button next to the top game in search, so you can join it without opening its page.') },
          { key: 'searchItems', parent: 'richSearch', title: LT('Limiteds'), desc: LT('Matching limiteds with their price and RAP.') },
        ] },
        { title: LT('People Search'), rows: [
          { key: 'searchTerminated', title: LT('Terminated Players'), desc: LT('Roblox leaves banned accounts out of search. When the name you search belongs to a terminated account, it shows first with a Terminated label, on the people search page and in the search box, and opens their profile.') },
        ] },
      ],
    },
    menu: {
      intro: LT('The sidebar on the left: put its links in the order you like and hide the ones you don’t use, bring back the old one, collapse it and add Quick Settings under it.'),
      groups: [
        { title: LT('Layout'), rows: [
          { key: 'oldLeftNav', title: LT('Old Sidebar'), desc: LT('Roblox is moving accounts to a new left menu. This brings back the old one, with Trade Calculator, Trade Ads, Forum, the Collapse button, Quick Settings and your arranged order below. Menu sizes only work on the new menu.') },
          { custom: 'navLayout', title: LT('Arrange the Sidebar'), desc: LT('Reorder or hide Home, Messages, Newsroom, Official Store, Trade Calculator, Forum and the rest.') },
          { key: 'navCounters', title: LT('Menu Counters'), desc: LT('The numbers next to Messages, Friends and Trade in the menu, all the same size and lined up with some room from the edge, and the count on the notification bell. White is how Roblox used to show them.'), options: [['white', LT('White')], ['blue', LT('Blue')]] },
          { key: 'navCollapse', title: LT('Collapse Button'), desc: LT('A Collapse button at the bottom of the menu that shrinks it to just its icons, giving pages more room. Hover an icon for its name. Click it again to expand.') },
        ] },
        { title: LT('Under the Menu'), rows: [
          { key: 'quickSettings', title: LT('Quick Settings'), desc: LT('Who can join you and who can see you online, right under the menu on the left. Changes save to your Roblox privacy settings straight away.') },
          { key: 'qsStyle', parent: 'quickSettings', title: LT('Quick Settings Style'), desc: LT('List shows each setting on its own line, Tiles shows them as small cards side by side, and Compact shows one line with your status that opens the settings when you click it.'), options: [['list', LT('List')], ['tiles', LT('Tiles')], ['compact', LT('Compact')]] },
          { key: 'qsJoins', parent: 'quickSettings', title: LT('Show Joins'), desc: LT('Who can join you in experiences.') },
          { key: 'qsOnline', parent: 'quickSettings', title: LT('Show Online Status'), desc: LT('Who can see when you’re online.') },
          { key: 'qsTrades', parent: 'quickSettings', title: LT('Show Trade Privacy'), desc: LT('Who can send you trades.') },
          { key: 'qsInventory', parent: 'quickSettings', title: LT('Show Inventory Privacy'), desc: LT('Who can see your inventory.') },
          { key: 'qsFriendList', parent: 'quickSettings', title: LT('Show Friend List Privacy'), desc: LT('Who can see your friend list on your profile.') },
          { key: 'qsPastNames', parent: 'quickSettings', title: LT('Show Past Usernames Privacy'), desc: LT('Who can see your previous usernames on your profile.') },
          { key: 'qsBio', parent: 'quickSettings', title: LT('Show Bio Privacy'), desc: LT('Who can see your bio on your profile.') },
          { key: 'qsRotator', parent: 'quickSettings', title: LT('Show Outfit Rotator'), desc: LT('Shows while the Outfit Rotator is on, so you can stop it or open it from any page.') },
          { key: 'qsStreamer', parent: 'quickSettings', title: LT('Show Streamer Mode'), desc: LT('Turn Streamer Mode on or off from any page.') },
        ] },
      ],
    },
    home: {
      intro: LT('The Home page and Charts: what shows up and in what order.'),
      groups: [
        { title: LT('Home'), rows: [
          { key: 'homeGreeting', title: LT('Classic Greeting'), desc: LT('“Hello, your name!” with your avatar at the top of Home, the way Roblox used to welcome you back.') },
          { key: 'playtime', parent: 'homeGreeting', title: LT('Playtime Tracker'), desc: LT('Your most played experiences next to the greeting, for today, 7 days, 30 days or all time, and your playtime on each experience’s page. Counts a minute whenever you’re in an experience while a Roblox tab is open in your browser. Click Sync to save it to your RoUtility account, so it comes back if you reinstall.') },
          { key: 'wrapped', title: LT('Wrapped'), desc: LT('A Wrapped button next to Your Most Played that plays your year as a slideshow: your badges, top games, Roblox personality, Robux spent, trades and friends, ending on a picture you can share.') },
          { key: 'friendsPlaying', title: LT('Friends Playing'), desc: LT('A row on Home with the experiences your friends are in right now, most friends first, with their avatars on each tile. Updates every minute.') },
          { key: 'recentlyUpdated', title: LT('Recently Updated'), desc: LT('A Home row with your favorite and recently played experiences, newest update first. A dot marks the ones that changed since you last opened them.') },
          { key: 'genreFilters', title: LT('Genre Filters'), desc: LT('Genre chips under the Charts title. Pick one, like Obby & Platformer, to only see those experiences in every chart, then narrow it down with its subgenres.') },
          { key: 'notInterested', title: LT('Not Interested'), desc: LT('Roblox’s ⋯ tile menu with “Not interested” on every experience in Home and Charts, not just the big tiles. Undo right after, or bring them back below.') },
          { key: 'homeQuickPlay', title: LT('Quick Play'), desc: LT('A Play button on experience tiles in Home and Charts when you hover them, so you can join without opening the page.') },
          { key: 'continueOrder', title: LT('Last Played First'), desc: LT('The Continue row on Home is sorted by when you last played each experience, newest first. RoUtility knows a game was played when it sees you in it while Roblox is open in this browser.') },
          { key: 'friendsToday', title: LT('Friends Today'), desc: LT('A Home row with what your friends did today: who came online, what they started playing and for how long. Recorded while Roblox is open, only on this device.') },
          { key: 'hideSponsored', title: LT('Hide Sponsored'), desc: LT('Hides sponsored experiences on Home and in game lists.') },
        ] },
        { title: LT('Charts'), rows: [
          { key: 'randomGame', title: LT('Random Experience'), desc: LT('A button on Charts that opens a random experience from the page, for when you can’t decide.') },
          { key: 'rollSounds', parent: 'randomGame', title: LT('Roll Sounds'), desc: LT('A soft tick for each hop and a little chime when it lands.') },
        ] },
        { title: LT('Layout'), rows: [
          { key: 'homeLayout', title: LT('Arrange Home & Charts'), desc: LT('A Customize button on Home and Charts: move sections like Continue, Recommended For You or Top Trending up or down, or hide them. You can also do it right here.') },
          { custom: 'layoutPreview' },
        ] },
      ],
    },
    profiles: {
      intro: LT('Extras on player profiles, and previews when you hover a player anywhere.'),
      groups: [
        { title: LT('Profile Page'), rows: [
          { key: 'classicProfile', title: LT('Classic Profile Layout'), desc: LT('The 2022 profile layout, in your current theme.') },
          { key: 'classicBanner', parent: 'classicProfile', title: LT('Profile Background'), desc: LT('When someone sets a profile background, it shows as a banner across the top with their avatar, and behind Currently Wearing.'), keywords: 'banner background profile background fit outfit cover header' },
          { key: 'friendsLiveFirst', parent: 'classicProfile', title: LT('Online Friends First'), desc: LT('The friends row shows who’s in a game, in Studio or online first, like Roblox’s own profile. Otherwise it shows the first 9 friends in Roblox’s list order.') },
          { key: 'classicLayout', parent: 'classicProfile', title: LT('Layout'), desc: LT('Tabs keeps About and Creations in two tabs. Two Columns shows About, badges and communities on the left, and experiences, friends and favorites on the right.'), options: [['tabs', LT('Tabs')], ['columns', LT('Two Columns')]] },
          { key: 'exactCounts', title: LT('Exact Follower Counts'), desc: LT('Full follower and following numbers on profiles, like 16,734,201 instead of 16.7M.') },
          { key: 'gearFix', title: LT('Gear in Currently Wearing'), desc: LT('Roblox leaves equipped gear out of Currently Wearing when the player’s inventory is public. RoUtility adds it back. The classic layout already shows it.') },
          { key: 'mutualFriends', title: LT('Mutual Friends'), desc: LT('Friends you have in common, next to the friend counts on profiles. Click it for the list.') },
          { key: 'profileTrusted', title: LT('Trusted Friend Check'), desc: LT('Hides Add Trusted Friend on profiles when you can’t use it, like when you’re not friends yet or Roblox won’t let you add that person.') },
          { key: 'placeVisits', title: LT('Place Visits'), desc: LT('Total visits across someone’s public experiences, next to their followers on profiles.') },
          { key: 'mutualGroups', title: LT('Mutual Communities'), desc: LT('Communities you’re both in, next to mutual friends on profiles. Click it for the list.') },
          { key: 'mutualSpot', parent: 'classicProfile', title: LT('Where Mutuals Show'), desc: LT('Where mutual friends and communities go on the classic profile layout: next to the username, in the row with Friends and Followers, or in a pill by the inventory value. When there’s no room, they go next to the username.'), options: [['name', LT('Next to Username')], ['stats', LT('With Followers')], ['pill', LT('In a Pill')]] },
          { key: 'mutualPics', parent: 'classicProfile', title: LT('Pictures for Mutuals'), desc: LT('Shows up to 3 small pictures of your mutual friends and communities next to the numbers on the classic profile layout.') },
          { key: 'userOutfits', title: LT('Saved Outfits'), desc: LT('The outfits a player has saved, in a section under Currently Wearing. Click one to see everything in it.') },
          { key: 'museum', title: LT('Museum'), desc: LT('A button on profiles that puts their limiteds in a 3D room you can walk around. Click an item for its details, copy a link to share the room, and pick what’s on show in your own.'), keywords: 'museum 3d room gallery limiteds show walk share' },
          { key: 'timeMachine', title: LT('Time Machine'), desc: LT('A button on profiles that shows which limiteds they owned and what they were worth on any past day RoUtility has saved, and what changed that week.'), keywords: 'time machine history past inventory value date slider chart' },
          { key: 'lookingFor', title: LT('Looking For'), desc: LT('A button on profiles that shows the items and tags someone picked as what they want in trades on routility.io. It only shows when they picked something.'), keywords: 'looking for wants wishlist tags trade profile items' },
          { key: 'profileNotes', title: LT('Profile Notes'), desc: LT('Add private notes to anyone’s profile, like on Discord. Only you can see them.') },
          { key: 'notesBackup', parent: 'profileNotes', title: LT('Back Up Notes'), desc: LT('Once you verify with Roblox, your notes are saved to your RoUtility account so they come back on other browsers. They’re encrypted and only you can get them. Turning this off deletes the backup.') },
        ] },
        { title: LT('Everywhere'), rows: [
          { key: 'profilePreviews', title: LT('Profile Card When You Hover a Player'), desc: LT('Hover over a player’s name or avatar anywhere on Roblox to see their status, friends, followers, join date, how long you’ve been friends and bio.') },
        ] },
      ],
    },
    friends: {
      intro: LT('Your friends list, other players’ friend lists and friend requests.'),
      groups: [
        { title: LT('Friends List'), rows: [
          { key: 'friendFilters', title: LT('Friend Filters'), desc: LT('More chips next to All and Trusted on your friends list: Verified, Roblox Plus, Admin and Online, across all your friends, not just one page.') },
          { key: 'friendManage', title: LT('Manage Friends'), desc: LT('A Manage button on your friends list: search, filter by Online, Offline, Verified or Terminated, and unfriend several at once with a confirm step. Requests go one at a time.') },
          { key: 'hiddenFriends', title: LT('Show Hidden Friend Lists'), desc: LT('When Roblox hides someone’s friends, load them from RoUtility. Sends that profile’s ID to RoUtility.') },
          { key: 'revealTerminated', title: LT('Reveal Terminated Accounts'), desc: LT('Show the real name behind Account Deleted friends and open their profile.') },
          { key: 'friendsSince', title: LT('Friends Since'), desc: LT('The date under every card on any Friends list, yours or someone else’s, showing when those two became friends. Hover it to see how long ago that was. Roblox doesn’t keep a date for follows, so there isn’t one for those.') },
          { key: 'friendCardMenu', title: LT('Unfriend and Block on Friend Cards'), desc: LT('The three-dot menu Roblox only shows on terminated friends, on every card on your friends list, with Unfriend and Block. Block asks first.') },
        ] },
        { title: LT('Requests'), rows: [
          { key: 'requestFilters', title: LT('Friend Request Filters'), desc: LT('A Filter button on Requests: badges (Verified, Roblox Plus, Premium, Admin), mutual friends, friend and follower counts and join date, across all your requests. Matches show as they are found, and Ignore Matches declines only the filtered ones.') },
          { key: 'cancelRequests', title: LT('Cancel Sent Requests'), desc: LT('A Cancel Request button next to Pending on the profile of someone you sent a friend request to. Click it twice to withdraw the request.') },
          { key: 'socialMessages', parent: 'socialBadge', title: LT('Friend Request Messages'), desc: LT('When you add another RoUtility user, Add Friend lets you include a short message, and messages people send you show on your Requests page. Links and contact info aren’t allowed.') },
          { key: 'socialFilter', parent: 'socialMessages', title: LT('Filter Strong Language'), desc: LT('Hides slurs in messages you get. Turn it off to see messages exactly as they were sent.') },
        ] },
        { title: LT('Alerts'), rows: [
          { key: 'unfriendDetector', title: LT('Unfriend Detector'), desc: LT('While Roblox is open, checks your friends list about once a minute and pops up a list when someone is no longer on it, with who and when it was noticed. Your friends page shows a banner too. People you remove through RoUtility are left out. Stored only on this device.') },
          { key: 'friendHistory', title: LT('Friend History'), desc: LT('A Friend History page at roblox.com/friend-history with two columns: people who were added to your friends list and people who are no longer on it. It records what Unfriend Detector notices, so it needs Unfriend Detector on. Remove anyone with the ✕ on their row.') },
          { key: 'friendHistoryBackup', parent: 'friendHistory', title: LT('Back Up Friend History'), desc: LT('Once you verify with Roblox, your Friend History is saved to your RoUtility account so it comes back on other browsers. Rows you remove stay removed everywhere. Turning this off deletes the backup.') },
          { key: 'friendHistoryNav', parent: 'friendHistory', title: LT('Friend History in the Menu'), desc: LT('A Friend History link in the left menu, under Friends.') },
        ] },
      ],
    },
    games: {
      intro: LT('Experience pages, the Servers tab and joining games.'),
      groups: [
        { title: LT('Game Pages'), rows: [
          { key: 'gameStats', title: LT('Exact Live Stats'), desc: LT('Full visit counts instead of 44.9B+, live player and visit counts that update every 30 seconds, and how long ago the game was updated.') },
          { key: 'gameUnavailable', title: LT('Unavailable Game Details'), desc: LT('When Roblox says an experience is not accessible, like a private or taken down game, RoUtility shows what it can still find: name, creator, why it’s unavailable, favorites, likes, description, badges and passes.') },
          { key: 'gameAvatarType', title: LT('Avatar Type'), desc: LT('An Avatar Type row next to Server Size: whether the game makes everyone R6, R15, or lets players pick. Roblox doesn’t show it on the page.') },
          { key: 'gameGear', title: LT('Allowed Gear'), desc: LT('A Gear row next to Server Size with the gear types a game lets players bring in, when it allows any.') },
          { key: 'gameMaturity', title: LT('Maturity Reasons'), desc: LT('Hover the Maturity label at the top of a game page to see why it got that rating, like Violence (Occasional/Mild).') },
          { key: 'gameSpent', title: LT('You’ve Spent'), desc: LT('A row on an experience’s page with how many Robux you’ve spent in it, from the purchases Spending Breakdown has read on My Transactions.') },
          { key: 'stopTrailers', title: LT('Stop Trailer Autoplay'), desc: LT('Game trailers at the top of experience pages stay paused until you press play.') },
          { key: 'storeTotal', title: LT('Store Total'), desc: LT('What every pass in a game’s Store costs together, next to Passes.') },
          { key: 'storePlusPrice', title: LT('Plus Savings in Stores'), desc: LT('In a game’s Store, the price before your Roblox Plus discount, crossed out next to what you pay.') },
          { key: 'devProducts', title: LT('Developer Products'), desc: LT('A Developer Products row in a game’s Store with everything it sells inside the experience, like coins and boosts, and their prices.') },
          { key: 'creatorItems', title: LT('Creator’s Avatar Items'), desc: LT('An Avatar Items row in a game’s Store with clothing and accessories made by the game’s creator.') },
        ] },
        { title: LT('Servers'), rows: [
          { custom: 'serverLayout', title: LT('Arrange the Servers Tab'), desc: LT('Reorder or hide Your Private Servers, Server Regions, Servers My Friends Are In and Other Servers.') },
          { key: 'serverStats', title: LT('Server Ping & Invite Links'), desc: LT('Each server in the Servers tab shows its ping, performance and a button that copies an invite to that exact server.') },
          { key: 'serverRegions', parent: 'serverStats', title: LT('Server Regions'), desc: LT('Where each server is, a world map of every server in the game, and lists of servers per region. Sends the game and the server ids on screen to RoUtility to look them up, and the server you join when you press Play so the launch window can show its region. No account details are sent.') },
          { custom: 'preferredRegion', parent: 'serverRegions' },
          { key: 'playRegionTag', parent: 'serverRegions', title: LT('Region Under Play'), desc: LT('A small button under the Play button that shows where Play takes you, a region or Roblox picks. Click it to change.') },
          { key: 'subplacePicker', parent: 'serverRegions', title: LT('Subplace Picker'), desc: LT('A dropdown in Server Regions to browse the servers of an experience’s other places, like a large-servers place. The Friends and Other Servers lists follow your pick, Play this place joins it, and your pick is remembered for next time. Only shows when the experience has more than one place.'), keywords: 'subplace sub place places subplaces large servers other place server browser' },
          { key: 'avoidFriends', parent: 'serverStats', title: LT('Avoid Friends’ Servers'), desc: LT('When you press Play, join a server none of your online friends are in. Also in the menu under the Play button.') },
          { key: 'serverPlayerFilter', title: LT('Filter Servers by Players'), desc: LT('Min and Max boxes next to Sort By in a game’s Servers tab, to only show servers with that many players.') },
          { key: 'recentServers', title: LT('Recent Servers'), desc: LT('A Recent Servers list in a game’s Servers tab with the servers you played in lately, so you can join one again while it’s still running. RoUtility notes your server once a minute while you play.') },
          { key: 'skipLastServer', parent: 'recentServers', title: LT('Don’t Put Me Back in My Last Server'), desc: LT('When Play could put you back in the server you just left, RoUtility joins another open server. You can also block servers in the Recent Servers list. Both only last 2 days and stay on this device.') },
          { key: 'gameChanges', title: LT('What the Developer Changed'), desc: LT('On an experience’s page, shows what the developer changed in its description, name, server size or price since you last opened it.') },
          { key: 'privateServers', title: LT('Private Servers Page'), desc: LT('A Private Servers page in the sidebar with every private server you own or were invited to, when it renews, who is playing and a Join button.') },
          { key: 'privateServerToggle', title: LT('Collapse Private Servers'), desc: LT('A Hide / Show link on “Your private servers” in the Servers tab, so the public servers come first. Remembers your choice.') },
        ] },
        { title: LT('Joining'), rows: [
          { key: 'launchDetails', title: LT('Server Details When You Join'), desc: LT('Use RoUtility’s launch window instead of Roblox’s when you press Play or Join: the spinning Roblox logo, and the server’s region, players, ping, uptime and version whenever we know which server you’re joining. Off keeps Roblox’s own window.') },
        ] },
      ],
    },
    badges: {
      intro: LT('Badge pages, your progress on a game’s badges and when badges were earned.'),
      groups: [
        { title: LT('Badges'), rows: [
          { key: 'badgeStats', title: LT('Badge Stats'), desc: LT('Rarity with its difficulty, how many people won it yesterday and in total, back on every badge page.') },
          { key: 'badgeProgress', title: LT('Badge Progress'), desc: LT('How many of a game’s badges you own, with an Owned tag and earned date on each badge.') },
          { key: 'badgeTools', title: LT('Badge Search & Sort'), desc: LT('Search a game’s badges and sort them by rarity, newest or most won yesterday, or show only the ones you don’t own yet. Lists every badge, not just the first few.') },
          { key: 'badgeDates', title: LT('Badge Earned Dates'), desc: LT('When each badge was earned, under it on anyone’s profile and in their inventory’s Badges tab. Hover it for the time.') },
          { key: 'badgeManage', title: LT('Manage Badges'), desc: LT('A Manage button on your Badges in your inventory: search, filter by experience or rarity, and delete the badges you pick, with a confirm step.'), keywords: 'badge badges delete remove clean manage' },
          { key: 'badgeAutoDelete', parent: 'badgeManage', title: LT('Delete New Badges Automatically'), desc: LT('Removes badges you earn from now on, a few minutes after you get them, while a Roblox tab is open. Badges you already have stay.'), keywords: 'badge badges delete remove auto automatic new' },
        ] },
      ],
    },
    avatar: {
      intro: LT('Tools for the avatar editor.'),
      groups: [
        { title: LT('Finding Items'), rows: [
          { key: 'avatarRemember', title: LT('Remember Last Section'), desc: LT('Opens the editor where you left off, like Accessories > Head, instead of Recent every time.') },
          { key: 'avatarSandbox', title: LT('Sandbox Mode'), desc: LT('A Sandbox page in the sidebar that opens the avatar editor with every Marketplace item to try on, limiteds included, with filters for limiteds. Enlarge grows your avatar to fill the editor, in sharp 2D or 3D. Nothing you wear there changes your real avatar.') },
          { key: 'sandboxShowcase', parent: 'avatarSandbox', title: LT('Enlarge Showcase'), desc: LT('When you enlarge your Sandbox avatar, show its Outfit Worth and the items you’re wearing along the bottom.') },
          { key: 'avatarSearch', title: LT('Item Search'), desc: LT('A search box above your items, by name, asset ID or limited acronym like CWHP. Its label follows the section you’re in.') },
          { key: 'avatarLimiteds', title: LT('Limiteds Tab'), desc: LT('A Limiteds tab after Gear in Accessories with every classic limited you own, ready to wear.') },
          { key: 'avatarClearBack', title: LT('See-Through Avatar Preview'), desc: LT('Hides the sparkly backdrop behind your avatar in the Avatar editor, so your theme or background shows through.'), keywords: 'avatar background backdrop transparent see through clear sparkle' },
          { key: 'hideMakeup', title: LT('Hide Makeup Tab'), desc: LT('Removes the Makeup tab so the other tabs fit without scrolling.') },
        ] },
        { title: LT('Preview'), rows: [
          { key: 'avatarSticky', title: LT('Keep Avatar in View'), desc: LT('Your avatar, its settings and the Wearing panel stay on screen while you scroll through items.') },
          { key: 'avatarRig', title: LT('R6 / R15 Switch'), desc: LT('Switch between R6 and R15 right under your avatar, without opening Body > Scale. Also stops the switch flickering while the editor loads.') },
          { key: 'skipR6Warning', title: LT('Skip R6 Warning'), desc: LT('Switching to R6 skips Roblox’s “R6 characters have limitations” warning and switches right away. Items R6 can’t wear still come off.') },
          { key: 'keepR6', title: LT('Keep R6 With Dynamic Heads'), desc: LT('Equip dynamic heads and faces without the editor switching you to R15, and keep R6 in Avatar Preview. Off by default: some experiences show dynamic heads differently on R6.') },
        ] },
        { title: LT('Customize'), rows: [
          { key: 'accessoryAdjust', title: LT('Adjust Accessories'), desc: LT('An Adjust Accessories button under your avatar to move, rotate and resize hats and other accessories like in the Roblox app, with a 3D preview you can spin around. Saves to your avatar, within Roblox’s limits.') },
          { key: 'outfitRotator', title: LT('Outfit Rotator'), desc: LT('An Outfit Rotator button next to Create New Character that switches your avatar between characters you pick, every few minutes up to once a day, in order or shuffled. Runs while a Roblox tab is open and waits while the avatar editor is open.'), keywords: 'outfit rotate rotator cycle switch avatar characters costumes' },
          { key: 'thumbCustomize', title: LT('Customize Thumbnail'), desc: LT('A Customize Thumbnail button under your avatar. Pose your full body and headshot thumbnails with one of your emotes and set the field of view, rotation and headshot distance. Roblox’s app has this, the website doesn’t. Changes show on your profile once Roblox redraws them.') },
        ] },
        { title: LT('What You’re Wearing'), rows: [
          { key: 'avatarWearing', title: LT('Wearing Panel'), desc: LT('What your avatar has on, under the preview, with the price and R$ value of worn limiteds. Click an item to take it off.') },
          { key: 'avatarShuffle', parent: 'avatarWearing', title: LT('Shuffle Outfit'), desc: LT('A Shuffle Outfit button in the Wearing panel that puts on random clothes and accessories you own. Restore brings back what you wore before.'), keywords: 'random outfit randomize avatar surprise' },
          { key: 'avatarWearingValues', parent: 'avatarWearing', title: LT('Price and R$ Value'), desc: LT('The Price and R$ value of the limiteds you’re wearing, above your items. Off, the panel only shows what you have on.') },
          { key: 'avatarMoreAccessories', title: LT('Wear Up to 10 Accessories'), desc: LT('Wear up to 10 accessories, like 4 hats or 2 face accessories, with a normal click instead of Roblox swapping one out.') },
          { key: 'avatarMoreLayered', parent: 'avatarMoreAccessories', title: LT('Layer Clothing of the Same Type'), desc: LT('Wear more than one jacket, shirt, sweater or other layered clothing of the same type, like 2 jackets, instead of Roblox swapping one out. Click a worn piece to take it off. Shoes still swap.'), keywords: 'layered clothing jacket jackets shirt sweater two multiple stack same type' },
        ] },
        { title: LT('Free Items'), rows: [
          { custom: 'freeItems', title: LT('Get Every Free Roblox Item'), desc: LT('Adds every free item Roblox made in the Marketplace to your inventory, like classic faces, hats, clothes, bundles and emotes. Skips what you already own and never spends Robux. It goes one item every couple of seconds, so keep this tab open while it runs.') },
        ] },
      ],
    },
    account: {
      intro: LT('Extra details on your Roblox Settings pages: your devices, backup codes, betas and voice chat.'),
      groups: [
        { title: LT('Security'), rows: [
          { key: 'sessionIps', title: LT('Device IP Addresses'), desc: LT('Under each device on Settings > Security, the IP address it last used, so a login you don’t recognize is easier to spot. Streamer Mode blurs it with the rest of the list.') },
          { key: 'usernamePrice', title: LT('Username Change Price'), desc: LT('Next to your username in Settings, what changing it costs you, with the price before your Roblox Plus discount.') },
          { key: 'usernameIdeas', title: LT('Username Ideas'), desc: LT('Usernames nobody has yet, in Roblox’s Change Username window. Type a word to build them around or leave it empty, pick a style and click a name to fill it in. Nothing is bought until you press Buy.'), keywords: 'name generator aura available change code short' },
          { key: 'backupCodeDate', title: LT('Backup Code Date'), desc: LT('When your 2-Step Verification backup codes were made, next to how many you have left.') },
        ] },
        { title: LT('Account Info'), rows: [
          { key: 'betaPrograms', title: LT('Beta Programs'), desc: LT('A Beta Programs line on Settings > Account Info with the Roblox betas your account is in, like Studio early access programs.') },
        ] },
        { title: LT('Voice Chat'), rows: [
          { key: 'voiceStatus', title: LT('Voice Chat Suspension'), desc: LT('If your voice chat is suspended, Settings > Privacy says so and until when, instead of you finding out in a game.') },
        ] },
      ],
    },
    robux: {
      intro: LT('Your currency and Robux rate, your Robux balance, safer buying and your Transactions page.'),
      groups: [
        { title: LT('Money'), rows: [
          { custom: 'showLink', title: LT('Price, Value and RAP'), desc: LT('Pick which of the three show here, or anywhere else, in What to Show.') },
          { key: 'currency', title: LT('Currency'), desc: LT('Show every price and dollar amount RoUtility adds in this currency, like on routility.io. Prices are still in USD underneath and convert at today’s exchange rate.'), options: [['USD', LT('US Dollar')], ['EUR', LT('Euro')], ['GBP', LT('British Pound')], ['CAD', LT('Canadian Dollar')], ['AUD', LT('Australian Dollar')], ['JPY', LT('Japanese Yen')], ['CNY', LT('Chinese Yuan')], ['KRW', LT('Korean Won')], ['INR', LT('Indian Rupee')], ['BRL', LT('Brazilian Real')], ['MXN', LT('Mexican Peso')], ['TRY', LT('Turkish Lira')], ['CHF', LT('Swiss Franc')], ['SGD', LT('Singapore Dollar')], ['HKD', LT('Hong Kong Dollar')]] },
          { key: 'calcRobux', title: LT('Your Robux Rate'), desc: LT('What 1,000 Robux are worth to you everywhere RoUtility turns Robux into money: price hovers, Transactions, Community Funds, the Creator Hub, trades and the Trade Calculator. Use the DevEx rate ($3.80 per 1,000) or your own, like the rate you sell Robux at.'), options: [['devex', LT('DevEx rate')], ['custom', LT('Custom rate')]], rateInput: 'custom' },
          { key: 'livePrices', title: LT('Update Prices Without Reloading'), desc: LT('While you’re on a page, values and prices update every few minutes without a refresh. A number flashes green when it goes up and red when it goes down. Works on item pages and trades.'), keywords: 'live realtime real time flash price value rap change update refresh' },
          { key: 'robuxUsd', title: LT('Robux in Your Currency'), desc: LT('Hover a Robux price, like a game pass or a catalog item, to see about what it’s worth in your currency. Uses your Robux rate.') },
        ] },
        { title: LT('Exact Numbers'), rows: [
          { key: 'exactRobux', title: LT('Exact Robux Balance'), desc: LT('Your full Robux balance in the top bar, like 122,369 instead of 122K+.') },
          { key: 'exactPrices', title: LT('Exact Robux Prices'), desc: LT('Full prices on inventory items, like 3,333,333 instead of 3M+.') },
        ] },
        { title: LT('Buying'), rows: [
          { key: 'sellConfirm', title: LT('Double-Check Sales'), desc: LT('Two checks before a limited goes on sale, whatever its RAP: the price next to its RAP and Value with what you’d get, then a last one.'), keywords: 'sell limited warning confirm resale price mistake' },
          { key: 'purchaseLock', title: LT('Purchase Safety Lock'), desc: LT('Big purchases need you to hold the Buy button for a second, so a misclick can’t spend your Robux.') },
          { key: 'purchaseLockAt', parent: 'purchaseLock', title: LT('Lock Purchases From'), desc: LT('Purchases at or above this price need the hold.'), options: [['0', LT('Every purchase')], ['100', LT('100 Robux')], ['1000', LT('1,000 Robux')], ['10000', LT('10,000 Robux')], ['100000', LT('100,000 Robux')]] },
          { key: 'buyBalance', title: LT('Balance After Purchase'), desc: LT('Roblox’s Buy window shows how many Robux you’ll have left after the purchase, right above the Buy button.') },
        ] },
        { title: LT('Sending Robux'), rows: [
          { key: 'sendRobux', title: LT('Send Robux in the Browser'), desc: LT('Send Robux to a friend from their profile, or from the friends list on the Buy Robux page, without opening the Roblox app. Pick an amount, check who it’s going to, then send. Roblox still decides who you can send to and how much.') },
          { key: 'transferLimits', title: LT('Transfer Limits Left'), desc: LT('On Settings > Robux, how many Robux you’ve sent in the past day and month and how many you can still send, plus the limit for a single transfer.') },
        ] },
        { title: LT('Roblox Plus'), rows: [
          { key: 'plusDetails', title: LT('Plus Details'), desc: LT('On the Roblox Plus page: when Plus renews, the price and where you’re billed, when your next discount unlocks, what your Plus savings are worth in your currency and what Plus has cost you so far.') },
        ] },
        { title: LT('Transactions'), rows: [
          { key: 'txUsd', title: LT('Transactions in Your Currency'), desc: LT('About what every amount on My Transactions is worth in your currency, plus a Net line under the summary showing what you made or spent overall. Uses your Robux rate.') },
          { key: 'txGross', title: LT('Sale Price Before Fees'), desc: LT('When you sell a Roblox Limited, My Transactions shows what it sold for before Roblox’s 30% fee, next to the Robux you got.') },
          { key: 'txFilters', title: LT('Transaction Filters'), desc: LT('Filter any transaction list by amount, community or user, item or experience, and pending or completed, with the Robux total of the matches. Pick Sales and an item to see what it’s earned. Roblox only hands out 100 transactions at a time, so matches show up as RoUtility checks further back.') },
          { key: 'txSpending', title: LT('Spending Breakdown'), desc: LT('A Spending button next to Buy Robux on My Transactions. It opens your total spent and what you’ve spent on each creator, experience, item type and month, for all time or a date range, with search. RoUtility reads your purchases while it’s open and saves them on this device, so later visits only check for new ones. Roblox only sends about 500 a minute, so a long history takes a few minutes the first time.') },
          { key: 'txExport', title: LT('Export to CSV'), desc: LT('A button on any transaction list that downloads every row of that type, not just the page you’re on, as a spreadsheet.') },
        ] },
      ],
    },
    items: {
      intro: LT('Prices, tags, charts, resellers and owners on limited items.'),
      groups: [
        { title: LT('Marketplace'), rows: [
          { key: 'catalogSmartSearch', title: LT('Real Items First'), desc: LT('When you search the Marketplace, Roblox’s own items that match show first, even offsale ones, instead of being buried under copies. Limited acronyms like RSTF or Emp find the real item too.') },
          { key: 'catalogRobloxOnly', title: LT('Only Roblox Items'), desc: LT('Every Marketplace search starts with the Creator filter set to Roblox, so you see Roblox’s own items and none of the UGC. Switch the filter to All Creators to see everything for that search.') },
          { key: 'catalogRecent', title: LT('Recently Updated Sort'), desc: LT('A Recently Updated choice in the Marketplace sort menu. It shows Roblox items that went limited, came back on sale or went on sale, newest first, with what happened and when.'), keywords: 'went limited back on sale newest' },
          { key: 'catalogVerified', title: LT('Verified Creators Filter'), desc: LT('A Verified button next to the Marketplace filters. Turn it on and searches only show items from verified creators, so copies and low-effort uploads are left out. It stays on until you turn it off.') },
          { key: 'marketplaceValues', title: LT('Prices on Marketplace Items'), desc: LT('The RoUtility price under the Robux price on limited items in the Marketplace.') },
          { key: 'catalogOwned', title: LT('Owned Tag in the Marketplace'), desc: LT('An Owned tag on items and bundles you already have while you browse the Marketplace. Your avatar items are checked once and saved for a few hours, and new ones are added as you get them.') },
          { key: 'catalogCopies', title: LT('Copies Left in the Marketplace'), desc: LT('A tag like 225/3,000 left on UGC Limiteds that are still for sale, so you can see the stock without opening each item.') },
        ] },
        { title: LT('Item Page Values'), rows: [
          { key: 'itemPrices', title: LT('Price Box on Limited Pages'), desc: LT('Values from routility.io on limited item pages. Pick the lines you want below.') },
          { key: 'itemUsd', parent: 'itemPrices', title: LT('Price in Your Currency'), desc: LT('What the item is worth in your currency, next to its Robux price. Hover it for the RoUtility Value when the item has one.') },
          { key: 'itemDemand', parent: 'itemPrices', title: LT('Demand'), desc: LT('How much traders want it, like High or Very Low.') },
          { key: 'itemCopies', parent: 'itemPrices', title: LT('Copies'), desc: LT('How many copies of it exist.') },
          { key: 'itemHoardStats', parent: 'itemPrices', title: LT('Premium Copies & Hoarded'), desc: LT('How many copies Premium members hold, and how much of the item is hoarded.') },
          { key: 'itemMarketStats', parent: 'itemPrices', title: LT('Market Cap, Existing & Sentiment'), desc: LT('More rows from routility.io: what all copies are worth together, how many copies still exist, the value team’s sentiment on rares and their notes on the value.') },
          { key: 'itemChange', parent: 'itemPrices', title: LT('Price Change'), desc: LT('How much its RoUtility price moved in the last 30 days, like +$120 (8%) in 30 days.') },
          { key: 'itemOwnedRow', parent: 'itemPrices', title: LT('You Own'), desc: LT('How many copies you own, with their serial numbers.') },
          { key: 'itemTradesRow', parent: 'itemPrices', title: LT('Recent Trades'), desc: LT('How many times it was traded lately. Click See trades to see each trade, who traded and what every item was worth at the time.') },
        ] },
        { title: LT('Item Page Extras'), rows: [
          { key: 'itemSize', title: LT('Size'), desc: LT('A Size line on accessory pages with how big the accessory really is in studs, like 1.6 × 0.6 × 1.6 studs, so you can spot oversized ones before you buy.') },
          { key: 'itemProps', title: LT('Properties'), desc: LT('Icons on item pages for what an item has, like Particles or PBR Texture. Hover one to see the exact numbers.') },
          { key: 'lastOnSale', title: LT('Last On Sale'), desc: LT('A Last On Sale line on off-sale items: the last price Roblox sold it for and when its listing last changed, like Jun 5, 2024 for R$ 250.') },
          { key: 'itemUploader', title: LT('Uploaded By'), desc: LT('When someone other than the listed creator uploaded an item’s mesh and textures, like group items or Roblox items made by UGC artists, shows who with their picture and @username.') },
          { key: 'itemSaleDetails', title: LT('Sale Details'), desc: LT('Lines on item pages with what Roblox loads but doesn’t show: which game sells it, how many are left, the limit per person, when the sale ends and how many times it was restocked.') },
          { key: 'priceWar', title: LT('Price War'), desc: LT('A Price War link under Best Price on limiteds you’re selling. Pick Undercut or Match cheapest and a lowest price, and every 5 minutes RoUtility lowers your listing when someone lists under you, while Chrome is open. It never goes under your lowest price and never raises it.'), keywords: 'price war undercut sell selling resell listing cheapest lowest match' },
          { key: 'itemResale', title: LT('Seller Fee'), desc: LT('A Seller Fee line on resellable items: how much Roblox keeps when you sell one, and the lowest price you can list it for.') },
          { key: 'itemAcquired', title: LT('Acquired'), desc: LT('An Acquired line on item pages for things you own, like Oct 1, 2026, 9 days ago.') },
          { key: 'friendsOwn', title: LT('Friends Who Own It'), desc: LT('A chip on item pages with how many of your friends own the item. Click it for the list.') },
          { key: 'hiddenItems', title: LT('Hidden Item Details'), desc: LT('When an item’s page is hidden, like an archived or unreleased item, RoUtility rebuilds it from what Roblox still shares: picture, creator, type, dates, favorites and description.') },
        ] },
        { title: LT('Prices & Chart'), rows: [
          { key: 'usdChart', title: LT('Price Chart in Your Currency'), desc: LT('A switch between Robux and your currency on the Price Chart.') },
          { key: 'itemTags', title: LT('Item Tags'), desc: LT('Flags rare, projected and hoarded items and values to be careful with, like low data or manipulated, on item pages, trades, the Marketplace and the calculator.') },
          { key: 'itemSimilar', title: LT('Limiteds at a Similar Price'), desc: LT('A row of limiteds worth about the same, above Recommendations on item pages.') },
        ] },
        { title: LT('Try On & Explore'), rows: [
          { key: 'avatarPreview', title: LT('Avatar Preview'), desc: LT('A Preview button next to Try On that shows the item on your avatar in 3D. Drag to turn it, switch R6 / R15, and take your worn items on or off.') },
          { key: 'itemTemplate', title: LT('Item Template'), desc: LT('A Template row on item pages that opens the original picture an item is made from, like a shirt template or a hat’s texture, so you can save it.') },
          { key: 'tryInGame', title: LT('Try In-Game'), desc: LT('A Try In-Game button on item and bundle pages. It opens Avatar Sandbox with the item already on your avatar, so you can see it in a real game before you buy.') },
          { key: 'tryOnKeepWorn', title: LT('Keep Your Hats on Try On'), desc: LT('Roblox’s Try On on item pages keeps the hats and accessories you’re wearing instead of taking them all off, even past 3 hats, up to 10 accessories.') },
          { key: 'itemExplorer', title: LT('Studio Explorer for Items'), desc: LT('A button on item pages that opens the item like Roblox Studio would: its Explorer tree and every property, with links to its meshes and textures, and a download of the model file.') },
        ] },
        { title: LT('Resellers & Owners'), rows: [
          { key: 'resellerDeals', title: LT('Reseller Deals'), desc: LT('How far each reseller listing is under or over RAP.') },
          { key: 'owners', title: LT('Owners List'), desc: LT('Owners view next to Resellers, with Plus/Premium, All and Hoards filters.') },
        ] },
      ],
    },
    inventory: {
      intro: LT('Values, search and the real order in inventories, favorites and badges.'),
      groups: [
        { title: LT('Values'), rows: [
          { key: 'inventoryValues', title: LT('Value Pills on Profiles and Inventories'), desc: LT('RoUtility prices on inventory and profile items, and a value pill on profiles.') },
          { custom: 'showLink', title: LT('Price, Value and RAP'), desc: LT('Pick which of the three show here, or anywhere else, in What to Show.') },
          { key: 'profileShort', parent: 'inventoryValues', title: LT('Short Numbers on Profiles'), desc: LT('Show the profile pills like 7.27M+ instead of 7,270,616. The + means it was rounded down. Hover a pill for the exact number.') },
          { key: 'profilePills', parent: 'inventoryValues', title: LT('Profile Pill Style'), desc: LT('How the Value, RAP and Price pills look on profiles, inventories and trades.'), options: [['joined', LT('Combined')], ['separate', LT('Separate')], ['gray', LT('Minimal')], ['price', LT('Price and RAP')]] },
          { key: 'ownedSince', title: LT('How Long They’ve Owned It'), desc: LT('How long each item has been in anyone’s inventory, next to its creator, like By Roblox, 3y. Hover it for the exact date.') },
        ] },
        { title: LT('Finding Things'), rows: [
          { key: 'inventorySearch', title: LT('Inventory Search'), desc: LT('Search a whole inventory category by name, asset ID or limited acronym like RSTF, not just the current page.') },
          { key: 'inventoryLimiteds', title: LT('Limiteds Category'), desc: LT('A Limiteds category under Accessories in any inventory, with every limited sorted by RAP, serials and on-hold items marked.') },
          { key: 'clothesManage', title: LT('Manage Classic Clothing'), desc: LT('A Manage button on your Classic Clothing in your inventory: search your T-Shirts, Shirts and Pants and delete the ones you pick, with a confirm step. Roblox doesn’t let you delete clothing made by Roblox or limiteds.'), keywords: 'clothing clothes shirt shirts pants t-shirt tshirt delete remove clean manage' },
          { key: 'listOrder', title: LT('Fix Shuffled Order'), desc: LT('Puts favorites and badges on other people’s pages back in their real order. Roblox currently shows them shuffled.') },
        ] },
      ],
    },
    trading: {
      intro: LT('Values, previews and safety checks for every trade you send or receive, plus trade ads from routility.io.'),
      groups: [
        { title: LT('Values'), rows: [
          { key: 'tradeValues', title: LT('Prices and Values in Trades'), desc: LT('RAP, RoUtility Value and price on every item in a trade, totals for each side, and the RAP, Value and price difference pills between the two sides.') },
          { key: 'tradePills', parent: 'tradeValues', title: LT('Gain or Loss Pills in Your Trade List'), desc: LT('Each trade in your Trades list gets two pills with how much you gain or lose. Pick which two. The lines inside a trade are set in What to Show.'), options: [['rap-usd', LT('RAP and Price')], ['value-usd', LT('Value and Price')], ['rap-value', LT('RAP and Value')]] },
          { custom: 'showLink', title: LT('Price, Value and RAP'), desc: LT('Pick which of the three show here, or anywhere else, in What to Show.') },
          { key: 'tradeOwnership', title: LT('Ownership Check'), desc: LT('Warns when someone in a trade no longer owns an item they put in it, and marks that item.') },
          { key: 'tradeItemCard', title: LT('Item Card When You Hover'), desc: LT('Hover over an item in a trade to see its value, a 30-day chart, RAP, demand and copies.') },
          { key: 'itemCardEverywhere', parent: 'tradeItemCard', title: LT('Item Card When You Hover, Everywhere'), desc: LT('The same hover card on limited items in the Marketplace, inventories and profiles, not just trades.') },
        ] },
        { title: LT('Trade List'), rows: [
          { key: 'tradePreview', title: LT('Peek at a Trade From the List'), desc: LT('Pause on a trade in the list to see both sides’ items, their value and the difference without opening it.') },
          { key: 'tradeAnalyze', title: LT('Analyze Button'), desc: LT('An Analyze button on trades that shows how each item in the trade has been traded lately, with who traded and what everything was worth.') },
          { key: 'tradeProof', title: LT('Proof Button'), desc: LT('A Proof button on trades: a clean picture of the trade plus the text for a value request on the RoUtility Discord, filled in and ready to copy. Hide prices or RAP in the picture if you want.') },
          { key: 'tradeFilter', title: LT('Search Trades by Item or Player'), desc: LT('A search box above the trade list that finds every trade with the item or player you type, loading older trades as it goes.') },
          { key: 'tradeAge', title: LT('Trade Age'), desc: LT('How long ago each trade was sent on the trade list. Hover it for the exact time and when it expires.') },
          { key: 'tradeAllowance', title: LT('Free Trades Left'), desc: LT('Under Trades, how many of your free trades are left this month, or Unlimited trades if you have Roblox Plus.') },
          { key: 'tradeFilterInfo', title: LT('Your Trade Filter Under Trades'), desc: LT('Under Trades, your trade quality filter and who can send you trades, so you know why some trades never arrive. Click either one to change it.') },
          { key: 'tradeKeys', title: LT('Arrow Keys Move Between Trades'), desc: LT('Press ↑ and ↓ to move between trades in the list.') },
          { key: 'quickTrade', title: LT('Quick Trade'), desc: LT('A button next to Trades, and a Quick Trade command in the command palette: type a username or paste a profile link and the trade opens straight away. It checks first that you can trade with them, and keeps the people you traded with last one click away.'), keywords: 'quick trade open send username link profile recent' },
          { key: 'tradeCleanup', title: LT('Clean Up Trades'), desc: LT('A button next to Trades that declines or cancels a batch of trades at once: the ones you overpay in, the ones with items someone no longer owns, outbound ones that got worse for you since you sent them or are over a day old, or all of them. It shows the list and asks before doing anything.') },
          { key: 'massSend', title: LT('Mass Send'), desc: LT('A Mass Send page, opened from a button next to Trades: set up one offer and send it to people who own what you want, found through RoUtility’s owner list or Trade Ads. Right before each trade it checks their inventory, skips anyone who no longer has the item, and waits out Roblox’s limits on its own.'), keywords: 'mass send trade many bulk owners spam offer' },
          { key: 'oldTradeSearch', title: LT('Search Old Trades'), desc: LT('Find any trade you ever completed by item, serial, UAID or player, and see your very first one. It’s in the menu next to Trades. Your trades are saved on this device only, and loading them all can take a while.') },
          { key: 'dreamItem', title: LT('Dream Item'), desc: LT('A Dream Item page, opened from a button next to Trades: pick a limited you want and see up to three trades that could get you there from what you own, with people who might say yes. Open Trade fills in both sides for you, and nothing is sent until you press Send.'), keywords: 'dream item goal trade up route path upgrade target' },
        ] },
        { title: LT('Before You Send'), rows: [
          { key: 'tradePartnerHistory', title: LT('Trade History With Them'), desc: LT('On the trade window and on profiles: how many trades you’ve had with that person and how many went through, and every trade routility.io tracked for them with anyone, with the Value and USD each one gained or lost.'), keywords: 'trade history partner their trades report scam botter net value routility' },
          { key: 'profileTrade', title: LT('Trade Button on Profiles'), desc: LT('A Trade button next to Add Friend on profiles. When you can’t trade with someone, it says Can’t Trade, and hovering it shows why.'), keywords: 'trade send trade profile button shortcut can trade privacy' },
          { key: 'tradeSort', title: LT('Sort Trade Inventories by Price'), desc: LT('When you make or counter a trade, both inventories open with the most valuable items first, so the best items are always on page one. Big inventories take a few extra seconds to load.') },
          { key: 'tradeSearch', title: LT('Smarter Inventory Search'), desc: LT('Searching an inventory while you make or counter a trade also finds items by acronym, like CWS for Clockwork’s Shades, and shows suggestions as you type.') },
          { key: 'tradeSendSummary', title: LT('Send Offer Summary'), desc: LT('When you press Make Offer, the confirm window shows what each side is worth (value and RAP) and the difference. If you’d overpay past your warning level, you tick “I’ve reviewed this trade” before Send works.') },
          { key: 'tradeWarning', title: LT('Overpay Warning'), desc: LT('A warning while you build or counter a trade where you give a lot more value than you get.') },
          { key: 'tradeWarnAt', parent: 'tradeWarning', title: LT('Warn When I Give'), desc: LT('How much more than the other side your offer has to be worth before the warning shows.'), options: [['10', LT('10% more')], ['15', LT('15% more')], ['25', LT('25% more')], ['50', LT('50% more')]] },
          { key: 'tradeWarnSerials', parent: 'tradeWarning', title: LT('Skip Special Serials'), desc: LT('No overpay warning, and no “I’ve reviewed this trade” box, when you’d get a special serial like #1, #777 or #1234.'), keywords: 'serial special low number overpay op warning off' },
        ] },
        { title: LT('Trade Ads'), rows: [
          { key: 'tradeAds', title: LT('Trade Ads'), desc: LT('A Trade Ads page at roblox.com/trade-ads: see what people are offering and asking for, with values, and send them a trade in one click. Post your own ad from your limiteds after signing in with Roblox.') },
          { key: 'tradeAdsNav', parent: 'tradeAds', title: LT('Trade Ads in the Menu'), desc: LT('A Trade Ads link in the left menu, under Trade.') },
        ] },
      ],
    },
    calculator: {
      intro: LT('A Trade Calculator page to build and compare any trade, plus how it works.'),
      groups: [
        { title: LT('Calculator'), rows: [
          { key: 'tradeCalculator', title: LT('Trade Calculator'), desc: LT('A Trade Calculator page: build both sides from every limited or a player’s inventory, add Robux or cash, and compare RAP, price and the verdict.') },
          { key: 'calcLinks', parent: 'tradeCalculator', title: LT('Item Page Link'), desc: LT('A “Value it in the Trade Calculator” link on limited item pages.') },
          { key: 'calcRemember', parent: 'tradeCalculator', title: LT('Remember Last Trade'), desc: LT('Your last trade is still there when you come back. Off, the calculator starts empty every time.') },
        ] },
        { title: LT('Values'), note: LT('Needs Trade Calculator'), rows: [
          { key: 'calcVerdict', parent: 'tradeCalculator', title: LT('Verdict Based On'), desc: LT('Whether the verdict compares the price estimate or RAP.'), options: [['usd', LT('Price est.')], ['rap', 'RAP']] },
          { key: 'calcRobuxRap', parent: 'tradeCalculator', title: LT('Count Added Robux in the Price'), desc: LT('Robux you add to a side count toward the price estimate at your Robux rate, which you can change under Robux. Off, Robux only count toward RAP.') },
          { key: 'calcPercents', parent: 'tradeCalculator', title: LT('Percentages'), desc: LT('How much more one side is worth, in %, next to the differences and the verdict.') },
          { key: 'calcEven', parent: 'tradeCalculator', title: LT('Even It Out'), desc: LT('Suggests items that would close the gap when one side is worth more.') },
        ] },
        { title: LT('Layout'), note: LT('Needs Trade Calculator'), rows: [
          { key: 'calcSort', parent: 'tradeCalculator', title: LT('Sort Items By'), desc: LT('How the item browser is sorted when you open the calculator.'), options: [['usd-desc', LT('Price (High)')], ['usd-asc', LT('Price (Low)')], ['rap-desc', LT('RAP (High)')], ['rap-asc', LT('RAP (Low)')], ['name-asc', LT('Name (A-Z)')]] },
          { key: 'calcSlots', parent: 'tradeCalculator', title: LT('Starting Slots'), desc: LT('How many slots each side starts with. You can still add or remove slots.'), options: [['4', LT('4 slots')], ['8', LT('8 slots')], ['12', LT('12 slots')]] },
          { key: 'calcShot', parent: 'tradeCalculator', title: LT('Screenshot Button'), desc: LT('Show a preview with Copy and Download, or copy the image straight away.'), options: [['preview', LT('Show preview')], ['copy', LT('Copy straight away')]] },
        ] },
      ],
    },
    forum: {
      intro: LT('Roblox shut its forums down in 2017. RoUtility brings them back: threads, replies, Top Posters and moderators, right on roblox.com.'),
      groups: [
        { title: LT('Forum'), rows: [
          { key: 'forum', title: LT('RoUtility Forum'), desc: LT('The good old days are back. The classic Roblox forum lives again at roblox.com/forum, the way it used to be: Off Topic, Let’s Make a Deal, Scripters and more.') },
          { key: 'forumTopLink', parent: 'forum', title: LT('Forum in the Top Bar'), desc: LT('Forum back in the top bar where it belongs, taking Robux’s spot.') },
        ] },
        { title: LT('Look'), rows: [
          { key: 'forumStyle', parent: 'forum', title: LT('Style'), desc: LT('Modern, or Classic 2017: the old forum’s blue header bars, big light titles and Source Sans, in your Roblox theme’s colors. Also under Customize on the forum.'), options: [['modern', LT('Modern')], ['classic', LT('Classic 2017')]] },
          { key: 'forumDensity', parent: 'forum', title: LT('Density'), desc: LT('How much room rows and posts get.'), options: [['comfortable', LT('Comfortable')], ['compact', LT('Compact')]] },
          { key: 'forumAvatars', parent: 'forum', title: LT('Avatars'), desc: LT('Full-body avatars like the old forum, round headshots, or none.'), options: [['full', LT('Full Body')], ['headshot', LT('Headshot')], ['off', LT('Off')]] },
          { key: 'forumLast', parent: 'forum', title: LT('Last Post'), desc: LT('The last poster’s headshot and how long ago they posted, or just the date and their name.'), options: [['headshot', LT('Headshot')], ['text', LT('Text Only')]] },
        ] },
        { title: LT('Poster Stats'), rows: [
          { key: 'forumStatJoined', parent: 'forum', title: LT('Joined'), desc: LT('When the poster made their Roblox account.') },
          { key: 'forumStatPosts', parent: 'forum', title: LT('Total Posts'), desc: LT('How many posts they’ve made on the forum.') },
          { key: 'forumStatValue', parent: 'forum', title: LT('Value'), desc: LT('Their limiteds’ price, the same blue pill as on profiles.') },
          { key: 'forumStatRap', parent: 'forum', title: LT('RAP'), desc: LT('Their limiteds’ total RAP, the same green pill as on profiles.') },
          { key: 'forumStatGroup', parent: 'forum', title: LT('Community'), desc: LT('Their primary community under their stats.') },
        ] },
      ],
    },
    communities: {
      intro: LT('Community pages, your list of communities and the Configure pages of the ones you run.'),
      groups: [
        { title: LT('Community Pages'), rows: [
          { key: 'groupFriends', title: LT('Friends in Community'), desc: LT('A Friends pill next to the member count with your friends who are in it. Your friends\u2019 communities are checked once and saved for a day, so it\u2019s instant after the first time.') },
          { key: 'groupDetails', title: LT('Exact Numbers'), desc: LT('The exact member count instead of 570.2K+, your rank number on your role, and on communities you run, Community Funds with what they’re worth in your currency.') },
          { key: 'groupFind', title: LT('Find a Member'), desc: LT('A search box in the Members list. Type a username to see if they’re in the community and what their role is, even in communities with millions of members.') },
          { key: 'groupOnline', title: LT('Online Members'), desc: LT('Automatically scan the whole community member list for online members. Filter by In Game or a place ID, see game titles and icons, and join shared servers.') },
          { key: 'groupCreated', title: LT('Created Date'), desc: LT('When the community was made, as a pill under its name. Handy for spotting brand new copycat or scam communities.') },
          { key: 'groupJoined', title: LT('Joined Date'), desc: LT('When you joined the community, as a pill under its name. To read it, RoUtility makes an API key named RoUtility on your Roblox account, with no permissions, used only from your browser.') },
          { key: 'groupHiddenGames', title: LT('Hidden Experiences'), desc: LT('Experiences a community owns that aren’t listed on its page, like test places and old games, in their own section under Experiences.') },
          { key: 'groupFullDesc', title: LT('Full Descriptions'), desc: LT('Shows a community’s whole description on its page, instead of three lines and a More button.') },
        ] },
        { title: LT('Your Communities'), rows: [
          { key: 'groupManage', title: LT('Manage My Communities'), desc: LT('A Manage link next to See All: search, sort by rank or size, filter Owned or Staff, and leave several at once with a confirm step.') },
          { key: 'groupCount', title: LT('Community Count'), desc: LT('How many communities you’re in out of how many you can join, under Communities in the side list.') },
          { key: 'groupAdmin', title: LT('Admin Tools'), desc: LT('On Configure: what Community Funds and Revenue are worth in your currency, and Export CSV on the Audit Log.') },
        ] },
      ],
    },
    notifications: {
      intro: LT('Desktop notifications from Chrome, even when Roblox isn’t open. New limiteds arrive live from RoUtility; trades are checked once a minute. Chrome has to be running.'),
      groups: [
        { title: LT('Trades'), rows: [
          { key: 'notifyInbound', title: LT('Trade Received'), desc: LT('Someone sent you a trade. Shows who and what each side is worth.') },
          { key: 'notifyOutbound', title: LT('Trade Sent'), desc: LT('A trade you sent, including ones sent from your phone.') },
          { key: 'notifyCompleted', title: LT('Trade Completed'), desc: LT('A trade went through.') },
          { key: 'notifyDeclined', title: LT('Trade Declined'), desc: LT('Someone declined a trade you sent.') },
        ] },
        { title: LT('Limiteds'), rows: [
          { key: 'notifyLimiteds', title: LT('New Roblox Limiteds'), desc: LT('The moment RoUtility spots a new Roblox limited, or a Roblox item that just went limited. Shows its price and how many copies there are.') },
          { key: 'notifyUgc', title: LT('New UGC Limiteds'), desc: LT('New UGC limiteds and UGC items that went limited. Free ones and ones with 5 copies or fewer are skipped, but there are still a lot, so it’s off by default.') },
        ] },
        { title: LT('Price Alerts'), rows: [
          { key: 'priceAlerts', title: LT('Price Alerts'), desc: LT('A Price Alert link under Best Price on limited items. Set a Robux price and get a notification when someone lists it at or below that. RoUtility never buys anything.') },
          { custom: 'priceAlertList', title: LT('Your Alerts'), desc: LT('Items you’re watching.') },
        ] },
        { title: LT('Discord'), rows: [
          { custom: 'discordHook', title: LT('Discord Webhook'), desc: LT('Posts notifications to a Discord channel, even when the desktop ones are off. In Discord: Server Settings, Integrations, Webhooks, New Webhook, then Copy Webhook URL. Paste it here. Saving gives the webhook the RoUtility name and logo.') },
        ] },
        { title: LT('Check'), rows: [
          { custom: 'notifyTest', title: LT('Test Notification'), desc: LT('Sends a sample notification. If nothing shows up, notifications for Chrome are turned off in your computer’s settings.') },
        ] },
      ],
    },
    create: {
      intro: LT('Upgrades for create.roblox.com: the Creator Store, your experiences, Kids & Select, your development items and your money.'),
      groups: [
        { title: LT('Creator Store'), rows: [
          { key: 'createScanner', title: LT('Script Scanner'), desc: LT('On model and plugin pages, RoUtility opens the file and checks every script for backdoor signs: require() by asset id, loadstring, getfenv, hidden text, web requests. The result shows in Roblox’s “contains scripts” bar as High Risk or to Review, and the Explorer button shows every script with the risky lines marked.') },
          { key: 'createStoreDates', title: LT('Store Card Dates'), desc: LT('A line under every Creator Store result with when it was last updated, and who updated it for group assets, so old or abandoned models are easy to skip.') },
          { key: 'createVersion', title: LT('Asset Version'), desc: LT('A Version line on Creator Store pages with how many times the creator has saved the asset. If it jumps, the model changed since you last used it.') },
        ] },
        { title: LT('Dashboard'), rows: [
          { key: 'createIds', title: LT('Experience IDs'), desc: LT('Universe ID and Place ID with one-click copy on every experience overview, plus a Servers button.') },
          { key: 'createSafety', title: LT('Restriction Tags'), desc: LT('Tags on your experiences in Creations when Roblox restricts them, like Hidden from discovery or Updates blocked, so you know why a game isn’t showing up.') },
          { key: 'createSelect', title: LT('Kids & Select Progress'), desc: LT('A bar under each experience in Creations with its highly engaged players against the 250 Roblox needs before Kids and Select players can find it, or Eligible once it’s in.') },
          { key: 'createTier', title: LT('Publishing Tier'), desc: LT('A badge next to Create Experience with your publishing tier, Private, Trusted or Everyone. Hover it to see which checks you’ve done and what’s left.') },
          { key: 'combineConfigure', title: LT('Combine Configure Items'), desc: LT('One Configure item in an experience’s ⋯ menu instead of both Configure this Place and Configure this Experience.') },
          { key: 'createDevItems', title: LT('Development Item Tools'), desc: LT('Hover a row in Development items to copy its rbxassetid://, open it in the Explorer, download the file or open it in the Store.') },
          { key: 'createDevex', title: LT('DevEx Breakdown'), desc: LT('A card on the DevEx page with how many of your Robux cash out at $0.0035 and how many at $0.0038, the exact total, your last cash-out and when you can cash out next.') },
          { key: 'createO18', title: LT('18+ DevEx Rate'), desc: LT('On each experience overview, whether its Robux from players 18 and over can cash out at the higher $0.0054 rate, and what to change if it can’t.') },
          { key: 'createBenchmark', title: LT('Compared to Similar Experiences'), desc: LT('A card on each experience overview with your retention, playtime, home page play rate and spending next to the average and top 10% of experiences in your genre.') },
          { key: 'createLaunches', title: LT('Public Launches Left'), desc: LT('Next to your publishing tier in Creations, how many more experiences Roblox lets you make public right now.') },
          { key: 'createFees', title: LT('Limited Resale Split'), desc: LT('In Avatar items, how a Limited’s resale price is split between the seller, you and Roblox, plus the copy and restock limits.') },
          { key: 'createHolds', title: LT('Pending Sales Total'), desc: LT('Above Transactions, how many Robux from your sales are still pending and from how many sales.') },
          { key: 'createUsd', title: LT('Creator Hub in Your Currency'), desc: LT('About what Robux amounts are worth in your currency, at your Robux rate, like in Transactions.') },
        ] },
      ],
    },
    fun: {
      intro: LT('Just for fun. These only change what you see on your own screen: nobody else sees them, and nothing on your account changes.'),
      groups: [
        { title: LT('Robux'), rows: [
          { key: 'fakeRobux', title: LT('Fake Robux'), desc: LT('Show any Robux balance you want everywhere on Roblox: the top bar, the Robux menu and every purchase window, which uses it to work out what you can afford. Turn on Fake Purchases too if you want buying to be fake.') },
          { key: 'fakeRobuxMode', parent: 'fakeRobux', title: LT('Balance'), desc: LT('Pick any amount, or multiply the Robux you really have so it still moves with your real balance.'), options: [['amount', LT('Pick an amount')], ['mult', LT('Multiply your Robux')]], legacy: { '1.5': 'mult', '2': 'mult', '3': 'mult', '5': 'mult', '10': 'mult', '100': 'mult', '1000': 'mult', '10000': 'mult', '100000': 'mult', '1000000': 'mult', '10000000': 'mult', '100000000': 'mult', '1000000000': 'mult' }, robuxInput: 'amount', amountKey: 'fakeRobuxAmount', multInput: 'mult', multKey: 'fakeRobuxMult', multFrom: 'fakeRobuxMode' },
        ] },
        { title: LT('Purchases'), rows: [
          { key: 'fakeBuy', title: LT('Fake Purchases'), desc: LT('Buy items, bundles, game passes and developer products like normal, through Roblox’s own purchase window and Purchase Completed screen. Your balance goes down and the item shows as owned, in your inventory too, but no Robux are spent and nothing is added to your account. Hats and other accessories also show up in the Avatar editor, and you can put them on there. Only you see them on your avatar. Real item purchases are blocked while this is on.') },
          { custom: 'funItems', parent: 'fakeBuy', title: LT('Your Fake Items'), desc: LT('Everything you’ve fake bought. Remove one to get its Robux back.') },
          { key: 'funOutfits', parent: 'fakeBuy', title: LT('Fun Outfits'), desc: LT('A Fun Outfits button in the avatar editor’s Creations: save looks with items you don’t own yet, wear them again while Fake Purchases is on, and see what they’d cost to buy for real.') },
        ] },
        { title: LT('Name Badges'), rows: [
          { key: 'fakeBadges', title: LT('Custom Name Badges'), desc: LT('Pick the badges next to your own name. They show everywhere Roblox shows badges, like your profile, the top bar, friends lists and search.') },
          { custom: 'funBadges', parent: 'fakeBadges', title: LT('Your Badges'), desc: LT('Starts with the badges you really have. Roblox shows Roblox Plus instead of Premium when you have both, so only one of them can be picked.') },
        ] },
        { title: LT('Friends'), rows: [
          { key: 'fakeRequests', title: LT('Fake Friend Requests'), desc: LT('More friend requests on the Friends badge in the menu and the Add Friends tile on Home. Your real requests are added on top, so a new one still counts up by one. Like Roblox, the menu shows 500+ and Home shows 99+ once you go past them.') },
          { key: 'fakeRequestsAdd', parent: 'fakeRequests', title: LT('Extra Requests'), desc: LT('How many requests to add to your real ones.'), options: [['amount', LT('Pick an amount')], ['10', '+10'], ['50', '+50'], ['99', '+99'], ['500', '+500']], robuxInput: 'amount', amountKey: 'fakeRequestsAmount', amountLabel: LT('Extra Requests') },
        ] },
      ],
    },
  };

  const EXPERIMENTS = [
    { id: 'Website.Homepage|IsHomeSduiV2Enabled', group: LT('Home'), title: LT('New Home Page'), desc: LT('Roblox’s next Home page, with big game tiles and a new Friends row. Roblox is still testing it.'), on: true, off: false },
    { id: 'Social.Friends|enableAddFriendsTileOnWeb', group: LT('Home'), title: LT('Add Friends Tile'), desc: LT('The Add Friends circle at the start of your Friends row.'), on: true, off: false },
    { id: 'Website.Charts.SduiV2|IsChartsSduiV2Enabled', group: LT('Charts'), title: LT('New Charts Page'), desc: LT('Roblox’s next Charts page. Roblox is still testing it.'), on: true, off: false },
    { id: 'Website.GamesPage|IsNewScrollArrowsAndHeaderEnabled', group: LT('Charts'), title: LT('New Row Headers'), desc: LT('Row names you click to see the whole list. Off brings back See All on the right and arrow buttons on both sides of each row.'), on: true, off: false },
    { id: 'Website.GameDetails|IsGamePreviewVideoEnabled', group: LT('Experience Pages'), title: LT('Preview Videos'), desc: LT('Videos that play at the top of experience pages. Off shows the experience’s pictures instead.'), on: true, off: false },
    { id: 'guac:private-messages-ui|displayNewsTab', group: LT('Messages'), title: LT('News Tab'), desc: LT('The News tab on your Messages page.'), on: true, off: false },
  ];
  const EXP_GROUPS = [...new Set(EXPERIMENTS.map(x => x.group))];
  PAGES.experiments = {
    full: true,
    intro: LT('Roblox tries new designs on some accounts before everyone gets them. Each switch starts on what Roblox gives you. Flip one to try the other version, or press Use Roblox’s to go back. Reload Roblox to see a change.'),
    groups: [
      ...EXP_GROUPS.map(g => ({ title: g, rows: EXPERIMENTS.filter(x => x.group === g).map(x => ({ custom: 'experiment', exp: x, title: x.title, desc: x.desc })) })),
      { title: LT('Chat'), rows: [
        { same: 'chatLayout' },
      ] },
    ],
  };

  const ALL_ROWS = Object.values(PAGES).flatMap(p => p.groups).flatMap(g => g.rows);
  for (const pg of Object.values(PAGES)) for (const g of pg.groups) g.rows = g.rows.map(r => (r.same ? ALL_ROWS.find(x => x.key === r.same && !x.same) : r));

  const BASIC = new Set(['statusBanner', 'commandPalette', 'contextCopy', 'hideDownloadButton', 'richSearch', 'searchSlash', 'notifyInbound', 'notifyCompleted', 'notifyLimiteds', 'priceAlerts', 'priceAlertList', 'chatBot', 'hideChat', 'messageTools', 'streamerMode', 'customTheme', 'themeEditor', 'plusThemes', 'siteFont', 'classicSite', 'classicSite2020', 'classicLogo', 'classicNames', 'oldLeftNav', 'navLayout', 'quickSettings', 'fakeRobux', 'fakeBuy', 'funItems', 'classicProfile', 'mutualFriends', 'profilePreviews', 'userOutfits', 'friendFilters', 'unfriendDetector', 'friendHistory', 'cancelRequests', 'groupFriends', 'groupHiddenGames', 'groupManage', 'forum', 'friendsPlaying', 'homeLayout', 'hideSponsored', 'randomGame', 'gameStats', 'serverStats', 'preferredRegion', 'recentServers', 'privateServers', 'launchDetails', 'badgeStats', 'badgeProgress', 'createScanner', 'createIds', 'itemPrices', 'marketplaceValues', 'usdChart', 'owners', 'resellerDeals', 'catalogVerified', 'inventoryValues', 'inventorySearch', 'listOrder', 'showLink', 'avatarSearch', 'avatarWearing', 'avatarMoreAccessories', 'avatarRig', 'freeItems', 'tradeValues', 'tradePreview', 'tradeWarning', 'tradeOwnership', 'tradeAds', 'tradeCalculator', 'sessionIps', 'currency', 'exactRobux', 'sellConfirm', 'purchaseLock', 'txFilters']);

  const PLACES = { item: LT('Item Pages'), market: LT('Marketplace'), cards: LT('Hover Cards'), profile: LT('Profiles'), inventory: LT('Inventories'), trades: LT('Trades'), ads: LT('Trade Ads'), calc: LT('Trade Calculator'), search: LT('Search Box'), avatar: LT('Avatar Editor'), bot: LT('RoUtility Bot'), forum: LT('Forum') };
  const SHOW_COLS = [['usd', 'showUsd', LT('Price')], ['value', 'showValues', LT('Value')], ['rap', 'showRap', 'RAP']];

  const BLURBS = {
    show: LT('Price, value and RAP, everywhere or place by place'),
    items: LT('Prices, charts, resellers, owners'),
    inventory: LT('Values, search and the real order'),
    trading: LT('Trade values, previews, warnings, trade ads'),
    calculator: LT('Build and compare any trade'),
    forum: LT('The classic Roblox forum, back'),
    create: LT('Script scanner, IDs, downloads, Robux in your currency'),
    notifications: LT('Trades and new limiteds, on your desktop'),
    communities: LT('Friends inside, exact members, hidden experiences, admin tools'),
    profiles: LT('Classic layout, mutuals, saved outfits, previews'),
    friends: LT('Filters, admin badge, hidden lists'),
    avatar: LT('Item search, wearing panel, 10 accessories'),
    home: LT('Friends Playing, layout, random experience'),
    games: LT('Live stats, servers and regions, launch window'),
    search: LT('Players, games and limiteds in search'),
    menu: LT('Reorder or hide its links'),
    browsing: LT('Loading, status banner, name badges, right-click copy'),
    themes: LT('Your colors, presets and font'),
    classic: LT('Old logo, old names, classic faces'),
    account: LT('Device IPs, backup codes, voice chat'),
    chat: LT('RoUtility Bot, resizable chat, message tools'),
    streamer: LT('Blur your Robux, name and values on stream'),
    badges: LT('Badge stats, progress and earned dates'),
    robux: LT('Currency, exact Robux, safer buying, transactions'),
    fun: LT('Fake Robux and fake purchases'),
  };
  const ICONS = { show: 'tag', notifications: 'bell', items: 'tag', trading: 'swap', calculator: 'calc', forum: 'forum', create: 'create', communities: 'people', profiles: 'person', friends: 'people', avatar: 'avatar', home: 'home', games: 'game', search: 'search', menu: 'menu', browsing: 'globe', themes: 'sparkle', chat: 'forum', streamer: 'person', badges: 'game', robux: 'tag', account: 'person', classic: 'sparkle', inventory: 'tag', fun: 'sparkle' };

  function keysOf(page) {
    return [...new Set(page.groups.flatMap(g => g.rows).filter(x => x.key && !x.options).map(x => x.key))];
  }

  const OVERLAP = {
    RoPro: ['tradeValues', 'tradePreview', 'serverStats', 'serverRegions', 'mutualFriends', 'inventoryValues', 'itemPrices'],
    BTRoblox: ['itemExplorer', 'avatarPreview', 'exactCounts', 'classicProfile', 'avatarMoreAccessories', 'gameStats'],
    RoGold: ['notifyInbound', 'notifyOutbound', 'notifyCompleted', 'notifyDeclined'],
    RoQoL: ['mutualFriends', 'inventoryValues', 'recentServers', 'navCollapse', 'avatarMoreAccessories'],
    RoValra: ['serverRegions', 'groupHiddenGames', 'userOutfits', 'hiddenFriends'],
    RoSeal: ['profilePreviews', 'exactCounts', 'mutualFriends'],
    'Roblox+': ['notifyInbound', 'notifyOutbound', 'notifyCompleted', 'notifyLimiteds'],
    'Rolimon’s': ['itemPrices', 'tradeValues', 'inventoryValues', 'marketplaceValues'],
  };

  function group(title, note) {
    const wrap = el('div', 'routility-set-group');
    const head = el('div', 'routility-set-group-head');
    head.appendChild(el('span', 'text-title-medium content-emphasis', title));
    if (note) head.appendChild(el('span', 'text-body-small content-muted', note));
    wrap.appendChild(head);
    const card = el('div', 'routility-set-card');
    wrap.appendChild(card);
    wrap.card = card;
    return wrap;
  }

  let titleMemo = null;
  let parentMemo = null;

  function titleOf(key) {
    if (!titleMemo) {
      titleMemo = {};
      parentMemo = {};
      for (const pg of Object.values(PAGES)) for (const g of pg.groups) for (const r of g.rows) if (r.key) {
        titleMemo[r.key] = r.title;
        if (r.parent) parentMemo[r.key] = r.parent;
      }
    }
    return titleMemo[key] || '';
  }

  function offParent(def, settings) {
    titleOf('');
    const seen = new Set();
    let off = '';
    for (let k = def.parent; k && !seen.has(k); k = parentMemo[k]) {
      seen.add(k);
      if (!settings[k]) off = k;
    }
    return off;
  }

  function paint(rows, settings) {
    for (const { def, section, refresh } of rows) {
      if (refresh) {
        refresh();
        continue;
      }
      const needs = def.parent ? offParent(def, settings) : '';
      const blocked = !!needs;
      section.classList.toggle('routility-set-off', !def.options && !settings[def.key]);
      section.classList.toggle('routility-set-blocked', blocked);
      let note = section.querySelector('.routility-set-needs');
      if (blocked && titleOf(needs)) {
        const text = section.querySelector('.routility-set-text');
        const words = lt('Turn on {name} to use this.', { name: lt(titleOf(needs)) });
        if (!note && text) {
          note = el('p', 'text-body-small margin-none routility-set-needs', words);
          text.appendChild(note);
        } else if (note && note.textContent !== words) note.textContent = words;
      }
      if (note) note.hidden = !blocked;
    }
  }

  function rateField(settings, save) {
    const field = el('label', 'foundation-web-input flex items-center relative clip stroke-standard bg-none height-1200 radius-medium padding-x-large gap-x-small stroke-contrast-alpha focus-within:stroke-system-emphasis routility-set-rate');
    const cash = cashNow();
    const fx = cash.rate;
    field.appendChild(el('span', 'text-body-large content-muted', cash.symbol));
    const input = el('input', 'width-full min-width-0 padding-none bg-none stroke-none outline-none content-emphasis text-body-large');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('aria-label', lt('{currency} per 1,000 Robux', { currency: cash.code }));
    const valid = (v, max) => {
      const n = Number(String(v).replace(/[^0-9.]/g, ''));
      return n > 0 && n <= max ? n : null;
    };
    const shown = (n) => (Math.abs(Math.round(n * 100) - n * 100) < 1e-9 ? n.toFixed(2) : String(n));
    const current = () => {
      const from = fxOf(settings.calcRateCurrency || 'USD');
      const n = valid(settings.calcRate, 1000 * (from || 1));
      if (!n) return Math.round(3.8 * fx * 100) / 100;
      return (settings.calcRateCurrency || 'USD') === cash.code || !from ? n : Math.round(n / from * fx * 100) / 100;
    };
    input.value = shown(current());
    input.addEventListener('input', () => {
      const clean = input.value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
      if (clean !== input.value) input.value = clean;
      const n = valid(clean, 1000 * fx);
      field.classList.toggle('stroke-system-alert', !n && clean !== '');
      if (n) save({ calcRate: String(n), calcRateCurrency: cash.code }, true);
    });
    input.addEventListener('blur', () => {
      field.classList.remove('stroke-system-alert');
      input.value = shown(current());
    });
    field.appendChild(input);
    field.appendChild(el('span', 'text-body-small content-muted text-no-wrap', lt('per 1k')));
    field.input = input;
    return field;
  }

  function fontField() {
    const field = el('div', 'flex items-center gap-small wrap routility-set-font');
    const pickFile = el('input');
    pickFile.type = 'file';
    pickFile.accept = '.ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2';
    pickFile.hidden = true;
    const status = el('span', 'text-body-small content-muted');
    const choose = button(lt('Choose Font File'), () => pickFile.click());
    const show = () => chrome.storage.local.get('routilityFont', (st) => {
      const f = st.routilityFont;
      status.textContent = f && f.name ? f.name : lt('No font yet');
    });
    pickFile.addEventListener('change', () => {
      const file = pickFile.files && pickFile.files[0];
      pickFile.value = '';
      if (!file) return;
      const type = { ttf: 'font/ttf', otf: 'font/otf', woff: 'font/woff', woff2: 'font/woff2' }[(file.name.split('.').pop() || '').toLowerCase()];
      if (!type) {
        status.textContent = lt('Pick a .ttf, .otf, .woff or .woff2 file.');
        return;
      }
      if (file.size > 3 * 1024 * 1024) {
        status.textContent = lt('That font is over 3 MB. Pick a smaller one.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const data = String(reader.result || '').replace(/^data:[^;,]*/, 'data:' + type);
        chrome.storage.local.set({ routilityFont: { name: file.name.slice(0, 80), data } }, show);
      };
      reader.readAsDataURL(file);
    });
    field.append(choose, status, pickFile);
    field.input = choose;
    show();
    return field;
  }

  function robuxField(settings, save, key, label) {
    const field = el('label', 'foundation-web-input flex items-center relative clip stroke-standard bg-none height-1200 radius-medium padding-x-large gap-x-small stroke-contrast-alpha focus-within:stroke-system-emphasis routility-set-rate routility-set-robux');
    if (!label) field.appendChild(el('span', 'icon-robux-16x16'));
    const input = el('input', 'width-full min-width-0 padding-none bg-none stroke-none outline-none content-emphasis text-body-large');
    input.type = 'text';
    input.inputMode = 'numeric';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('aria-label', label ? lt(label) : lt('Robux balance'));
    const read = (v) => {
      const digits = String(v == null ? '' : v).replace(/[^0-9]/g, '');
      return digits ? Math.min(Number(digits), 1e12) : null;
    };
    const current = () => {
      const n = read(settings[key]);
      return n == null ? read(DEFAULTS[key]) : n;
    };
    input.value = current().toLocaleString('en-US');
    input.addEventListener('input', () => {
      const caret = input.selectionStart || 0;
      const before = input.value.slice(0, caret).replace(/[^0-9]/g, '').length;
      const n = read(input.value);
      input.value = n == null ? '' : n.toLocaleString('en-US');
      let pos = 0;
      for (let seen = 0; pos < input.value.length && seen < before; pos++) if (/[0-9]/.test(input.value[pos])) seen++;
      input.setSelectionRange(pos, pos);
      if (n != null) save({ [key]: String(n) }, true);
    });
    input.addEventListener('blur', () => { input.value = current().toLocaleString('en-US'); });
    field.appendChild(input);
    field.input = input;
    return field;
  }

  function multField(settings, save, def) {
    const field = el('label', 'foundation-web-input flex items-center relative clip stroke-standard bg-none height-1200 radius-medium padding-x-large gap-x-small stroke-contrast-alpha focus-within:stroke-system-emphasis routility-set-rate routility-set-robux');
    field.appendChild(el('span', 'content-muted text-body-large', '×'));
    const input = el('input', 'width-full min-width-0 padding-none bg-none stroke-none outline-none content-emphasis text-body-large');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('aria-label', lt('Multiplier'));
    const read = (v) => {
      const n = Number(String(v == null ? '' : v).replace(/,/g, '.').replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1'));
      return Number.isFinite(n) && n > 1 ? Math.min(Math.round(n * 100) / 100, 1e9) : null;
    };
    const old = Number(settings[def.multFrom]);
    let typed = Number.isFinite(old) && old > 1 ? old : null;
    const current = () => typed ?? read(settings[def.multKey]) ?? read(DEFAULTS[def.multKey]);
    const show = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
    input.value = show(current());
    input.maxLength = 13;
    input.addEventListener('input', () => {
      input.value = input.value.replace(/[^0-9.,]/g, '');
      const n = read(input.value.replace(/,(?=\d{3}(\D|$))/g, ''));
      if (n == null) return;
      if (n >= 1e9 && Number(input.value.replace(/,/g, '')) > 1e9) input.value = show(1e9);
      typed = n;
      save({ [def.multKey]: String(n), [def.key]: def.multInput }, true);
    });
    input.addEventListener('blur', () => { input.value = show(current()); });
    field.appendChild(input);
    field.input = input;
    return field;
  }

  const FUN_TYPES = { 2: LT('T-Shirt'), 8: LT('Hat'), 11: LT('Shirt'), 12: LT('Pants'), 17: LT('Head'), 18: LT('Face'), 19: LT('Gear'), 24: LT('Animation'), 41: LT('Hair'), 42: LT('Face Accessory'), 43: LT('Neck Accessory'), 44: LT('Shoulder Accessory'), 45: LT('Front Accessory'), 46: LT('Back Accessory'), 47: LT('Waist Accessory'), 61: LT('Emote'), 64: LT('T-Shirt'), 65: LT('Shirt'), 66: LT('Pants'), 67: LT('Jacket'), 68: LT('Sweater'), 69: LT('Shorts'), 70: LT('Left Shoe'), 71: LT('Right Shoe'), 72: LT('Dress Skirt'), 79: LT('Head') };
  const FUN_KINDS = { asset: LT('Item'), bundle: LT('Bundle'), pass: LT('Game Pass'), product: LT('Developer Product'), other: LT('Purchase') };
  const FUN_LINKS = { asset: 'catalog', bundle: 'bundles', pass: 'game-pass' };
  const FUN_THUMBS = {
    asset: (ids) => `https://thumbnails.roblox.com/v1/assets?assetIds=${ids}&size=150x150&format=Png&isCircular=false`,
    bundle: (ids) => `https://thumbnails.roblox.com/v1/bundles/thumbnails?bundleIds=${ids}&size=150x150&format=Png&isCircular=false`,
    pass: (ids) => `https://thumbnails.roblox.com/v1/game-passes?gamePassIds=${ids}&size=150x150&format=Png&isCircular=false`,
    product: (ids) => `https://thumbnails.roblox.com/v1/developer-products/icons?developerProductIds=${ids}&size=150x150&format=Png&isCircular=false`,
  };

  function freeItems(def) {
    const box = el('section', 'routility-set-row routility-free');
    box.dataset.key = 'freeItems';
    const head = el('div', 'routility-fun-head');
    const text = el('div', 'routility-set-text');
    text.appendChild(el('h3', 'text-title-medium content-emphasis padding-none', lt(def.title)));
    text.appendChild(el('p', 'text-body-small content-muted margin-none', lt(def.desc)));
    head.appendChild(text);
    const actions = el('div', 'routility-free-actions');
    head.appendChild(actions);
    const status = el('p', 'text-body-small content-default margin-none routility-free-status');
    const bar = el('div', 'routility-free-bar');
    const fill = el('span');
    bar.appendChild(fill);
    box.append(head, status, bar);
    let job = null;
    let pending = null;
    const say = (msg, pct) => {
      status.textContent = msg || '';
      status.hidden = !msg;
      bar.hidden = pct == null;
      fill.style.width = Math.max(0, Math.min(100, pct || 0)) + '%';
    };
    const primary = (btn) => {
      btn.classList.remove('bg-action-standard', 'content-action-standard');
      btn.classList.add('bg-action-emphasis', 'content-action-emphasis');
      return btn;
    };
    const n = (x) => Number(x).toLocaleString('en-US');
    const show = (...btns) => actions.replaceChildren(...btns);
    const idle = () => show(button(lt('Get Free Items'), start));
    const stopper = () => button(lt('Stop'), () => job && job.abort());
    async function start() {
      const st = await chrome.storage.local.get('routilitySettings');
      if ((st.routilitySettings || {}).fakeBuy === true) {
        say(lt('Turn off Fake Purchases first. It blocks real purchases, so nothing would be added.'));
        return;
      }
      if (!window.RoUtilityFreeItems || !document.querySelector('meta[name="user-data"]')) {
        say(lt('Sign in to Roblox first.'));
        return;
      }
      job = new AbortController();
      show(stopper());
      say(lt('Looking through the Marketplace…'), 0);
      try {
        const res = await window.RoUtilityFreeItems.scan((p) => {
          if (p.phase === 'scan') say(ltn(p.count, 'Looking through the Marketplace… {n} free item so far', 'Looking through the Marketplace… {n} free items so far', { n: n(p.count) }), 0);
          else say(lt('Checking what you already own… {done} of {total}', { done: n(p.checked), total: n(p.total) }), p.checked / p.total * 100);
        }, job.signal);
        job = null;
        if (!res.missing.length) {
          say(lt('You already own all {n} free Roblox items.', { n: n(res.total) }));
          idle();
          return;
        }
        pending = res.missing;
        say(lt('{missing} of the {total} free Roblox items aren’t in your inventory yet.', { missing: n(res.missing.length), total: n(res.total) }));
        show(button(lt('Cancel'), () => { pending = null; say(''); idle(); }), primary(button(ltn(res.missing.length, 'Get {n} Item', 'Get {n} Items', { n: n(res.missing.length) }), buy)));
      } catch (e) {
        job = null;
        say(e.message === 'stopped' ? '' : lt('Couldn’t load the Marketplace. Try again in a minute.'));
        idle();
      }
    }
    async function buy() {
      const items = pending;
      pending = null;
      if (!items) return;
      job = new AbortController();
      show(stopper());
      say(lt('Getting items… {done} of {total}', { done: 0, total: n(items.length) }), 0);
      const out = await window.RoUtilityFreeItems.run(items, (p) => {
        say(lt('Getting items… {done} of {total}', { done: n(p.done), total: n(p.total) }) + (p.last && p.last.name ? ', ' + p.last.name : ''), p.done / p.total * 100);
      }, job.signal);
      job = null;
      const got = ltn(out.got.length, '{n} item', '{n} items', { n: n(out.got.length) });
      const failed = out.failed.length ? ' ' + lt('{n} couldn’t be added.', { n: n(out.failed.length) }) : '';
      if (out.stopped === 'challenge') say(lt('Added {items}. Roblox wants you to verify first: get one free item by hand, then try again.', { items: got }) + failed);
      else if (out.stopped === 'slow') say(lt('Added {items}. Roblox asked to slow down, so try again in a few minutes.', { items: got }) + failed);
      else if (out.stopped === 'user') say(lt('Stopped. Added {items}.', { items: got }) + failed);
      else say(lt('Done. Added {items} to your inventory.', { items: got }) + failed);
      idle();
    }
    say('');
    idle();
    return box;
  }

  const FUN_BADGES = [['verified', LT('Verified')], ['plus', LT('Roblox Plus')], ['premium', LT('Premium')], ['admin', LT('Roblox Admin')]];

  function badgeIcon(key) {
    if (key === 'verified') {
      const box = el('span', 'relative inline-flex items-center justify-center shrink-0 verified-badge routility-fb-icon');
      box.append(el('span', 'grow-0 shrink-0 basis-auto icon icon-filled-verified-backplate size-[var(--icon-size-small)] content-system-emphasis'), el('span', 'grow-0 shrink-0 basis-auto icon icon-filled-verified-check size-[var(--icon-size-small)] absolute content-[white]'));
      return box;
    }
    const cls = { plus: 'icon-regular-roblox-plus content-system-contrast', premium: 'icon-regular-roblox-plus rt-m-premium content-system-contrast', admin: 'icon-filled-tilt content-system-contrast' }[key];
    return el('span', 'grow-0 shrink-0 basis-auto icon size-[var(--icon-size-small)] routility-fb-icon ' + cls);
  }

  async function realBadges() {
    const meta = document.querySelector('meta[name="user-data"]');
    const me = meta && meta.dataset.userid;
    const plus = !!meta && meta.dataset.membership === 'blackbird';
    const out = [];
    if (meta && meta.dataset.hasverifiedbadge === 'true') out.push('verified');
    if (plus) out.push('plus');
    else if (meta && meta.dataset.ispremiumuser === 'true') out.push('premium');
    const admins = me ? await new Promise(r => chrome.runtime.sendMessage({ type: 'robloxAdmins', ids: [me] }, (res) => { void chrome.runtime.lastError; r(res); })) : null;
    if (admins && Array.isArray(admins.admins) && admins.admins.map(String).includes(me)) out.push('admin');
    return out;
  }

  function funBadges(def, settings, save) {
    const holder = el('div', 'relative routility-fb-picker');
    const section = row(lt(def.title), lt(def.desc), holder);
    section.classList.add('routility-set-row', 'routility-set-row-select', 'routility-set-child');
    section.dataset.key = 'funBadges';
    section.querySelector('h3')?.classList.replace('text-title-large', 'text-title-medium');
    let picked = typeof settings.fakeBadgeSet === 'string' ? settings.fakeBadgeSet.split(',').filter(Boolean) : null;
    const btn = el('button', 'relative clip group/interactable outline-none foundation-web-input flex items-center justify-between width-full cursor-pointer bg-none stroke-standard radius-medium height-1200 padding-x-large text-body-large stroke-contrast-alpha focus-within:stroke-system-emphasis content-default');
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', lt(def.title));
    btn.appendChild(stateLayer());
    const current = el('span', 'grow-1 flex items-center gap-small min-width-0 routility-fb-current');
    const chevron = el('span', 'size-600 icon icon-regular-chevron-large-down content-default');
    chevron.setAttribute('aria-hidden', 'true');
    btn.append(current, chevron);
    holder.appendChild(btn);
    const ordered = () => FUN_BADGES.map(([k]) => k).filter(k => picked && picked.includes(k));
    const show = () => {
      current.textContent = '';
      if (!picked) {
        current.appendChild(el('span', 'text-body-medium content-muted', lt('Loading…')));
        return;
      }
      const list = ordered();
      if (!list.length) {
        current.appendChild(el('span', 'foundation-web-menu-item-title content-muted', lt('No badges')));
        return;
      }
      const icons = el('span', 'inline-flex items-center gap-xxsmall shrink-0 routility-fb-icons');
      for (const k of list) icons.appendChild(badgeIcon(k));
      current.append(icons, el('span', 'foundation-web-menu-item-title text-no-wrap text-truncate-split content-emphasis', list.map(k => lt(FUN_BADGES.find(b => b[0] === k)[1])).join(', ')));
    };
    const commit = () => {
      const value = ordered().join(',');
      settings.fakeBadgeSet = value;
      save({ fakeBadgeSet: value });
      show();
    };
    if (!picked) {
      realBadges().then((list) => {
        if (typeof settings.fakeBadgeSet === 'string') picked = settings.fakeBadgeSet.split(',').filter(Boolean);
        else {
          picked = list;
          commit();
        }
        show();
      });
    }
    show();

    let popover = null;
    const close = () => {
      if (!popover) return;
      popover.remove();
      popover = null;
      btn.setAttribute('aria-expanded', 'false');
      document.removeEventListener('mousedown', outside, true);
      document.removeEventListener('keydown', esc, true);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', placePop);
    };
    const placePop = () => {
      if (!popover) return;
      const r = btn.getBoundingClientRect();
      popover.style.cssText = `position: fixed; left: ${r.left}px; top: ${r.bottom + 4}px; width: ${r.width}px; z-index: 1050;`;
    };
    const outside = (e) => { if (!popover.contains(e.target) && !btn.contains(e.target)) close(); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    const onScroll = (e) => {
      if (!popover || (e.target instanceof Node && popover.contains(e.target))) return;
      const r = btn.getBoundingClientRect();
      if (!btn.isConnected || r.bottom < 0 || r.top > innerHeight) return close();
      placePop();
    };
    btn.addEventListener('click', () => {
      if (popover) return close();
      if (!picked) return;
      popover = el('div', 'routility-popover');
      placePop();
      const list = el('div', 'padding-y-small foundation-web-portal-zindex');
      list.setAttribute('role', 'listbox');
      list.setAttribute('aria-multiselectable', 'true');
      const menu = el('div', 'foundation-web-menu bg-surface-100 stroke-standard stroke-default shadow-transient-high radius-large');
      const group = el('div', 'padding-small');
      const items = new Map();
      const paint = () => {
        for (const [k, item] of items) {
          const on = picked.includes(k);
          item.setAttribute('aria-selected', String(on));
          item.setAttribute('data-state', on ? 'checked' : 'unchecked');
        }
      };
      for (const [k, label] of FUN_BADGES) {
        const item = el('button', 'relative clip group/interactable focus-visible:outline-focus foundation-web-menu-item flex items-center content-default cursor-pointer stroke-none bg-none text-align-x-left width-full text-body-large padding-x-large padding-y-medium gap-x-large radius-medium routility-fb-item');
        item.type = 'button';
        item.setAttribute('role', 'option');
        item.appendChild(stateLayer());
        const icon = el('span', 'inline-flex items-center routility-fb-icons');
        icon.appendChild(badgeIcon(k));
        const text = el('div', 'grow-1 text-truncate-split');
        text.appendChild(el('span', 'foundation-web-menu-item-title text-no-wrap content-emphasis', lt(label)));
        item.append(icon, text, el('span', 'routility-fb-check'));
        item.addEventListener('click', () => {
          if (picked.includes(k)) picked = picked.filter(x => x !== k);
          else {
            picked = picked.concat(k);
            if (k === 'plus') picked = picked.filter(x => x !== 'premium');
            if (k === 'premium') picked = picked.filter(x => x !== 'plus');
          }
          paint();
          commit();
        });
        items.set(k, item);
        group.appendChild(item);
      }
      paint();
      menu.appendChild(group);
      list.appendChild(menu);
      popover.appendChild(list);
      document.body.appendChild(popover);
      btn.setAttribute('aria-expanded', 'true');
      document.addEventListener('mousedown', outside, true);
      document.addEventListener('keydown', esc, true);
      window.addEventListener('scroll', onScroll, true);
      window.addEventListener('resize', placePop);
    });
    return section;
  }

  function funItems(def) {
    const box = el('section', 'routility-set-row routility-set-child routility-fun-list');
    box.dataset.key = 'funItems';
    const FUN = 'routilityFun:' + (document.querySelector('meta[name="user-data"]')?.getAttribute('data-userid') || '0');
    const head = el('div', 'routility-fun-head');
    const text = el('div', 'routility-set-text');
    text.appendChild(el('h3', 'text-title-medium content-emphasis padding-none', lt(def.title)));
    const sub = el('p', 'text-body-small content-muted margin-none', lt(def.desc));
    text.appendChild(sub);
    head.appendChild(text);
    const refill = button(lt('Refill Robux'), () => chrome.storage.local.get(FUN, (st) => chrome.storage.local.set({ [FUN]: Object.assign({}, st[FUN] || {}, { spent: 0 }) })));
    refill.dataset.rtTip = lt('Puts your fake balance back to full and keeps everything you bought.');
    const reset = button(lt('Reset All'), () => chrome.storage.local.set({ [FUN]: { spent: 0, items: [], worn: [] } }));
    head.append(refill, reset);
    const list = el('div', 'routility-fun-items');
    box.append(head, list);
    const refund = (it) => chrome.storage.local.get(FUN, (st) => {
      const fun = st[FUN] || {};
      const items = Array.isArray(fun.items) ? fun.items.slice() : [];
      const i = items.findIndex(x => x.at === it.at && x.id === it.id && x.kind === it.kind);
      if (i < 0) return;
      const spent = Math.max(0, (Number(fun.spent) || 0) - (Number(items[i].price) || 0));
      items.splice(i, 1);
      const worn = (Array.isArray(fun.worn) ? fun.worn : []).filter(id => items.some(x => x.kind === 'asset' && x.id === id));
      chrome.storage.local.set({ [FUN]: { spent, items, worn } });
    });
    const draw = () => chrome.storage.local.get(FUN, (st) => {
      const fun = st[FUN] || {};
      const items = (Array.isArray(fun.items) ? fun.items : []).slice().sort((a, b) => b.at - a.at);
      const spent = Number(fun.spent) || 0;
      sub.textContent = items.length ? ltn(items.length, '{n} purchase, {spent} Robux spent', '{n} purchases, {spent} Robux spent', { n: items.length.toLocaleString('en-US'), spent: spent.toLocaleString('en-US') }) : lt(def.desc);
      reset.hidden = !items.length;
      refill.hidden = !(spent > 0);
      list.textContent = '';
      if (!items.length) {
        list.appendChild(el('div', 'text-body-small content-muted routility-alert-empty', lt('Nothing yet. Turn on Fake Purchases and buy something.')));
        return;
      }
      const hosts = {};
      for (const it of items) {
        const row = el('div', 'routility-alert-row routility-fun-row');
        const pic = el('span', 'routility-alert-thumb');
        if (FUN_THUMBS[it.kind] && it.id) (hosts[it.kind] = hosts[it.kind] || {})[it.id] = [...((hosts[it.kind] || {})[it.id] || []), pic];
        const info = el('div', 'routility-alert-info');
        const label = it.name || lt(FUN_KINDS[it.kind] || FUN_KINDS.other);
        let name;
        if (FUN_LINKS[it.kind] && it.id) {
          name = el('a', 'text-body-medium content-emphasis text-overflow routility-alert-name routility-alert-link', label);
          name.href = `https://www.roblox.com/${FUN_LINKS[it.kind]}/${it.id}`;
        } else {
          name = el('span', 'text-body-medium content-emphasis text-overflow routility-alert-name', label);
        }
        const kind = lt(it.kind === 'asset' ? FUN_TYPES[it.type] || FUN_KINDS.asset : FUN_KINDS[it.kind] || FUN_KINDS.other);
        const when = new Date(it.at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
        info.append(name, el('span', 'text-body-small content-muted', `${kind}, ${when}`));
        const price = el('span', 'routility-fun-price');
        price.append(el('span', 'icon-robux-16x16'), el('span', 'text-robux', it.price ? Number(it.price).toLocaleString('en-US') : lt('Free')));
        row.append(pic, info, price, button(lt('Remove'), () => refund(it)));
        list.appendChild(row);
      }
      for (const kind of Object.keys(hosts)) {
        const ids = Object.keys(hosts[kind]);
        for (let i = 0; i < ids.length; i += 50) {
          fetch(FUN_THUMBS[kind](ids.slice(i, i + 50).join(',')), { credentials: 'include' })
            .then(res => (res.ok ? res.json() : null))
            .then((j) => {
              for (const d of (j && j.data) || []) {
                if (d.state !== 'Completed' || !d.imageUrl) continue;
                for (const pic of hosts[kind][String(d.targetId)] || []) putImg(pic, d.imageUrl);
              }
            })
            .catch(() => {});
        }
      }
    });
    draw();
    let onFunSeen = false;
    const onFun = (changes, area) => {
      if (!box.isConnected) {
        if (onFunSeen) chrome.storage.onChanged.removeListener(onFun);
        return;
      }
      onFunSeen = true;
      if (area === 'local' && changes[FUN]) draw();
    };
    chrome.storage.onChanged.addListener(onFun);
    return box;
  }

  const NAV_DEFAULT = { order: [], hidden: ['promo', 'store', 'newsroom', 'giftcards'] };
  const HOME_DEFAULT = ['Continue#1', 'Friends Playing#1', 'Recently Updated#1', 'Recommended For You#1', 'Standout Games#1', 'Recommended For You#2', 'Favorites#1', 'Recommended For You#3'];

  const THEME_ROWS = [
    ['bg', LT('Page Background'), ['--color-surface-0']],
    ['nav', LT('Sidebar & Top Bar'), ['--color-navigation-background']],
    ['card', LT('Cards'), ['--color-surface-100']],
    ['raised', LT('Raised Cards'), ['--color-surface-200']],
    ['menu', LT('Menus & Popups'), ['--color-surface-300']],
    ['shimmer', LT('Loading Shimmer'), ['--color-common-shimmer']],
    ['text', LT('Headings'), ['--color-content-emphasis']],
    ['body', LT('Normal Text'), ['--color-content-default']],
    ['muted', LT('Faded Text'), ['--color-content-muted']],
    ['link', LT('Links'), ['--color-content-link']],
    ['accent', LT('Accent'), ['--color-system-emphasis']],
    ['play', LT('Play Button'), ['--color-action-emphasis-background']],
    ['playText', LT('Play Button Text'), ['--color-action-emphasis-foreground']],
    ['button', LT('Buttons'), ['--color-action-standard-background']],
    ['border', LT('Borders'), ['--color-stroke-default']],
    ['success', LT('Success'), ['--color-system-success']],
    ['alert', LT('Warnings'), ['--color-system-alert']],
  ];
  const THEME_GROUPS = { bg: LT('Page'), text: LT('Text'), accent: LT('Buttons & Accents') };
  const THEME_PRESETS = [
    ['RoUtility', { fx: 'grid', nav: '#0b0e12', bg: '#0b0e12', card: '#121821', raised: '#18202b', menu: '#1f2935', shimmer: 'rgba(15, 159, 255, 0.12)', text: '#f2f7fc', body: '#d3dce6', muted: '#8a94a0', link: '#4fb6ff', accent: '#0f9fff', play: '#0f8fe6' }],
    [LT('Midnight Blue'), { fx: 'glow', nav: '#070d1f', bg: '#080f24', card: '#0e1833', raised: '#142142', menu: '#1c2c55', shimmer: 'rgba(110, 160, 255, 0.12)', text: '#f3f6ff', body: '#d2dbf2', muted: '#8d9cc4', link: '#7fb0ff', accent: '#3b7bff', play: '#2f6bf0', playText: '#ffffff', button: '#1c2c55', border: '#1f2d52' }],
    [LT('Blurple'), { fx: 'glow', nav: '#1c1d2e', bg: '#1e1f33', card: '#27294a', raised: '#2f3258', menu: '#3a3d6b', shimmer: 'rgba(140, 150, 255, 0.14)', text: '#ffffff', body: '#e2e4ff', muted: '#a3a7d9', link: '#a5adff', accent: '#5865f2', play: '#5865f2', playText: '#ffffff', button: '#3a3d6b', border: '#363a63' }],
    [LT('Liquid Glass'), { fx: 'liquid', see: 55, round: 1, nav: 'rgba(18, 22, 46, 0.5)', bg: '#0b0f22', card: '#2a3150', raised: '#323a5e', menu: '#262c48', shimmer: 'rgba(255, 255, 255, 0.12)', text: '#ffffff', body: '#e6ecff', muted: '#a9b3d6', link: '#7fe3f0', accent: '#9b7bff', play: '#ff86c8', playText: '#ffffff', button: 'rgba(255, 255, 255, 0.12)', border: 'rgba(255, 255, 255, 0.16)' }],
    [LT('Midnight Purple'), { fx: 'glow', nav: '#140a2a', bg: '#100821', card: '#170d2c', raised: '#1f1338', menu: '#2c1b4f', shimmer: 'rgba(169, 133, 255, 0.14)', text: '#ffffff', body: '#e4dcff', muted: '#a98fe0', link: '#b18cff', accent: '#8b5cf6', play: '#6d3fd6' }],
    [LT('Ocean'), { fx: 'glow', nav: '#06111c', bg: '#07131f', card: '#0c1c2b', raised: '#122536', menu: '#1a3247', shimmer: 'rgba(120, 190, 255, 0.12)', text: '#f2f8ff', body: '#cfe0f0', muted: '#8fb0cc', link: '#5cc0ff', accent: '#0f9fff', play: '#0f8fd6' }],
    [LT('Pure Black'), { nav: '#000000', bg: '#000000', card: '#0b0b0d', raised: '#121215', menu: '#1b1c20', shimmer: 'rgba(255, 255, 255, 0.08)', text: '#ffffff', body: '#d6d6d6', muted: '#a0a0a0', link: '#6aa0ff', accent: '#3d6bff', play: '#137f1f' }],
    [LT('Old Roblox Dark'), { nav: '#191b1d', bg: '#191b1d', card: '#232527', raised: '#2a2d2f', menu: '#393b3d', shimmer: 'rgba(255, 255, 255, 0.08)', text: '#ffffff', body: '#e1e1e1', muted: '#bdbebe', link: '#00a2ff', accent: '#00a2ff', play: '#02b757', playText: '#ffffff', button: '#393b3d', border: '#393b3d', success: '#02b757', alert: '#d86868' }],
    [LT('Neon Sunset'), { fx: 'glow', nav: '#130a20', bg: '#170c26', card: '#21123a', raised: '#2a1747', menu: '#371e5c', shimmer: 'rgba(240, 80, 140, 0.14)', text: '#fff6f2', body: '#f3dce8', muted: '#b89ccb', link: '#ffa35c', accent: '#f0508c', play: '#f0508c', playText: '#ffffff', button: '#371e5c', border: '#3d2463', success: '#3ddc97', alert: '#ff6b5e' }],
    [LT('Crimson'), { fx: 'glow', nav: '#12050a', bg: '#140608', card: '#1e0a0e', raised: '#281015', menu: '#36161d', shimmer: 'rgba(255, 140, 150, 0.12)', text: '#fff5f5', body: '#f0d4d6', muted: '#c49499', link: '#ff7a85', accent: '#e5383b', play: '#c1121f' }],
    [LT('Christmas'), { fx: 'snow', nav: '#0c1f15', bg: '#0a1a11', card: '#10261a', raised: '#163222', menu: '#1f402c', shimmer: 'rgba(255, 209, 102, 0.12)', text: '#fffaf0', body: '#e6efe4', muted: '#a3bba8', link: '#ffd166', accent: '#d62839', play: '#c1121f', playText: '#ffffff', button: '#1f402c', border: '#24472f', success: '#3ddc97', alert: '#ff6b5e' }],
    [LT('Forest'), { fx: 'glow', nav: '#0b1510', bg: '#0c1712', card: '#12221a', raised: '#182c22', menu: '#20392c', shimmer: 'rgba(140, 220, 170, 0.12)', text: '#f1fbf4', body: '#d3e8da', muted: '#8fb39c', link: '#7be0a2', accent: '#2fbf71', play: '#22a862', playText: '#ffffff', button: '#20392c', border: '#1f3528' }],
    [LT('Mocha'), { nav: '#1a1310', bg: '#1c1512', card: '#261d19', raised: '#2f2420', menu: '#3b2e28', shimmer: 'rgba(230, 190, 150, 0.12)', text: '#fbf3ec', body: '#eadbcf', muted: '#b39d8c', link: '#f0b27a', accent: '#d68a4c', play: '#c9773a', playText: '#ffffff', button: '#3b2e28', border: '#3a2d27' }],
    [LT('Arctic'), { fx: 'aurora', nav: '#dbe9f7', bg: '#eef5fc', card: '#ffffff', raised: '#f2f7fd', menu: '#ffffff', shimmer: 'rgba(30, 110, 200, 0.12)', text: '#0f2133', body: '#26394d', muted: '#5f7489', link: '#1673d6', accent: '#1f86ff', play: '#1f86ff', playText: '#ffffff', button: '#dbe7f4', border: '#cddbea' }],
    [LT('Sakura'), { fx: 'aurora', nav: '#ffc9df', bg: '#ffe8f1', card: '#fffafc', raised: '#ffe4ef', menu: '#ffffff', shimmer: 'rgba(214, 61, 134, 0.16)', text: '#3d1230', body: '#562d47', muted: '#8f5878', link: '#d63d86', accent: '#f0529b', play: '#e8468f', playText: '#ffffff', button: '#ffc6dd', border: '#f3c0d6' }],
  ];

  function parseColor(v) {
    const s = String(v || '').trim();
    let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
    if (m) {
      let h = m[1];
      if (h.length === 3) h = h.split('').map(c => c + c).join('');
      const a = h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1;
      return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a };
    }
    m = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i);
    if (m) {
      const c = (x) => Math.max(0, Math.min(255, Math.round(Number(x))));
      return { r: c(m[1]), g: c(m[2]), b: c(m[3]), a: m[4] == null ? 1 : Math.max(0, Math.min(1, Number(m[4]))) };
    }
    return null;
  }

  function colorText(c) {
    const a = Math.round(c.a * 100) / 100;
    return a >= 1 ? `rgb(${c.r}, ${c.g}, ${c.b})` : `rgba(${c.r}, ${c.g}, ${c.b}, ${a})`;
  }

  function colorHex(c) {
    return '#' + [c.r, c.g, c.b].map(x => x.toString(16).padStart(2, '0')).join('');
  }

  const PLUS_THEMES = [
    [LT('Calm'), [['nebula-drift', LT('Nebula Drift'), '#ddcffe', '#480b98'], ['nitro-frost', LT('Nitro Frost'), '#98e3f4', '#043b5d'], ['circuit-rush', LT('Circuit Rush'), '#ade7b1', '#043e32'], ['kinetic-energy', LT('Kinetic Energy'), '#cae388', '#2e3c02'], ['inferno-blast', LT('Inferno Blast'), '#fecec8', '#6b0f0b'], ['hyper-plum', LT('Hyper Plum'), '#fbc9d8', '#710437'], ['quantum-pulse', LT('Quantum Pulse'), '#fbc8f8', '#5d0e5d']]],
    [LT('Dynamic'), [['cosmic-dust', LT('Cosmic Dust'), '#cbb7fd', '#6625d0'], ['polar-freeze', LT('Polar Freeze'), '#6cd1ed', '#065684'], ['super-charge', LT('Super Charge'), '#81d887', '#045d4a'], ['electric-lime', LT('Electric Lime'), '#b4d159', '#455903'], ['lava-glow', LT('Lava Glow'), '#fbb2a9', '#a71811'], ['star-burst', LT('Star Burst'), '#fbadc6', '#a5094f'], ['pixel-pop', LT('Pixel Pop'), '#f7acf4', '#8e1f8e']]],
    [LT('Special'), [['classic', LT('Classic'), '#e42727', '#e42727']]],
  ];

  function plusThemes(settings, save) {
    const section = el('section', 'routility-set-row routility-plus-row');
    section.dataset.key = 'plusTheme';
    const text = el('div', 'routility-set-text flex flex-col gap-xsmall');
    const title = el('h3', 'text-title-large content-emphasis padding-none', lt('Roblox Plus Themes'));
    title.appendChild(el('span', 'routility-set-chip routility-plus-free', lt('Free')));
    text.appendChild(title);
    text.appendChild(el('p', 'text-body-small content-muted margin-none', lt('Every app theme from Roblox Plus, free for everyone. They’re Roblox’s own themes, so every page changes color just like it does for Plus members, in light and dark mode.')));
    section.appendChild(text);
    if (settings.customTheme) section.appendChild(el('p', 'text-body-small content-muted margin-none routility-plus-paused', lt('Custom Theme is on, so it’s used instead. Picking a theme here turns Custom Theme off.')));
    const dark = () => !document.body.classList.contains('light-theme');
    const cards = [];
    const card = (key, label, light, darkHex) => {
      const on = (settings.plusTheme || '') === key;
      const b = el('button', 'routility-plus-card flex items-center gap-small width-full padding-medium radius-medium text-align-x-start stroke-standard cursor-pointer ' + (on ? 'bg-shift-200 routility-plus-on' : 'bg-none stroke-emphasis'));
      b.type = 'button';
      b.setAttribute('aria-pressed', String(on));
      const dot = el('span', 'routility-plus-swatch grow-0 shrink-0 basis-auto size-800 radius-circle clip stroke-standard');
      dot.setAttribute('aria-hidden', 'true');
      const fill = el('span', 'block size-full');
      if (light) fill.style.backgroundColor = dark() ? darkHex : light;
      else fill.classList.add('routility-plus-default');
      dot.appendChild(fill);
      b.append(dot, el('span', 'fill basis-0 min-width-0 text-no-wrap text-truncate-end text-body-medium content-default', label));
      b.addEventListener('click', () => {
        if ((settings.plusTheme || '') === key && !settings.customTheme) return;
        const patch = { plusTheme: key };
        if (key && settings.customTheme) patch.customTheme = false;
        save(patch);
        if (patch.customTheme === false) {
          setTimeout(() => location.reload(), 150);
          return;
        }
        settings.plusTheme = key;
        for (const c of cards) {
          const mine = c.dataset.key === key;
          c.classList.toggle('bg-shift-200', mine);
          c.classList.toggle('routility-plus-on', mine);
          c.classList.toggle('bg-none', !mine);
          c.classList.toggle('stroke-emphasis', !mine);
          c.setAttribute('aria-pressed', String(mine));
        }
      });
      b.dataset.key = key;
      cards.push(b);
      return b;
    };
    const fold = el('button', 'text-label-medium content-emphasis routility-theme-group routility-plus-fold');
    fold.type = 'button';
    fold.setAttribute('aria-expanded', 'false');
    const now = el('span', 'routility-theme-group-name');
    fold.append(now, el('span', 'routility-theme-group-chev'));
    const body = el('div', 'routility-plus-body');
    body.hidden = true;
    fold.addEventListener('click', () => {
      const open = fold.getAttribute('aria-expanded') !== 'true';
      fold.setAttribute('aria-expanded', String(open));
      body.hidden = !open;
    });
    const showNow = () => {
      const pick = PLUS_THEMES.flatMap(g => g[1]).find(t => t[0] === (settings.plusTheme || ''));
      now.textContent = '';
      const dot = el('span', 'routility-plus-mini');
      if (pick) dot.style.backgroundColor = dark() ? pick[3] : pick[2];
      else dot.classList.add('routility-plus-default');
      now.append(dot, el('span', null, pick ? lt(pick[1]) : lt('Roblox Default')));
    };
    const first = el('div', 'routility-plus-grid');
    first.appendChild(card('', lt('Roblox Default')));
    body.appendChild(first);
    for (const [group, list] of PLUS_THEMES) {
      body.appendChild(el('span', 'text-label-medium content-muted routility-plus-group', lt(group)));
      const grid = el('div', 'routility-plus-grid');
      for (const [key, label, light, darkHex] of list) grid.appendChild(card(key, lt(label), light, darkHex));
      body.appendChild(grid);
    }
    for (const c of cards) c.addEventListener('click', showNow);
    showNow();
    section.append(fold, body);
    return section;
  }

  function themeEditor(settings) {
    const section = el('section', 'routility-set-row routility-set-child routility-theme-editor');
    section.dataset.key = 'themeEditor';
    let colors = {};
    let fx = '';
    let look = {};
    let writeTimer = 0;
    const live = () => {
      const probe = getComputedStyle(document.body);
      const out = {};
      const st = document.getElementById('routility-theme');
      const was = st ? st.textContent : '';
      if (st) st.textContent = '';
      for (const [id, , vars] of THEME_ROWS) out[id] = parseColor(probe.getPropertyValue(vars[0]).trim()) || { r: 128, g: 128, b: 128, a: 1 };
      if (st) st.textContent = was;
      return out;
    };
    let roblox = null;
    const write = () => {
      clearTimeout(writeTimer);
      writeTimer = setTimeout(() => chrome.storage.local.set({ routilityTheme: { colors, fx, ...look } }), 120);
      markPresets();
    };
    const presetCards = [];
    const PRESET_FOLD = 8;
    let presetsOpen = false;
    const samePreset = (pal) => {
      const { fx: f, blur, tint, see, round, ...want } = pal || {};
      const keys = Object.keys(want);
      return keys.length === Object.keys(colors).length && keys.every(k => colors[k] === want[k]) && (f || '') === fx && (see || 0) === (look.see || 0);
    };
    const markPresets = () => {
      presetCards.forEach(([card, pal], i) => {
        const on = samePreset(pal);
        card.classList.toggle('routility-theme-card-on', on);
        card.setAttribute('aria-pressed', String(on));
        card.hidden = !presetsOpen && i >= PRESET_FOLD && !on;
      });
    };
    const set = (id, c) => {
      if (c) colors = { ...colors, [id]: colorText(c) };
      else {
        colors = { ...colors };
        delete colors[id];
      }
      write();
    };
    const presetBar = el('div', 'routility-theme-presets');
    const FX_OPTIONS = [['', LT('None')], ['glow', LT('Glow')], ['aurora', LT('Aurora')], ['liquid', LT('Liquid')], ['grid', LT('RoUtility Grid')], ['dots', LT('Dots')], ['flowers', LT('Flowers')], ['snow', LT('Snow')], ['image', LT('Your Image')]];
    const fxRow = el('div', 'routility-theme-fx');
    let photo = null;
    const withPhoto = (cb) => {
      if (photo !== null) return cb(photo);
      chrome.storage.local.get('routilityThemeImage', (st) => {
        photo = /^data:image\/(png|jpeg|webp|gif);base64,/.test(st.routilityThemeImage) ? st.routilityThemeImage : '';
        cb(photo);
      });
    };
    const imageTools = () => {
      const wrap = el('div', 'flex items-center gap-small wrap routility-theme-image');
      const pickFile = el('input');
      pickFile.type = 'file';
      pickFile.accept = 'image/png,image/jpeg,image/webp,image/gif';
      pickFile.hidden = true;
      const status = el('span', 'text-body-small content-muted');
      const choose = button(lt('Choose Image'), () => pickFile.click());
      const clear = button(lt('Remove'), () => chrome.storage.local.remove('routilityThemeImage', () => { photo = null; show(); paintFx(); }));
      const show = () => withPhoto((p) => {
        const has = !!p;
        status.textContent = has ? lt('Image saved in this browser') : lt('No image yet');
        clear.style.display = has ? '' : 'none';
      });
      pickFile.addEventListener('change', () => {
        const file = pickFile.files && pickFile.files[0];
        pickFile.value = '';
        if (!file) return;
        status.textContent = lt('Loading…');
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
          const scale = Math.min(1, 1920 / Math.max(img.naturalWidth, img.naturalHeight));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          chrome.storage.local.set({ routilityThemeImage: canvas.toDataURL('image/jpeg', 0.85) }, () => { photo = null; show(); paintFx(); });
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          status.textContent = lt('That file isn’t an image RoUtility can use.');
        };
        img.src = url;
      });
      wrap.append(choose, clear, status, pickFile);
      show();
      return wrap;
    };
    const slider = (label, key, max, def, unit) => {
      const row = el('div', 'routility-theme-look');
      const input = el('input', 'routility-theme-alpha');
      input.type = 'range';
      input.min = '0';
      input.max = String(max);
      input.value = String(Number.isFinite(Number(look[key])) ? Number(look[key]) : def);
      input.setAttribute('aria-label', label);
      const val = el('span', 'text-body-small content-muted routility-theme-pct', input.value + unit);
      input.addEventListener('input', () => {
        look = { ...look, [key]: Number(input.value) };
        val.textContent = input.value + unit;
        write();
      });
      row.append(el('span', 'text-label-medium content-emphasis routility-theme-look-name', label), input, val);
      return row;
    };
    const choices = (label, key, options, def) => {
      const cur = look[key] == null ? def : Number(look[key]);
      const row = el('div', 'routility-theme-look');
      const wrap = el('div', 'flex gap-small wrap');
      for (const [value, text] of options) {
        const b = el('button', 'routility-theme-preset routility-theme-choice relative clip group/interactable cursor-pointer radius-medium text-label-medium content-emphasis' + (cur === value ? ' routility-theme-bg-on' : ''));
        b.type = 'button';
        b.appendChild(stateLayer());
        b.appendChild(el('span', null, lt(text)));
        b.addEventListener('click', () => {
          look = { ...look, [key]: value };
          write();
          paintFx();
        });
        wrap.appendChild(b);
      }
      row.append(el('span', 'text-label-medium content-emphasis routility-theme-look-name', label), wrap);
      return row;
    };
    const paintFx = () => {
      fxRow.textContent = '';
      fxRow.appendChild(el('span', 'text-label-medium content-emphasis', lt('Background')));
      const pal = { ...Object.fromEntries(Object.entries(roblox || {}).map(([k, v]) => [k, colorText(v)])), ...colors };
      const grid = el('div', 'routility-theme-bgs');
      for (const [value, label] of FX_OPTIONS) {
        const tile = el('button', 'routility-theme-bg relative clip group/interactable cursor-pointer radius-medium' + (fx === value ? ' routility-theme-bg-on' : ''));
        tile.type = 'button';
        tile.setAttribute('aria-pressed', String(fx === value));
        const view = el('span', 'routility-theme-bg-view radius-small');
        const layer = value && value !== 'image' && window.RoUtilityBackgrounds ? window.RoUtilityBackgrounds.preview(value, pal) : '';
        view.style.background = (layer ? layer + ', ' : '') + (pal.bg || '#000');
        if (value === 'image') {
          view.classList.add('routility-theme-bg-photo');
          withPhoto((p) => {
            if (p) view.style.backgroundImage = `url("${p}")`;
          });
        }
        tile.append(stateLayer(), view, el('span', 'text-label-small content-emphasis', lt(label)));
        tile.addEventListener('click', () => {
          fx = value;
          write();
          paintFx();
        });
        grid.appendChild(tile);
      }
      fxRow.appendChild(grid);
      if (fx === 'image') fxRow.appendChild(imageTools());
      if (fx) fxRow.appendChild(slider(lt('Blur'), 'blur', 20, 2, 'px'));
      if (fx === 'image') fxRow.appendChild(slider(lt('Tint'), 'tint', 95, 70, '%'));
      if (fx) fxRow.appendChild(slider(lt('Card Transparency'), 'see', 60, 0, '%'));
      fxRow.appendChild(choices(lt('Roundness'), 'round', [[2, LT('Flat')], [0, LT('Default')], [1, LT('Rounder')]], 0));
    };
    const list = el('div', 'routility-theme-list');
    const foot = el('div', 'routility-theme-foot');
    const note = el('p', 'text-body-small content-muted margin-none routility-theme-note', lt('Turn on Custom Theme above to use these colors.'));
    section.append(note, presetBar, fxRow, list, foot);

    const rowsById = new Map();
    const dotsById = new Map();
    const paintRow = (id) => {
      const r = rowsById.get(id);
      const c = parseColor(colors[id]) || roblox[id];
      if (dotsById.has(id)) dotsById.get(id).style.background = colorText(c);
      r.swatch.value = colorHex(c);
      if (document.activeElement !== r.text) r.text.value = colorText(c);
      r.alpha.value = String(Math.round(c.a * 100));
      r.pct.textContent = `${Math.round(c.a * 100)}%`;
      r.alpha.style.setProperty('--rt-fill', `${Math.round(c.a * 100)}%`);
      r.reset.disabled = !(id in colors);
      r.reset.hidden = !(id in colors);
      r.box.classList.toggle('routility-theme-row-set', id in colors);
    };
    const paintAll = () => { for (const [id] of THEME_ROWS) paintRow(id); };

    let group = [];
    let groupDots = null;
    for (const [id, key] of THEME_ROWS) {
      if (THEME_GROUPS[id]) {
        const head = el('button', 'text-label-medium content-emphasis routility-theme-group');
        head.type = 'button';
        head.setAttribute('aria-expanded', 'false');
        const name = el('span', 'routility-theme-group-name');
        groupDots = el('span', 'routility-theme-dots');
        name.append(el('span', null, lt(THEME_GROUPS[id])), groupDots);
        head.append(name, el('span', 'routility-theme-group-chev'));
        const rows = [];
        head.addEventListener('click', () => {
          const open = head.getAttribute('aria-expanded') !== 'true';
          head.setAttribute('aria-expanded', String(open));
          for (const r of rows) r.hidden = !open;
        });
        list.appendChild(head);
        group = rows;
      }
      const label = lt(key);
      const box = el('div', 'routility-theme-row');
      const swatch = el('input', 'routility-theme-swatch');
      swatch.type = 'color';
      swatch.setAttribute('aria-label', lt('{name} color', { name: label }));
      const name = el('span', 'text-label-medium content-emphasis routility-theme-name', label);
      const text = el('input', 'routility-theme-text text-body-small content-default radius-medium');
      text.type = 'text';
      text.spellcheck = false;
      text.setAttribute('aria-label', lt('{name} value', { name: label }));
      const alpha = el('input', 'routility-theme-alpha');
      alpha.type = 'range';
      alpha.min = '0';
      alpha.max = '100';
      alpha.setAttribute('aria-label', lt('{name} opacity', { name: label }));
      const pct = el('span', 'text-body-small content-muted routility-theme-pct');
      const reset = el('button', 'routility-theme-reset radius-circle');
      reset.type = 'button';
      reset.setAttribute('aria-label', lt('Reset {name}', { name: label }));
      reset.dataset.rtTip = lt('Back to Roblox’s color');
      reset.appendChild(el('span', 'routility-theme-reset-icon'));
      reset.addEventListener('click', () => { set(id, null); paintRow(id); });
      const current = () => parseColor(colors[id]) || roblox[id];
      swatch.addEventListener('input', () => {
        const c = parseColor(swatch.value);
        c.a = current().a;
        set(id, c);
        paintRow(id);
      });
      text.addEventListener('change', () => {
        const c = parseColor(text.value);
        if (!c) { text.value = colorText(current()); return; }
        set(id, c);
        paintRow(id);
      });
      alpha.addEventListener('input', () => {
        set(id, { ...current(), a: Number(alpha.value) / 100 });
        paintRow(id);
      });
      const op = el('div', 'routility-theme-op');
      op.append(alpha, pct);
      box.append(swatch, name, text, op, reset);
      box.hidden = true;
      group.push(box);
      if (groupDots && groupDots.childElementCount < 5) {
        const dot = el('span', 'routility-theme-dot');
        groupDots.appendChild(dot);
        dotsById.set(id, dot);
      }
      list.appendChild(box);
      rowsById.set(id, { box, swatch, text, alpha, pct, reset });
    }

    const presetChip = (label, pal, onClick) => {
      const b = el('button', 'routility-theme-preset relative clip group/interactable cursor-pointer radius-medium text-label-medium content-emphasis');
      b.type = 'button';
      b.appendChild(stateLayer());
      const dots = el('span', 'routility-theme-dots');
      for (const k of ['nav', 'bg', 'card', 'accent', 'text']) {
        const d = el('span', 'routility-theme-dot');
        d.style.background = (pal && pal[k]) || (roblox && roblox[k] ? colorText(roblox[k]) : '#777');
        dots.appendChild(d);
      }
      b.append(dots, el('span', null, label));
      b.addEventListener('click', onClick);
      return b;
    };
    const presetCard = (label, pal, onClick) => {
      const pick = (k, alt) => (pal && pal[k]) || (roblox && roblox[k] ? colorText(roblox[k]) : alt);
      const b = el('button', 'routility-theme-card relative clip group/interactable cursor-pointer radius-medium');
      b.type = 'button';
      b.appendChild(stateLayer());
      const page = el('span', 'routility-theme-card-page');
      page.style.background = pick('bg', '#111216');
      if (pal && ['aurora', 'glow', 'liquid'].includes(pal.fx)) page.style.backgroundImage = `radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, ${pick('accent', '#335fff')} 55%, transparent), transparent 70%), radial-gradient(110% 90% at 100% 100%, color-mix(in srgb, ${pick('link', '#4fb6ff')} 45%, transparent), transparent 70%)`;
      const bar = el('span', 'routility-theme-card-bar');
      bar.style.background = pick('nav', pick('bg', '#111216'));
      const box = el('span', 'routility-theme-card-box');
      const see = pal && pal.see ? Math.round(100 - pal.see) : 100;
      box.style.background = `color-mix(in srgb, ${pick('card', '#1c1d22')} ${see}%, transparent)`;
      box.style.borderColor = pick('border', 'transparent');
      const line = el('span', 'routility-theme-card-line');
      line.style.background = pick('text', '#ffffff');
      const line2 = el('span', 'routility-theme-card-line routility-theme-card-line-short');
      line2.style.background = pick('muted', '#9a9ca3');
      const btn = el('span', 'routility-theme-card-btn');
      btn.style.background = pick('play', pick('accent', '#335fff'));
      box.append(line, line2, btn);
      page.append(bar, box);
      const name = el('span', 'routility-theme-card-name text-label-medium content-emphasis', label);
      const tick = el('span', 'routility-theme-card-tick');
      tick.appendChild(el('span', 'icon icon-filled-check'));
      b.append(page, name, tick);
      b.addEventListener('click', onClick);
      presetCards.push([b, pal]);
      return b;
    };
    const paintPresets = () => {
      presetBar.textContent = '';
      presetCards.length = 0;
      const main = el('div', 'routility-theme-preset-row routility-theme-cards');
      const usePreset = (pal) => {
        const { fx: f, blur, tint, see, round, ...rest } = pal || {};
        colors = { ...rest };
        fx = f || '';
        look = { blur, tint, see, round };
        write();
        paintAll();
        paintFx();
      };
      main.appendChild(presetCard(lt('Roblox Default'), null, () => usePreset(null)));
      for (const [label, pal] of THEME_PRESETS) main.appendChild(presetCard(lt(label), pal, () => usePreset(pal)));
      const mine = el('div', 'routility-theme-preset-row routility-theme-slots');
      mine.appendChild(el('span', 'text-label-medium content-emphasis routility-theme-slots-label', lt('Your Slots')));
      const saveSlots = (next) => {
        slots = next;
        chrome.storage.local.set({ routilityThemeSlots: slots });
        paintPresets();
      };
      const free = slots.findIndex(x => !x);
      for (let i = 0; i < SLOT_COUNT; i++) {
        const slot = slots[i];
        const name = lt('Slot {n}', { n: i + 1 });
        if (!slot && i !== free) continue;
        if (!slot) {
          const empty = el('button', 'routility-theme-preset routility-theme-slot-empty relative clip group/interactable cursor-pointer radius-medium text-label-medium content-muted');
          empty.type = 'button';
          empty.appendChild(stateLayer());
          empty.appendChild(el('span', null, lt('Save to {slot}', { slot: name })));
          empty.dataset.rtTip = lt('Saves your current colors and background here');
          empty.addEventListener('click', () => saveSlots(Object.assign([...slots], { [i]: { colors: { ...colors }, fx, ...look, at: Date.now() } })));
          mine.appendChild(empty);
          continue;
        }
        const wrap = el('span', 'routility-theme-slot');
        const chip = presetChip(name, { ...slot.colors }, () => usePreset({ ...slot.colors, fx: slot.fx || '', blur: slot.blur, tint: slot.tint, see: slot.see, round: slot.round }));
        chip.dataset.rtTip = lt('Use this theme');
        const tool = (icon, tip, onClick) => {
          const b = el('button', 'routility-theme-slot-tool relative clip group/interactable cursor-pointer radius-circle');
          b.type = 'button';
          b.setAttribute('aria-label', `${tip} (${name})`);
          b.dataset.rtTip = tip;
          b.appendChild(stateLayer());
          b.appendChild(el('span', 'icon routility-calc-icon ' + icon));
          b.addEventListener('click', onClick);
          return b;
        };
        wrap.append(chip, tool('routility-calc-icon-download', lt('Save current theme here'), () => saveSlots(Object.assign([...slots], { [i]: { colors: { ...colors }, fx, ...look, at: Date.now() } }))), tool('routility-calc-icon-close', lt('Clear this slot'), () => saveSlots(Object.assign([...slots], { [i]: null }))));
        mine.appendChild(wrap);
      }
      const more = button(lt('Show All Presets'), (btn, text) => {
        presetsOpen = !presetsOpen;
        text.textContent = presetsOpen ? lt('Show Fewer') : lt('Show All Presets');
        btn.setAttribute('aria-expanded', String(presetsOpen));
        markPresets();
      });
      more.classList.add('routility-theme-more');
      more.setAttribute('aria-expanded', String(presetsOpen));
      more.querySelector('.text-truncate-end').textContent = presetsOpen ? lt('Show Fewer') : lt('Show All Presets');
      more.hidden = presetCards.length <= PRESET_FOLD;
      presetBar.append(el('span', 'text-label-medium content-emphasis', lt('Presets')), main, more, mine);
      markPresets();
    };

    const SLOT_COUNT = 20;
    let slots = Array(SLOT_COUNT).fill(null);
    const syncOn = (s) => section.classList.toggle('routility-theme-off', !(s || {}).customTheme);
    syncOn(settings);
    chrome.storage.local.get(['routilityTheme', 'routilityThemeSlots'], (st) => {
      slots = Array.from({ length: SLOT_COUNT }, (_, i) => {
        const v = Array.isArray(st.routilityThemeSlots) ? st.routilityThemeSlots[i] : null;
        return v && typeof v === 'object' && v.colors && typeof v.colors === 'object' ? v : null;
      });
      colors = { ...((st.routilityTheme && st.routilityTheme.colors) || {}) };
      fx = (st.routilityTheme && typeof st.routilityTheme.fx === 'string') ? st.routilityTheme.fx : '';
      if (!FX_OPTIONS.some(([v]) => v === fx)) fx = '';
      const t = st.routilityTheme || {};
      look = { blur: t.blur === undefined ? look.blur : t.blur, tint: t.tint === undefined ? look.tint : t.tint, see: t.see, round: t.round === undefined ? look.round : t.round };
      roblox = live();
      paintPresets();
      paintFx();
      paintAll();
    });
    let onSettingsSeen = false;
    const onSettings = (ch, area) => {
      if (!section.isConnected) {
        if (onSettingsSeen) chrome.storage.onChanged.removeListener(onSettings);
        return;
      }
      onSettingsSeen = true;
      if (area === 'local' && ch.routilitySettings) syncOn(ch.routilitySettings.newValue);
    };
    chrome.storage.onChanged.addListener(onSettings);
    return section;
  }

  function navVisualizer(stored, settings, save) {
    const ENTRIES = [['promo', lt('Plus Promo Banner')], ['home', lt('Home')], ['profile', lt('Profile')], ['plus', 'Roblox Plus'], ['messages', lt('Messages')], ['friends', lt('Friends')], ['history', lt('Friend History')], ['avatar', lt('Avatar')], ['sandbox', lt('Sandbox')], ['inventory', lt('Inventory')], ['servers', lt('Private Servers')], ['trade', lt('Trade')], ['calc', lt('Trade Calculator')], ['ads', lt('Trade Ads')], ['communities', lt('Communities')], ['forum', lt('Forum')], ['newsroom', lt('Newsroom')], ['store', lt('Official Store')], ['giftcards', lt('Buy Gift Cards')]];
    const RULES = [
        ['promo', 'li:has(> a:is([href*="/plus?referrals"], [href*="/plus?days"]), > a[href="/plus"]:not(.text-title-large), > button > .icon-regular-roblox-plus)'],
        ['home', 'li:has(> a:is([href$="roblox.com/home"], [href="/home"]))'],
        ['profile', 'li:not(:first-child):has(> a:is([href$="roblox.com/users/profile"], [data-rt-profile$="roblox.com/users/profile"], [href="/users/profile"], [data-rt-profile="/users/profile"]))'],
        ['plus', 'li:has(> a:is([href$="roblox.com/plus"], [href="/plus"].text-title-large))'],
        ['messages', 'li:has(> a[href*="/my/messages"])'],
        ['friends', 'li:has(> a[href*="/users/friends"])'],
        ['avatar', 'li:has(> a[href*="/my/avatar"]):not(.routility-sb-nav)'],
        ['sandbox', 'li.routility-sb-nav'],
        ['inventory', 'li:has(> a:is([href$="/users/inventory"], [data-rt-profile$="/users/inventory"]))'],
        ['servers', 'li.routility-ps-nav'],
        ['trade', 'li:has(> a:is([href$="roblox.com/trades"], [href="/trades"]))'],
        ['calc', 'li.routility-calc-nav'],
        ['ads', 'li.routility-ads-nav'],
        ['communities', 'li:has(> a[href$="/communities"])'],
        ['forum', 'li.routility-forum-nav'],
        ['history', 'li.routility-fh-nav'],
        ['newsroom', 'li:has(> a[href*="blog.roblox.com"])'],
        ['store', 'li:has(> button .icon-regular-building-store)'],
        ['giftcards', 'li:has(> a[href*="/giftcards"])'],
      ];
    const rules = new Map(RULES);
    const clean = (v) => ({ order: Array.isArray(v && v.order) ? v.order.map(String) : [], hidden: Array.isArray(v && v.hidden) ? v.hidden.map(String) : [] });
    let lay = clean(stored.routilityNavLayout || NAV_DEFAULT);
    const section = el('section', 'routility-set-row routility-viz routility-nav-viz');
    section.dataset.key = 'navLayout';
    let drag = null;

    const store = (next) => {
      lay = next;
      chrome.storage.local.set({ routilityNavLayout: lay });
      render();
    };

    const arranged = () => ENTRIES.filter(([key]) => !(key === 'plus' && settings.oldLeftNav === true)).map(([key, name], i) => {
      const at = lay.order.indexOf(key);
      return { key, name, rank: at >= 0 ? at : 1000 + i };
    }).sort((a, b) => a.rank - b.rank);

    const owner = (key) => ({ calc: 'tradeCalculator', ads: 'tradeAds', forum: 'forum', history: 'friendHistory' })[key] || null;
    const flag = (key) => ({ calc: 'calcNav', ads: 'tradeAdsNav', forum: 'forumNav', history: 'friendHistoryNav' })[key] || null;
    const isHidden = (key) => flag(key) ? settings[flag(key)] === false : lay.hidden.includes(key);
    const blocked = (key) => !!owner(key) && settings[owner(key)] === false;

    const OWN_ICONS = { calc: 'routility-calc-nav-icon', ads: 'routility-ads-nav-icon', forum: 'routility-forum-nav-icon', history: 'routility-fh-nav-icon' };
    const OLD_ICONS = { home: 'icon-nav-home', profile: 'icon-nav-profile', messages: 'icon-nav-message', friends: 'icon-nav-friends', avatar: 'icon-nav-charactercustomizer', inventory: 'icon-nav-inventory', trade: 'icon-nav-trade', communities: 'icon-nav-group', newsroom: 'icon-nav-blog', store: 'icon-nav-shop', giftcards: 'icon-nav-giftcards' };
    const fillIcon = (box) => {
      if (box.firstChild) return true;
      const li = !document.querySelector('ul.left-col-list') && document.querySelector(`.left-nav nav ul > ${rules.get(box.dataset.nav)}`);
      const src = li && li.querySelector(':scope > a > span, :scope > button > span');
      if (src) box.appendChild(src.cloneNode(true));
      else if ((box.dataset.nav === 'promo' || box.dataset.nav === 'plus') && document.querySelector('ul.left-col-list')) {
        const wrap = el('span', 'size-1000 grow-0 shrink-0 basis-auto flex justify-center items-center');
        wrap.appendChild(el('span', 'grow-0 shrink-0 basis-auto icon icon-regular-roblox-plus size-[var(--icon-size-large)]'));
        box.appendChild(wrap);
      } else if (!OWN_ICONS[box.dataset.nav] && OLD_ICONS[box.dataset.nav] && document.querySelector('ul.left-col-list')) {
        const wrap = el('span', 'size-1000 grow-0 shrink-0 basis-auto flex justify-center items-center routility-nav-old-icon');
        wrap.appendChild(el('span', OLD_ICONS[box.dataset.nav]));
        box.appendChild(wrap);
      } else if (OWN_ICONS[box.dataset.nav]) {
        const wrap = el('span', 'size-1000 grow-0 shrink-0 basis-auto flex justify-center items-center');
        wrap.appendChild(el('span', `grow-0 shrink-0 basis-auto icon ${OWN_ICONS[box.dataset.nav]} size-[var(--icon-size-large)]`));
        box.appendChild(wrap);
      }
      return !!box.firstChild;
    };
    let iconWatch = null;
    const watchIcons = () => {
      if (iconWatch) return;
      const started = Date.now();
      let queued = false;
      const stop = () => {
        iconWatch?.disconnect();
        iconWatch = null;
      };
      iconWatch = new MutationObserver(() => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          const left = [...section.querySelectorAll('.routility-nav-icon')].filter(b => !fillIcon(b));
          if (!left.length || Date.now() - started > 20000) stop();
        });
      });
      iconWatch.observe(document.body, { childList: true, subtree: true });
      setTimeout(stop, 20000);
    };
    const iconOf = (key) => {
      const box = el('span', 'routility-nav-icon');
      box.setAttribute('aria-hidden', 'true');
      box.dataset.nav = key;
      if (!fillIcon(box)) watchIcons();
      return box;
    };

    const iconButton = (name, up, disabled, onClick) => {
      const b = el('button', 'foundation-web-icon-button relative clip group/interactable cursor-pointer flex items-center justify-center padding-none stroke-none select-none size-800 radius-circle bg-action-standard disabled:opacity-[0.5]');
      b.type = 'button';
      b.disabled = disabled;
      b.setAttribute('aria-label', name);
      b.appendChild(el('span', 'icon routility-calc-icon routility-calc-icon-chevron size-400 content-emphasis' + (up ? ' routility-home-up' : '')));
      b.addEventListener('click', onClick);
      return b;
    };

    const mini = (text, onClick) => {
      const b = button(text, onClick);
      b.classList.remove('height-1000', 'text-label-medium');
      b.classList.add('height-800', 'text-label-small');
      return b;
    };

    const reorder = (list, from, to) => {
      if (from === to) return;
      const keys = list.map(x => x.key);
      const [k] = keys.splice(from, 1);
      keys.splice(to, 0, k);
      store({ ...lay, order: keys });
    };

    const toggle = (key) => {
      if (flag(key)) {
        save({ [flag(key)]: isHidden(key) });
        render();
        return;
      }
      store({ ...lay, hidden: isHidden(key) ? lay.hidden.filter(k => k !== key) : [...lay.hidden, key] });
    };

    function render() {
      section.textContent = '';
      const card = el('div', 'routility-viz-panel');
      const head = el('div', 'routility-viz-head');
      head.appendChild(el('span', 'text-body-small content-muted', lt('Drag a row, or use the arrows. Your name always stays at the top.')));
      const reset = mini(lt('Reset'), () => {
        if (settings.calcNav === false) save({ calcNav: true });
        if (settings.forumNav === false) save({ forumNav: true });
        if (settings.tradeAdsNav === false) save({ tradeAdsNav: true });
        if (settings.friendHistoryNav === false) save({ friendHistoryNav: true });
        store(clean(NAV_DEFAULT));
      });
      reset.disabled = JSON.stringify(lay) === JSON.stringify(clean(NAV_DEFAULT)) && settings.calcNav !== false && settings.forumNav !== false && settings.tradeAdsNav !== false && settings.friendHistoryNav !== false;
      head.appendChild(reset);
      card.appendChild(head);
      const ul = el('ol', 'routility-viz-list');
      const me = el('li', 'routility-viz-row routility-viz-fixed');
      const meBody = el('div', 'routility-viz-body');
      meBody.appendChild(el('span', 'routility-viz-name text-title-small content-emphasis', lt('Your name')));
      me.appendChild(meBody);
      ul.appendChild(me);
      const list = arranged();
      list.forEach((s, i) => {
        const off = isHidden(s.key);
        const stuck = blocked(s.key);
        const li = el('li', 'routility-viz-row' + (off || stuck ? ' routility-viz-off' : ''));
        const grip = el('span', 'routility-viz-grip');
        grip.setAttribute('aria-hidden', 'true');
        grip.appendChild(el('span', 'icon routility-calc-icon routility-calc-icon-grip size-400'));
        grip.addEventListener('pointerdown', () => { li.draggable = true; });
        li.appendChild(grip);
        const body = el('div', 'routility-viz-body');
        body.appendChild(iconOf(s.key));
        body.appendChild(el('span', 'routility-viz-name text-title-small content-emphasis', s.name));
        if (stuck) body.appendChild(el('span', 'text-label-small content-muted', ({ calc: lt('Trade Calculator is off'), ads: lt('Trade Ads is off'), forum: lt('Forum is off') })[s.key]));
        else if (off) body.appendChild(el('span', 'text-label-small content-muted', lt('Hidden')));
        li.appendChild(body);
        const ctl = el('div', 'routility-viz-ctl flex items-center gap-small');
        ctl.appendChild(iconButton(lt('Move {name} up', { name: s.name }), true, i === 0, () => reorder(list, i, i - 1)));
        ctl.appendChild(iconButton(lt('Move {name} down', { name: s.name }), false, i === list.length - 1, () => reorder(list, i, i + 1)));
        const vis = twin(mini(off ? lt('Show') : lt('Hide'), () => toggle(s.key)), off ? lt('Hide') : lt('Show'));
        vis.disabled = stuck;
        ctl.appendChild(vis);
        li.appendChild(ctl);
        li.addEventListener('dragstart', (e) => {
          drag = { from: i };
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', s.key);
          requestAnimationFrame(() => li.classList.add('routility-viz-dragging'));
        });
        li.addEventListener('dragend', () => {
          li.draggable = false;
          li.classList.remove('routility-viz-dragging');
          ul.querySelectorAll('.routility-viz-before, .routility-viz-after').forEach(n => n.classList.remove('routility-viz-before', 'routility-viz-after'));
          drag = null;
        });
        li.addEventListener('dragover', (e) => {
          if (!drag) return;
          e.preventDefault();
          const r = li.getBoundingClientRect();
          const after = e.clientY > r.top + r.height / 2;
          ul.querySelectorAll('.routility-viz-before, .routility-viz-after').forEach(n => n !== li && n.classList.remove('routility-viz-before', 'routility-viz-after'));
          li.classList.toggle('routility-viz-after', after);
          li.classList.toggle('routility-viz-before', !after);
        });
        li.addEventListener('drop', (e) => {
          if (!drag) return;
          e.preventDefault();
          let to = i + (li.classList.contains('routility-viz-after') ? 1 : 0);
          if (drag.from < to) to--;
          reorder(list, drag.from, to);
        });
        ul.appendChild(li);
      });
      card.appendChild(ul);
      section.appendChild(card);
    }

    render();
    return section;
  }

  const SERVER_DEFAULT = { order: ['private', 'regions', 'friends', 'other'], hidden: [] };

  function serverVisualizer(stored, settings) {
    const ENTRIES = [['private', lt('Your Private Servers')], ['regions', lt('Server Regions')], ['friends', lt('Servers My Friends Are In')], ['other', lt('Other Servers')]];
    const clean = (v) => ({ order: Array.isArray(v && v.order) ? v.order.map(String) : [], hidden: Array.isArray(v && v.hidden) ? v.hidden.map(String) : [] });
    let lay = clean(stored.routilityServerLayout || SERVER_DEFAULT);
    const section = el('section', 'routility-set-row routility-viz routility-nav-viz');
    section.dataset.key = 'serverLayout';
    let drag = null;

    const store = (next) => {
      lay = next;
      chrome.storage.local.set({ routilityServerLayout: lay });
      render();
    };
    const arranged = () => ENTRIES.map(([key, name], i) => {
      const at = lay.order.indexOf(key);
      return { key, name, rank: at >= 0 ? at : 1000 + i };
    }).sort((a, b) => a.rank - b.rank);
    const blocked = (key) => key === 'regions' && (settings.serverRegions === false || settings.serverStats === false);
    const iconButton = (name, up, disabled, onClick) => {
      const b = el('button', 'foundation-web-icon-button relative clip group/interactable cursor-pointer flex items-center justify-center padding-none stroke-none select-none size-800 radius-circle bg-action-standard disabled:opacity-[0.5]');
      b.type = 'button';
      b.disabled = disabled;
      b.setAttribute('aria-label', name);
      b.appendChild(el('span', 'icon routility-calc-icon routility-calc-icon-chevron size-400 content-emphasis' + (up ? ' routility-home-up' : '')));
      b.addEventListener('click', onClick);
      return b;
    };
    const mini = (text, onClick) => {
      const b = button(text, onClick);
      b.classList.remove('height-1000', 'text-label-medium');
      b.classList.add('height-800', 'text-label-small');
      return b;
    };
    const reorder = (list, from, to) => {
      if (from === to) return;
      const keys = list.map(x => x.key);
      const [k] = keys.splice(from, 1);
      keys.splice(to, 0, k);
      store({ ...lay, order: keys });
    };

    function render() {
      section.textContent = '';
      const card = el('div', 'routility-viz-panel');
      const head = el('div', 'routility-viz-head');
      head.appendChild(el('span', 'text-body-small content-muted', lt('Drag a row, or use the arrows. The Servers tab on every game changes to match.')));
      const reset = mini(lt('Reset'), () => store(clean(SERVER_DEFAULT)));
      reset.disabled = JSON.stringify(lay) === JSON.stringify(clean(SERVER_DEFAULT));
      head.appendChild(reset);
      card.appendChild(head);
      const ul = el('ol', 'routility-viz-list');
      const list = arranged();
      list.forEach((s, i) => {
        const off = lay.hidden.includes(s.key);
        const stuck = blocked(s.key);
        const li = el('li', 'routility-viz-row' + (off || stuck ? ' routility-viz-off' : ''));
        const grip = el('span', 'routility-viz-grip');
        grip.setAttribute('aria-hidden', 'true');
        grip.appendChild(el('span', 'icon routility-calc-icon routility-calc-icon-grip size-400'));
        grip.addEventListener('pointerdown', () => { li.draggable = true; });
        li.appendChild(grip);
        const body = el('div', 'routility-viz-body');
        body.appendChild(el('span', 'routility-viz-name text-title-small content-emphasis', s.name));
        if (stuck) body.appendChild(el('span', 'text-label-small content-muted', lt('Server Regions is off')));
        else if (off) body.appendChild(el('span', 'text-label-small content-muted', lt('Hidden')));
        li.appendChild(body);
        const ctl = el('div', 'routility-viz-ctl flex items-center gap-small');
        ctl.appendChild(iconButton(lt('Move {name} up', { name: s.name }), true, i === 0, () => reorder(list, i, i - 1)));
        ctl.appendChild(iconButton(lt('Move {name} down', { name: s.name }), false, i === list.length - 1, () => reorder(list, i, i + 1)));
        const vis = twin(mini(off ? lt('Show') : lt('Hide'), () => store({ ...lay, hidden: off ? lay.hidden.filter(k => k !== s.key) : [...lay.hidden, s.key] })), off ? lt('Hide') : lt('Show'));
        vis.disabled = stuck;
        ctl.appendChild(vis);
        li.appendChild(ctl);
        li.addEventListener('dragstart', (e) => {
          drag = { from: i };
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', s.key);
          requestAnimationFrame(() => li.classList.add('routility-viz-dragging'));
        });
        li.addEventListener('dragend', () => {
          li.draggable = false;
          li.classList.remove('routility-viz-dragging');
          ul.querySelectorAll('.routility-viz-before, .routility-viz-after').forEach(n => n.classList.remove('routility-viz-before', 'routility-viz-after'));
          drag = null;
        });
        li.addEventListener('dragover', (e) => {
          if (!drag) return;
          e.preventDefault();
          const r = li.getBoundingClientRect();
          const after = e.clientY > r.top + r.height / 2;
          ul.querySelectorAll('.routility-viz-before, .routility-viz-after').forEach(n => n !== li && n.classList.remove('routility-viz-before', 'routility-viz-after'));
          li.classList.toggle('routility-viz-after', after);
          li.classList.toggle('routility-viz-before', !after);
        });
        li.addEventListener('drop', (e) => {
          if (!drag) return;
          e.preventDefault();
          let to = i + (li.classList.contains('routility-viz-after') ? 1 : 0);
          if (drag.from < to) to--;
          reorder(list, drag.from, to);
        });
        ul.appendChild(li);
      });
      card.appendChild(ul);
      section.appendChild(card);
    }

    render();
    return section;
  }

  const CHARTS_CLASSIC = ['Top Playing Now', 'Most Popular', 'Top Earning', 'Top Rated', 'Up-and-Coming', 'Fun with Friends', 'Top Paid Access', 'Learn & Explore', 'Top Trending', 'Top Revisited'];

  function layoutVisualizer(stored) {
    const clean = (v) => ({ order: Array.isArray(v && v.order) ? v.order.map(String) : [], hidden: Array.isArray(v && v.hidden) ? v.hidden.map(String) : [] });
    const saved = stored.routilityLayouts || {};
    let layouts = { home: clean(saved.home || stored.routilityHomeLayout || { order: HOME_DEFAULT }), charts: clean(saved.charts) };
    const seen = stored.routilityLayoutSeen || {};
    let hiddenIds = (stored.routilityHiddenGames || []).map(String);
    const names = stored.routilityHiddenNames || {};
    const icons = new Map();
    const safe = (src) => typeof src === 'string' && /^https:\/\/[a-z0-9.-]*rbxcdn\.com\//.test(src);
    const section = el('section', 'routility-set-row routility-viz');
    const cols = el('div', 'routility-viz-cols');
    section.appendChild(cols);
    let drag = null;

    const save = (kind, next) => {
      layouts = { ...layouts, [kind]: next };
      chrome.storage.local.set({ routilityLayouts: layouts });
      render();
    };

    const arranged = (kind) => {
      const lay = layouts[kind];
      return (seen[kind] || []).map((s, i) => {
        const at = lay.order.indexOf(s.key);
        return { ...s, rank: at >= 0 ? at : 1000 + i };
      }).sort((a, b) => a.rank - b.rank);
    };

    const label = (s, list) => {
      const base = s.key.replace(/#\d+$/, '');
      const n = Number(s.key.match(/#(\d+)$/)?.[1] || 1);
      const name = s.title || base;
      return list.filter(x => x.key.replace(/#\d+$/, '') === base).length > 1 ? `${name} (${n})` : name;
    };

    const iconButton = (name, up, disabled, onClick) => {
      const b = el('button', 'foundation-web-icon-button relative clip group/interactable cursor-pointer flex items-center justify-center padding-none stroke-none select-none size-800 radius-circle bg-action-standard disabled:opacity-[0.5]');
      b.type = 'button';
      b.disabled = disabled;
      b.setAttribute('aria-label', name);
      b.appendChild(el('span', 'icon routility-calc-icon routility-calc-icon-chevron size-400 content-emphasis' + (up ? ' routility-home-up' : '')));
      b.addEventListener('click', onClick);
      return b;
    };

    const mini = (text, onClick) => {
      const b = button(text, onClick);
      b.classList.remove('height-1000', 'text-label-medium');
      b.classList.add('height-800', 'text-label-small');
      return b;
    };

    const strip = (s) => {
      const t = el('span', 'routility-viz-strip' + (s.grid ? ' routility-viz-strip-grid' : ''));
      t.setAttribute('aria-hidden', 'true');
      const thumbs = (s.thumbs || []).filter(safe).slice(0, s.grid ? 6 : 10);
      const count = thumbs.length || (s.grid ? 6 : 10);
      for (let i = 0; i < count; i++) {
        const tile = el('span', 'routility-viz-thumb');
        if (thumbs[i]) {
          const img = el('img');
          img.src = thumbs[i];
          img.alt = '';
          img.loading = 'lazy';
          tile.appendChild(img);
        }
        t.appendChild(tile);
      }
      return t;
    };

    const reorder = (kind, list, from, to) => {
      if (from === to) return;
      const keys = list.map(x => x.key);
      const [k] = keys.splice(from, 1);
      keys.splice(to, 0, k);
      save(kind, { ...layouts[kind], order: keys });
    };

    const panel = (kind, title) => {
      const card = el('div', 'routility-viz-panel');
      const head = el('div', 'routility-viz-head');
      head.appendChild(el('h4', 'text-title-medium content-emphasis margin-none', title));
      const acts = el('div', 'flex items-center gap-small');
      const list = arranged(kind);
      if (kind === 'home' && list.length) {
        acts.appendChild(mini(lt('Classic Order'), () => {
          const keys = (seen.home || []).map(s => s.key);
          const cont = keys.find(k => /^Continue#/.test(k));
          save('home', { order: cont ? [cont, ...keys.filter(k => k !== cont)] : keys, hidden: layouts.home.hidden });
        }));
      }
      if (kind === 'charts' && list.length) {
        acts.appendChild(mini(lt('Classic Order'), () => {
          const keys = (seen.charts || []).map(s => s.key);
          const rank = (k) => {
            const i = CHARTS_CLASSIC.indexOf(k.replace(/#\d+$/, ''));
            return i < 0 ? CHARTS_CLASSIC.length : i;
          };
          const order = keys.map((k, i) => [k, i]).sort((x, y) => rank(x[0]) - rank(y[0]) || x[1] - y[1]).map(x => x[0]);
          save('charts', { order, hidden: layouts.charts.hidden });
        }));
      }
      const reset = mini(lt('Reset'), () => save(kind, { order: kind === 'home' ? [...HOME_DEFAULT] : [], hidden: [] }));
      reset.disabled = !layouts[kind].order.length && !layouts[kind].hidden.length;
      acts.appendChild(reset);
      head.appendChild(acts);
      card.appendChild(head);
      const ul = el('ol', 'routility-viz-list');
      if (kind === 'home') {
        const li = el('li', 'routility-viz-row routility-viz-fixed');
        const body = el('div', 'routility-viz-body');
        const top = el('div', 'routility-viz-top');
        top.appendChild(el('span', 'routility-viz-name text-title-small content-emphasis', lt('Friends')));
        top.appendChild(el('span', 'text-label-small content-muted', lt('Always first')));
        body.appendChild(top);
        const faces = el('span', 'routility-viz-faces');
        faces.setAttribute('aria-hidden', 'true');
        const pics = (seen.homeFriends || []).filter(safe);
        for (let i = 0; i < (pics.length || 8); i++) {
          const f = el('span', 'routility-viz-face');
          if (pics[i]) {
            const img = el('img');
            img.src = pics[i];
            img.alt = '';
            f.appendChild(img);
          }
          faces.appendChild(f);
        }
        body.appendChild(faces);
        li.appendChild(body);
        ul.appendChild(li);
      }
      if (!list.length) {
        card.appendChild(ul);
        card.appendChild(el('p', 'text-body-small content-muted margin-none routility-viz-empty', lt('Open {page} once and its sections show up here.', { page: title })));
        return card;
      }
      list.forEach((s, i) => {
        const isHidden = layouts[kind].hidden.includes(s.key);
        const li = el('li', 'routility-viz-row' + (isHidden ? ' routility-viz-off' : ''));
        li.dataset.index = String(i);
        const grip = el('span', 'routility-viz-grip');
        grip.setAttribute('aria-hidden', 'true');
        grip.appendChild(el('span', 'icon routility-calc-icon routility-calc-icon-grip size-400'));
        grip.addEventListener('pointerdown', () => { li.draggable = true; });
        li.appendChild(grip);
        const body = el('div', 'routility-viz-body');
        const top = el('div', 'routility-viz-top');
        top.appendChild(el('span', 'routility-viz-name text-title-small content-emphasis', label(s, list)));
        if (isHidden) top.appendChild(el('span', 'text-label-small content-muted', lt('Hidden')));
        body.appendChild(top);
        body.appendChild(strip(s));
        li.appendChild(body);
        const ctl = el('div', 'routility-viz-ctl flex items-center gap-small');
        ctl.appendChild(iconButton(lt('Move {name} up', { name: s.title }), true, i === 0, () => reorder(kind, list, i, i - 1)));
        ctl.appendChild(iconButton(lt('Move {name} down', { name: s.title }), false, i === list.length - 1, () => reorder(kind, list, i, i + 1)));
        ctl.appendChild(twin(mini(isHidden ? lt('Show') : lt('Hide'), () => {
          const hiddenKeys = isHidden ? layouts[kind].hidden.filter(k => k !== s.key) : [...layouts[kind].hidden, s.key];
          save(kind, { order: list.map(x => x.key), hidden: hiddenKeys });
        }), isHidden ? lt('Hide') : lt('Show')));
        li.appendChild(ctl);
        li.addEventListener('dragstart', (e) => {
          drag = { kind, from: i };
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', s.key);
          requestAnimationFrame(() => li.classList.add('routility-viz-dragging'));
        });
        li.addEventListener('dragend', () => {
          li.draggable = false;
          li.classList.remove('routility-viz-dragging');
          ul.querySelectorAll('.routility-viz-before, .routility-viz-after').forEach(n => n.classList.remove('routility-viz-before', 'routility-viz-after'));
          drag = null;
        });
        li.addEventListener('dragover', (e) => {
          if (!drag || drag.kind !== kind) return;
          e.preventDefault();
          const r = li.getBoundingClientRect();
          const after = e.clientY > r.top + r.height / 2;
          ul.querySelectorAll('.routility-viz-before, .routility-viz-after').forEach(n => n !== li && n.classList.remove('routility-viz-before', 'routility-viz-after'));
          li.classList.toggle('routility-viz-after', after);
          li.classList.toggle('routility-viz-before', !after);
        });
        li.addEventListener('drop', (e) => {
          if (!drag || drag.kind !== kind) return;
          e.preventDefault();
          const after = li.classList.contains('routility-viz-after');
          let to = i + (after ? 1 : 0);
          if (drag.from < to) to--;
          reorder(kind, list, drag.from, to);
        });
        ul.appendChild(li);
      });
      card.appendChild(ul);
      return card;
    };

    const hiddenPanel = () => {
      const card = el('div', 'routility-viz-panel routility-viz-hidden');
      const head = el('div', 'routility-viz-head');
      head.appendChild(el('h4', 'text-title-medium content-emphasis margin-none', lt('Hidden Experiences')));
      if (hiddenIds.length) {
        head.appendChild(mini(lt('Show all'), () => {
          hiddenIds = [];
          chrome.storage.local.set({ routilityHiddenGames: [] });
          render();
        }));
      }
      card.appendChild(head);
      if (!hiddenIds.length) {
        card.appendChild(el('p', 'text-body-small content-muted margin-none routility-viz-empty', lt('Nothing hidden. Use the × on an experience in Home or Charts.')));
        return card;
      }
      const grid = el('ul', 'routility-viz-games');
      for (const id of hiddenIds) {
        const li = el('li', 'routility-viz-game');
        const thumb = el('span', 'thumbnail-2d-container routility-viz-game-thumb');
        if (icons.get(id)) {
          const img = el('img');
          img.src = icons.get(id);
          img.alt = '';
          thumb.appendChild(img);
        }
        li.appendChild(thumb);
        li.appendChild(el('span', 'text-label-small content-emphasis routility-viz-game-name', names[id] || lt('Experience')));
        li.appendChild(mini(lt('Show'), () => {
          hiddenIds = hiddenIds.filter(x => x !== id);
          chrome.storage.local.set({ routilityHiddenGames: hiddenIds });
          render();
        }));
        grid.appendChild(li);
      }
      card.appendChild(grid);
      return card;
    };

    function render() {
      cols.textContent = '';
      cols.appendChild(panel('home', lt('Home')));
      cols.appendChild(panel('charts', lt('Charts')));
      cols.appendChild(hiddenPanel());
    }

    const need = hiddenIds.filter(id => /^\d+$/.test(id)).slice(0, 100);
    if (need.length) {
      fetch(`https://thumbnails.roblox.com/v1/games/icons?universeIds=${need.join(',')}&returnPolicy=PlaceHolder&size=150x150&format=Webp&isCircular=false`, { credentials: 'include' })
        .then(r => (r.ok ? r.json() : null))
        .then(d => {
          for (const t of (d && d.data) || []) if (t.imageUrl) icons.set(String(t.targetId), t.imageUrl);
          render();
        })
        .catch(() => {});
    }
    render();
    return section;
  }

  function nodesOf(card) {
    return [...card.children].flatMap(n => (n.classList.contains('routility-set-subs') ? [...n.children] : [n]));
  }

  function viewSwitch(current, onPick) {
    const wrap = el('div', 'routility-set-view');
    wrap.setAttribute('role', 'radiogroup');
    wrap.setAttribute('aria-label', lt('How many settings to show'));
    for (const [v, label, tip] of [['simple', LT('Simple'), LT('Only the settings most people use')], ['all', LT('All Settings'), LT('Every setting on every page')]]) {
      const b = el('button', 'routility-set-view-btn text-label-medium', lt(label));
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(v === current));
      b.dataset.rtTip = lt(tip);
      b.addEventListener('click', () => { if (v !== current) onPick(v); });
      wrap.appendChild(b);
    }
    return wrap;
  }

  function showGrid(g, settings, save, rows) {
    const box = el('div', 'routility-show-grid');
    const head = el('div', 'routility-show-line routility-show-head');
    const where = el('div', 'routility-set-text');
    where.appendChild(el('span', 'text-label-medium content-muted', lt('Where')));
    head.appendChild(where);
    const heads = {};
    for (const [col, , label] of SHOW_COLS) {
      heads[col] = el('span', 'routility-show-cell text-label-medium content-emphasis', lt(label));
      head.appendChild(heads[col]);
    }
    box.appendChild(head);
    const places = [];
    for (const def of g.rows) {
      let p = places.find(x => x.id === def.place);
      if (!p) places.push(p = { id: def.place, desc: def.desc, parent: def.parent, cells: {} });
      p.cells[def.col] = def;
    }
    const refreshers = [];
    for (const p of places) {
      const line = el('div', 'routility-show-line');
      line.dataset.place = p.id;
      const text = el('div', 'routility-set-text');
      text.appendChild(el('h3', 'text-title-medium content-emphasis padding-none', lt(PLACES[p.id])));
      text.appendChild(el('p', 'text-body-small content-muted margin-none', lt(p.desc)));
      const needs = el('p', 'text-body-small margin-none routility-set-needs');
      text.appendChild(needs);
      line.appendChild(text);
      for (const [col, master] of SHOW_COLS) {
        const cell = el('span', 'routility-show-cell');
        const def = p.cells[col];
        if (def) {
          cell.dataset.key = def.key;
          cell.appendChild(toggle(lt(def.title), settings[def.key] !== false, (on) => {
            save({ [def.key]: on });
            paint(rows, settings);
          }));
          refreshers.push(() => {
            const off = settings[master] === false;
            cell.classList.toggle('routility-show-muted', off);
            if (off) cell.dataset.rtTip = lt('Off everywhere. Turn it on above to use this.');
            else delete cell.dataset.rtTip;
          });
        }
        line.appendChild(cell);
      }
      box.appendChild(line);
      refreshers.push(() => {
        const off = p.parent ? offParent({ parent: p.parent }, settings) : '';
        line.classList.toggle('routility-show-blocked', !!off);
        needs.hidden = !off;
        if (off) needs.textContent = lt('Turn on {name} to use this.', { name: lt(titleOf(off)) });
      });
    }
    refreshers.push(() => {
      for (const [col, master] of SHOW_COLS) heads[col].classList.toggle('routility-show-muted', settings[master] === false);
    });
    rows.push({ refresh: () => refreshers.forEach(f => f()) });
    return box;
  }

  const NEW_SINCE = { skipLastServer: '1.9.3', catalogRecent: '1.9.2', usernameIdeas: '1.9.1', avatarShuffle: '1.9.0', sellConfirm: '1.9.0', itemTemplate: '1.8.8', itemProps: '1.8.7', forumLast: '1.8.4', tradeWarnSerials: '1.8.4', lookingFor: '1.8.3', qsFriendList: '1.5.4', qsPastNames: '1.5.4', qsBio: '1.5.4', chatLayout: '1.5.7', experiments: '1.5.8', txGross: '1.5.10', starCreator: '1.6.2', goldCheck: '1.6.5', oldTradeSearch: '1.8.1', oldNavIcons: '1.8.1', oldTradeWindow: '1.8.1', oldAds: '1.8.1', dreamItem: '1.8.0', museum: '1.8.0', timeMachine: '1.8.0', mutualSpot: '1.8.0', mutualPics: '1.8.0' };
  const NEW_DAYS = 14;
  let fresh = new Set();
  let freshLoad = null;

  function loadFresh() {
    if (!freshLoad) freshLoad = new Promise((done) => chrome.runtime.sendMessage({ type: 'changelog' }, (log) => {
      void chrome.runtime.lastError;
      const dates = {};
      for (const r of (log && log.releases) || []) dates[r.version] = Date.parse(r.date);
      fresh = new Set(Object.keys(NEW_SINCE).filter(k => Date.now() - dates[NEW_SINCE[k]] < NEW_DAYS * 864e5));
      done();
    }));
    return freshLoad;
  }

  function newPill() {
    return el('span', 'routility-new-pill', lt('New'));
  }

  function markMenu(menu) {
    for (const tab of TABS) {
      const page = PAGES[tab.key];
      const on = fresh.has(tab.key) || (!!page && page.groups.some(g => g.rows.some(r => fresh.has(r.key))));
      const a = menu.querySelector('#routility-' + tab.key + ' > .menu-option-content');
      if (on && a && !a.querySelector('.routility-new-pill')) a.querySelector('.font-caption-header').after(newPill());
    }
  }

  function featureRow(def, settings, save, rows, nested) {
    const section = el('section', 'routility-set-row' + (nested ? ' routility-set-child' : ''));
    section.dataset.key = def.key;
    const text = el('div', 'routility-set-text');
    const title = el('h3', (nested ? 'text-title-medium' : 'text-title-large') + ' content-emphasis padding-none', lt(def.title));
    if (fresh.has(def.key)) title.appendChild(newPill());
    text.appendChild(title);
    text.appendChild(el('p', 'text-body-small content-muted margin-none', lt(def.desc)));
    section.appendChild(text);
    let mock = null;
    if (MOCKS[def.key]) {
      mock = el('div', 'routility-set-mock');
      mock.setAttribute('aria-hidden', 'true');
      mock.appendChild(MOCKS[def.key](settings));
      section.appendChild(mock);
    }
    const side = el('div', 'routility-set-control');
    let below = null;
    if (def.options) {
      const opts = def.options.map(([value, label]) => ({ value, label: def.key === 'language' && value !== 'auto' ? label : def.key === 'currency' ? value + ', ' + lt(label) : lt(label) }));
      const raw = def.legacy && String(settings[def.key]) in def.legacy ? def.legacy[String(settings[def.key])] : settings[def.key];
      const current = opts.some(o => o.value === raw) ? raw : DEFAULTS[def.key];
      const extraFor = def.rateInput || def.robuxInput || def.fontInput;
      const rate = def.rateInput ? rateField(settings, save) : def.robuxInput ? robuxField(settings, save, def.amountKey, def.amountLabel) : def.fontInput ? fontField() : null;
      if (rate) {
        rate.hidden = current !== extraFor;
        if (def.fontInput) below = rate;
        else side.appendChild(rate);
      }
      const mult = def.multInput ? multField(settings, save, def) : null;
      if (mult) {
        mult.hidden = current !== def.multInput;
        side.appendChild(mult);
      }
      side.appendChild(select(lt(def.title), opts, current, (v) => {
        save({ [def.key]: v });
        if (mock) mock.replaceChildren(MOCKS[def.key]({ ...settings, [def.key]: v }));
        if (rate) {
          rate.hidden = v !== extraFor;
          if (!rate.hidden) rate.input.focus({ preventScroll: true });
        }
        if (mult) {
          mult.hidden = v !== def.multInput;
          if (!mult.hidden) mult.input.focus({ preventScroll: true });
        }
      }));
      section.classList.add('routility-set-row-select');
    } else {
      side.appendChild(toggle(lt(def.title), settings[def.key], (on) => {
        const patch = { [def.key]: on };
        if (on) for (const key of def.offWith || []) {
          if (!settings[key]) continue;
          patch[key] = false;
          rows.find(x => x.def.key === key)?.section.querySelector('[role="switch"]')?.routilitySet?.(false);
        }
        save(patch);
        paint(rows, settings);
      }));
    }
    section.appendChild(side);
    if (below) section.appendChild(below);
    rows.push({ def, section });
    return section;
  }

  const PRESETS = [
    { key: 'values', title: LT('Just Values'), desc: LT('Prices and RAP on items, inventories, profiles and trades, plus the price chart and the trade calculator. Everything else stays off.') },
    { key: 'recommended', title: LT('Recommended'), desc: LT('The default setup: values plus the most useful upgrades all over Roblox.') },
    { key: 'everything', title: LT('Everything'), desc: LT('Every feature on, except the Fun settings, Streamer Mode, themes and the other things you only turn on on purpose.') },
  ];

  const LANGUAGE_ROW = { key: 'language', title: LT('Language'), desc: LT('The language RoUtility uses. Same as Roblox follows the language picked in your Roblox settings.'), options: [['auto', LT('Same as Roblox')], ['en', 'English'], ['es', 'Español'], ['pt', 'Português (Brasil)'], ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'], ['ja', '日本語'], ['ko', '한국어'], ['zh-cn', '简体中文'], ['zh-tw', '繁體中文'], ['id', 'Bahasa Indonesia'], ['th', 'ไทย'], ['vi', 'Tiếng Việt'], ['tr', 'Türkçe'], ['ru', 'Русский'], ['pl', 'Polski']] };

  const LOG_MARK = { new: '+', improved: '~', fixed: '−' };
  const LOG_NAME = { new: LT('New'), improved: LT('Improved'), fixed: LT('Fixed') };

  function logDate(iso) {
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d)) return iso;
    try {
      return d.toLocaleDateString(window.RoUtilityI18n.locale(), { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return d.toDateString();
    }
  }

  function logPeople(names, people, prefix) {
    const line = el('span', 'text-body-small content-muted routility-log-credit');
    line.appendChild(document.createTextNode(prefix + ' '));
    names.forEach((name, i) => {
      if (i) line.appendChild(document.createTextNode(', '));
      const gh = people[name] && people[name].github;
      if (gh) {
        const a = el('a', 'text-link', '@' + name);
        a.href = 'https://github.com/' + encodeURIComponent(gh);
        a.target = '_blank';
        a.rel = 'noreferrer';
        line.appendChild(a);
      } else {
        line.appendChild(el('span', 'content-default', name));
      }
    });
    return line;
  }

  function whatsNewPane(section) {
    const intro = el('p', 'text-body-medium content-default margin-none', lt('Every update, what changed and who helped make it.'));
    section.appendChild(intro);
    const holder = el('div', 'flex flex-col gap-xlarge');
    section.appendChild(holder);
    chrome.runtime.sendMessage({ type: 'changelog' }, (log) => {
      void chrome.runtime.lastError;
      if (!log || !Array.isArray(log.releases) || !holder.isConnected) {
        holder.appendChild(el('p', 'text-body-medium content-muted margin-none', lt('Couldn’t load the update log.')));
        return;
      }
      const people = log.contributors || {};
      const builders = new Set();
      const reporters = new Set();
      for (const r of log.releases) for (const c of r.changes || []) {
        (c.by || []).forEach(n => builders.add(n));
        (c.thanks || []).forEach(n => reporters.add(n));
      }
      if (builders.size || reporters.size) {
        const thanks = group(lt('Everyone Who Helped'));
        const body = el('div', 'routility-log-people');
        if (builders.size) body.appendChild(logPeople([...builders], people, lt('Code:')));
        if (reporters.size) body.appendChild(logPeople([...reporters], people, lt('Bug reports and ideas:')));
        thanks.card.appendChild(body);
        holder.appendChild(thanks);
      }
      const current = chrome.runtime.getManifest().version;
      const installed = log.releases.find(r => r.version.localeCompare(current, undefined, { numeric: true }) <= 0);
      const list = el('div', 'flex flex-col gap-xlarge');
      const nav = el('div', 'routility-log-pager');
      holder.append(list, nav);
      const per = 5;
      const pages = Math.max(1, Math.ceil(log.releases.length / per));
      let page = 0;
      const button = (side, disabled, step) => {
        const li = el('li', 'pager-' + side + (disabled ? ' disabled' : ''));
        const b = el('button', 'btn-generic-' + (side === 'prev' ? 'left' : 'right') + '-sm');
        b.type = 'button';
        b.disabled = disabled;
        b.setAttribute('aria-label', side === 'prev' ? lt('Previous page') : lt('Next page'));
        b.appendChild(el('span', side === 'prev' ? 'icon-left' : 'icon-right'));
        b.addEventListener('click', () => {
          page += step;
          show();
          section.scrollIntoView({ block: 'start' });
        });
        li.appendChild(b);
        return li;
      };
      const show = () => {
        list.textContent = '';
        for (const r of log.releases.slice(page * per, page * per + per)) list.appendChild(release(r));
        nav.textContent = '';
        if (pages <= 1) return;
        const ul = el('ul', 'pager');
        ul.appendChild(button('prev', page === 0, -1));
        const cur = el('li', 'pager-cur');
        cur.appendChild(el('span', null, lt('Page {n} of {total}', { n: page + 1, total: pages })));
        ul.appendChild(cur);
        ul.appendChild(button('next', page >= pages - 1, 1));
        nav.appendChild(ul);
      };
      const release = (r) => {
        const wrap = group(lt('Version {version}', { version: r.version }), logDate(r.date));
        wrap.classList.add('routility-log-group');
        if (r === installed) wrap.querySelector('.routility-set-group-head').appendChild(el('span', 'routility-set-chip routility-log-current', lt('Installed')));
        const card = wrap.card;
        card.classList.add('routility-log-card');
        if (r.summary) card.appendChild(el('p', 'text-body-medium content-emphasis margin-none routility-log-summary', r.summary));
        for (const type of ['new', 'improved', 'fixed']) {
          const items = (r.changes || []).filter(c => c.type === type);
          if (!items.length) continue;
          const list = el('ul', 'routility-log-list');
          list.dataset.type = type;
          list.appendChild(el('li', 'text-label-medium content-muted routility-log-kind', lt(LOG_NAME[type])));
          for (const c of items) {
            const li = el('li', 'routility-log-row');
            li.appendChild(el('span', 'routility-log-mark routility-log-' + type, LOG_MARK[type]));
            const text = el('div', 'flex flex-col gap-xxsmall routility-log-text');
            text.appendChild(el('span', 'text-body-medium content-default', c.text));
            if (c.by && c.by.length) text.appendChild(logPeople(c.by, people, lt('By')));
            if (c.thanks && c.thanks.length) text.appendChild(logPeople(c.thanks, people, lt('Thanks to')));
            li.appendChild(text);
            list.appendChild(li);
          }
          card.appendChild(list);
        }
        return wrap;
      };
      show();
    });
  }

  const GROUP_ID = 34387186;

  function communityChip() {
    const chip = el('a', 'routility-set-chip routility-set-chip-link routility-set-chip-community', lt('Join the Community'));
    chip.href = `https://www.roblox.com/communities/${GROUP_ID}`;
    chip.target = '_blank';
    chip.rel = 'noreferrer';
    chip.dataset.rtTip = lt('The official RoUtility community on Roblox.');
    const me = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    if (me) {
      fetch(`https://groups.roblox.com/v2/users/${me}/groups/roles`, { credentials: 'include' })
        .then(r => (r.ok ? r.json() : null))
        .then((d) => {
          if (d && Array.isArray(d.data) && d.data.some(r => r.group && Number(r.group.id) === GROUP_ID)) {
            chip.textContent = lt('Community on Roblox');
            chip.dataset.rtTip = lt('You’re in the official RoUtility community on Roblox.');
            chip.classList.remove('routility-set-chip-community');
          }
        })
        .catch(() => {});
    }
    return chip;
  }

  const NOTE_KEY = 'routilitySettingsNote';

  function takeNote() {
    let note = null;
    try {
      note = JSON.parse(sessionStorage.getItem(NOTE_KEY));
      sessionStorage.removeItem(NOTE_KEY);
    } catch {}
    if (!note) return '';
    if (note.did === 'reset') return lt('Everything is back to the defaults. Your price alerts and hidden games are kept.');
    if (note.did !== 'import') return '';
    const count = Number(note.count) || 0;
    const base = note.lists ? ltn(count, 'Loaded {n} setting, plus your layouts and saved lists.', 'Loaded {n} settings, plus your layouts and saved lists.') : ltn(count, 'Loaded {n} setting.', 'Loaded {n} settings.');
    return note.play ? `${base} ${lt('Your playtime history was added too.')}` : base;
  }

  function infoPane(section, cache, settings, stored, save) {
    const total = Object.values(PAGES).reduce((n, p) => n + keysOf(p).length, 0);
    const on = Object.values(PAGES).reduce((n, p) => n + keysOf(p).filter(k => settings[k]).length, 0);
    const hero = el('div', 'routility-set-hero');
    const logo = el('img', 'routility-set-hero-logo');
    logo.src = chrome.runtime.getURL('assets/icons/icon128.png');
    logo.alt = '';
    hero.appendChild(logo);
    const words = el('div', 'routility-set-hero-text');
    const about = el('p', 'text-body-large content-default margin-none');
    const link = el('a', 'text-link', 'routility.io');
    link.href = 'https://routility.io';
    link.target = '_blank';
    link.rel = 'noreferrer';
    about.append(...around(lt('USD prices, demand, owners and trade values from {site}, plus a lot of small upgrades to Roblox itself.'), '{site}', link));
    words.appendChild(about);
    const chips = el('div', 'routility-set-hero-chips');
    chips.appendChild(el('span', 'routility-set-chip', lt('{on} of {total} features on', { on, total })));
    const version = el('a', 'routility-set-chip routility-set-chip-link', lt('Version {version}', { version: chrome.runtime.getManifest().version }));
    version.href = '#!/routility/whatsnew';
    version.dataset.rtTip = lt('See what’s new');
    chips.appendChild(version);
    const source = el('a', 'routility-set-chip routility-set-chip-link', lt('Open Source on GitHub'));
    source.href = 'https://github.com/insane/routility-extension';
    source.target = '_blank';
    source.rel = 'noreferrer';
    source.dataset.rtTip = lt('Read every line of RoUtility’s code');
    chips.appendChild(source);
    chips.appendChild(communityChip());
    const discordChip = el('a', 'routility-set-chip routility-set-chip-link', lt('Join the Discord'));
    discordChip.href = 'https://discord.gg/util';
    discordChip.target = '_blank';
    discordChip.rel = 'noreferrer';
    discordChip.dataset.rtTip = lt('Join the RoUtility Discord');
    chips.appendChild(discordChip);
    words.appendChild(chips);
    hero.appendChild(words);
    section.appendChild(hero);

    const setup = group(lt('Quick Setup'), lt('Pick how much RoUtility you want. You can still change any single setting afterwards.'));
    setup.classList.add('routility-set-presets-group');
    setup.card.classList.add('routility-set-card-plain');
    section.appendChild(setup);
    chrome.runtime.sendMessage({ type: 'presetState' }, (state) => {
      void chrome.runtime.lastError;
      if (!state || !setup.isConnected) return;
      if (state.welcome) {
        const head = setup.querySelector('.routility-set-group-head > span');
        if (head) head.textContent = lt('Welcome! How much RoUtility do you want?');
        setup.classList.add('routility-set-presets-welcome');
      }
      const grid = el('div', 'routility-set-presets');
      for (const p of PRESETS) {
        const on = state.current === p.key;
        const card = el('div', 'routility-set-preset' + (on ? ' routility-set-preset-on' : ''));
        const top = el('div', 'routility-set-preset-top');
        top.appendChild(el('h3', 'text-title-large content-emphasis margin-none', lt(p.title)));
        if (on) top.appendChild(el('span', 'routility-set-chip routility-set-preset-current', lt('Current')));
        card.appendChild(top);
        card.appendChild(el('p', 'text-body-small content-muted margin-none', lt(p.desc)));
        if (!on) {
          card.appendChild(button(lt('Use This'), (btn, text) => {
            btn.disabled = true;
            text.textContent = lt('Applying…');
            chrome.runtime.sendMessage({ type: 'applyPreset', name: p.key }, (res) => {
              void chrome.runtime.lastError;
              if (res && res.ok) location.reload();
              else {
                text.textContent = lt('Didn’t Apply, Try Again');
                setTimeout(() => {
                  btn.disabled = false;
                  text.textContent = lt('Use This');
                }, 2500);
              }
            });
          }));
        }
        grid.appendChild(card);
      }
      setup.card.appendChild(grid);
      const values = el('div', 'routility-set-presets-foot');
      values.appendChild(el('span', 'text-body-small content-muted', state.valuesOff ? lt('Prices and values are off. Turn them back on to see prices, RAP and values on items, inventories, trades and the Wearing panel again.') : lt('Don’t want prices or values? Turn off every price, RAP and value RoUtility adds, and keep everything else how it is.')));
      values.appendChild(button(state.valuesOff ? lt('Turn Values Back On') : lt('Turn Off Values'), (btn, text) => {
        btn.disabled = true;
        text.textContent = lt('Applying…');
        chrome.runtime.sendMessage({ type: 'setValues', on: !!state.valuesOff }, (res) => {
          void chrome.runtime.lastError;
          if (res && res.ok) location.reload();
          else {
            text.textContent = lt('Didn’t Apply, Try Again');
            setTimeout(() => {
              btn.disabled = false;
              text.textContent = state.valuesOff ? lt('Turn Values Back On') : lt('Turn Off Values');
            }, 2500);
          }
        });
      }));
      setup.card.appendChild(values);
      if (state.canUndo || state.welcome) {
        const foot = el('div', 'routility-set-presets-foot');
        if (state.canUndo) {
          const undoText = lt('Changed your mind? Undo brings back your settings from before the last preset.');
          foot.appendChild(el('span', 'text-body-small content-muted', state.undoAll ? `${undoText} ${lt('It also undoes every setting you’ve changed since then.')}` : undoText));
          foot.appendChild(button(lt('Undo'), (btn, text) => {
            if (state.undoAll && text.textContent !== lt('Sure?')) {
              text.textContent = lt('Sure?');
              setTimeout(() => { if (!btn.disabled) text.textContent = lt('Undo'); }, 3000);
              return;
            }
            btn.disabled = true;
            chrome.runtime.sendMessage({ type: 'undoPreset', sure: !!state.undoAll }, (res) => {
              void chrome.runtime.lastError;
              if (res && res.ok) return location.reload();
              text.textContent = lt('Didn’t Apply, Try Again');
              setTimeout(() => {
                btn.disabled = false;
                text.textContent = lt('Undo');
              }, 2500);
            });
          }));
        } else {
          foot.appendChild(el('span', 'text-body-small content-muted', lt('Not sure? Recommended is already on, so you can close this and start using Roblox.')));
          foot.appendChild(button(lt('Keep Recommended'), () => {
            chrome.runtime.sendMessage({ type: 'dismissWelcome' }, () => { void chrome.runtime.lastError; location.reload(); });
          }));
        }
        setup.card.appendChild(foot);
      }
    });

    const shown = group(lt('What to Show'), lt('On limiteds, all over Roblox'));
    const showRows = [];
    for (const def of PAGES.show.groups[0].rows.filter(d => d.key !== 'currency')) shown.card.appendChild(featureRow(def, settings, save, showRows));
    const placeRow = row(lt('Place by Place'), lt('Hide one of them in just one spot, like the price in trades.'), button(lt('Open What to Show'), () => goTo('#!/routility/show')), true);
    placeRow.classList.add('routility-set-row');
    placeRow.dataset.key = 'showLink';
    shown.card.appendChild(placeRow);
    paint(showRows, settings);
    fillMocks(shown.card);
    section.appendChild(shown);

    const discord = el('div', 'routility-set-discord');
    const bot = el('img', 'routility-set-discord-bot');
    bot.src = chrome.runtime.getURL('assets/icons/bot.webp');
    bot.alt = '';
    discord.appendChild(bot);
    const dText = el('div', 'routility-set-discord-text');
    dText.appendChild(el('h2', 'text-heading-small content-emphasis margin-none', lt('Join the RoUtility Discord')));
    dText.appendChild(el('p', 'text-body-medium content-default margin-none', lt('RoUtility is free for everyone. Joining is the best way to support it, and it would mean the world to us.')));
    const perks = el('div', 'routility-set-hero-chips');
    for (const perk of [LT('First look at updates'), LT('Talk trades & values'), LT('Help shape RoUtility')]) perks.appendChild(el('span', 'routility-set-chip', lt(perk)));
    dText.appendChild(perks);
    discord.appendChild(dText);
    const join = el('a', 'foundation-web-button relative clip group/interactable focus-visible:outline-focus cursor-pointer flex items-center justify-center stroke-none select-none radius-medium text-label-large height-1200 padding-x-large bg-action-emphasis content-action-emphasis routility-set-discord-join');
    join.href = 'https://discord.gg/util';
    join.target = '_blank';
    join.rel = 'noreferrer';
    join.appendChild(stateLayer());
    join.appendChild(el('span', 'text-no-wrap', lt('Join the Discord')));
    discord.appendChild(join);
    section.appendChild(discord);

    const language = group(lt('Language'));
    const saveLanguage = (patch) => chrome.storage.local.get('routilitySettings', (st) => {
      chrome.storage.local.set({ routilitySettings: { ...(st.routilitySettings || {}), ...patch } }, () => location.reload());
    });
    language.card.appendChild(featureRow(LANGUAGE_ROW, settings, saveLanguage, [], false));
    section.appendChild(language);

    for (const name of [...new Set(TABS.filter(t => PAGES[t.key] && t.section).map(t => t.section))]) {
      const cats = group(lt(name));
      cats.card.classList.add('routility-set-card-plain');
      const grid = el('div', 'routility-set-cats');
      for (const tab of TABS.filter(t => PAGES[t.key] && t.section === name)) {
        const keys = keysOf(PAGES[tab.key]);
        const count = keys.filter(k => settings[k]).length;
        const card = el('a', 'routility-set-cat');
        card.href = tab.hash;
        card.addEventListener('click', (e) => {
          e.preventDefault();
          goTo(tab.hash);
        });
        const catIcon = el('span', 'routility-set-svg routility-set-cat-icon');
        catIcon.innerHTML = CAT_SVG[tab.key] || SVG[ICONS[tab.key]];
        catIcon.setAttribute('aria-hidden', 'true');
        card.appendChild(catIcon);
        const t = el('div', 'routility-set-cat-text');
        t.appendChild(el('span', 'text-title-medium content-emphasis', lt(tab.label)));
        t.appendChild(el('span', 'text-body-small content-muted', lt(BLURBS[tab.key])));
        card.appendChild(t);
        if (tab.key === 'menu') {
          const navHidden = (Array.isArray(stored.routilityNavLayout && stored.routilityNavLayout.hidden) ? stored.routilityNavLayout.hidden.length : 0) + (settings.calcNav === false ? 1 : 0) + (settings.forumNav === false ? 1 : 0) + (settings.tradeAdsNav === false ? 1 : 0) + (settings.friendHistoryNav === false ? 1 : 0);
          card.appendChild(el('span', 'routility-set-cat-count', navHidden ? ltn(navHidden, '{n} hidden', '{n} hidden') : lt('All shown')));
        } else {
          card.appendChild(el('span', 'routility-set-cat-count' + (count ? '' : ' routility-set-cat-none'), lt('{on}/{total} on', { on: count, total: keys.length })));
        }
        grid.appendChild(card);
      }
      cats.card.appendChild(grid);
      section.appendChild(cats);
    }

    const others = group(lt('Other Extensions'), lt('Seen on Roblox pages recently'));
    others.hidden = true;
    section.appendChild(others);
    const installed = (url) => fetch(url, { mode: 'no-cors', cache: 'no-store' }).then(() => true, () => false);
    chrome.storage.local.get('routilityOtherExts', async (st) => {
      const seen = st.routilityOtherExts || {};
      const ids = Object.entries(seen.ids || {});
      const live = new Map(await Promise.all(ids.map(async ([id, e]) => [id, !(e && e.url) || await installed(e.url)])));
      const gone = ids.filter(([id]) => !live.get(id)).map(([id]) => id);
      if (gone.length) {
        const keep = (map, test) => Object.fromEntries(Object.entries(map || {}).filter(test));
        seen.ids = keep(seen.ids, ([id]) => live.get(id));
        seen.brands = keep(seen.brands, ([, e]) => !(e && Array.isArray(e.ids) && e.ids.length && e.ids.every(id => gone.includes(id))));
        chrome.storage.local.set({ routilityOtherExts: seen });
      }
      if (!others.isConnected) return;
      const brands = Object.keys(seen.brands || {}).sort();
      const unknown = Math.max(0, Object.keys(seen.ids || {}).length - brands.length);
      if (!brands.length && !unknown) return;
      others.hidden = false;
      const both = (a, b) => lt('{a} and {b}', { a, b });
      const names = brands.length > 1 ? both(brands.slice(0, -1).join(', '), brands[brands.length - 1]) : brands.join('');
      const rest = unknown ? ltn(unknown, '{n} other extension', '{n} other extensions') : '';
      const who = names && rest ? both(names, rest) : names || rest;
      const lead = row(lt('Works Alongside'), brands.length + unknown === 1 ? lt('{names} is also changing Roblox pages. RoUtility works next to it, but when two extensions add the same thing you can see it twice. Turn off the copy you like less, in either extension.', { names: who }) : lt('{names} are also changing Roblox pages. RoUtility works next to them, but when two extensions add the same thing you can see it twice. Turn off the copy you like less, in either extension.', { names: who }), el('span'), true);
      lead.classList.add('routility-set-row');
      others.card.appendChild(lead);
      if (brands.includes('RoGold')) {
        const gold = row('RoGold', lt('RoGold draws its own Home, profiles, trades and more, so RoUtility’s extras don’t show there. Purchase Safety Lock doesn’t cover RoGold’s own buy windows either.'), el('span'), true);
        gold.classList.add('routility-set-row');
        others.card.appendChild(gold);
      }
      const keys = [...new Set(brands.flatMap(b => OVERLAP[b] || []))];
      const titles = {};
      for (const pg of Object.values(PAGES)) for (const g of pg.groups) for (const r of g.rows) if (r.key) titles[r.key] = r.title;
      for (const k of keys) {
        if (!titles[k] || !settings[k]) continue;
        const by = brands.filter(b => (OVERLAP[b] || []).includes(k)).join(', ');
        const r = row(lt(titles[k]), lt('Also in {names}.', { names: by }), button(lt('Turn Off'), (btn, text) => {
          chrome.storage.local.get('routilitySettings', (x) => {
            const next = { ...(x.routilitySettings || {}), [k]: false };
            chrome.storage.local.set({ routilitySettings: next }, () => {
              settings[k] = false;
              text.textContent = lt('Turned Off');
              btn.disabled = true;
            });
          });
        }), true);
        r.classList.add('routility-set-row');
        others.card.appendChild(r);
      }
    });

    const data = group(lt('Data & Privacy'));
    const statusText = (x) => x.itemCount
      ? ltn(x.itemCount, '{n} item, updated {time}', '{n} items, updated {time}', { n: x.itemCount.toLocaleString('en-US'), time: timeAgo(x.lastFetch) })
      : lt('Not downloaded yet.');
    const dataRow = row(lt('Price Data'), statusText(cache), button(lt('Refresh'), (btn, text) => {
      btn.disabled = true;
      text.textContent = lt('Refreshing…');
      chrome.runtime.sendMessage({ type: 'refreshCache' }, (result) => {
        chrome.runtime.sendMessage({ type: 'getCacheStatus' }, (x) => {
          dataRow.description.textContent = result && result.ok
            ? statusText(x || {})
            : lt('Couldn’t refresh right now. Try again in a minute.');
          text.textContent = lt('Refresh');
          btn.disabled = false;
        });
      });
    }), true);
    const privacy = row(lt('Privacy'), lt('Your Roblox cookie and password are never sent to RoUtility, and private inventories stay private. RoUtility only receives public ids it needs to answer: the item or game you’re viewing, the server ids on a game’s Servers tab and the server you join, forum posters, player searches, and profiles whose friends Roblox hides. Forum sign-in is optional and uses Roblox’s official sign-in. While you’re signed in, your playtime history (which experiences and for how many minutes per day) is backed up to your account.'), el('span'), true);
    for (const x of [dataRow, privacy]) {
      x.classList.add('routility-set-row');
      data.card.appendChild(x);
    }
    section.appendChild(data);

    const backup = group(lt('Backup'));
    const buttons = el('div', 'flex items-center gap-small');
    const status = row(lt('Your Settings'), lt('Save them to a file, load them on another browser, or start over. The file also holds your left menu and home layouts, chat size, price alerts, hidden games and playtime history.'), buttons, true);
    const say = (text) => { status.description.textContent = text; };
    const finish = (note) => {
      try { sessionStorage.setItem(NOTE_KEY, JSON.stringify(note)); } catch {}
      location.reload();
    };
    const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
    const shortText = (v) => typeof v === 'string' && v.length <= 40;
    const PREFS = {
      routilityNavLayout: (v) => isObj(v) && (!v.order || Array.isArray(v.order)) && (!v.hidden || Array.isArray(v.hidden)),
      routilityServerLayout: (v) => isObj(v) && (!v.order || Array.isArray(v.order)) && (!v.hidden || Array.isArray(v.hidden)),
      routilityThemeSlots: (v) => Array.isArray(v) && v.length <= 20 && v.every(x => x === null || (isObj(x) && isObj(x.colors) && Object.values(x.colors).every(c => typeof c === 'string' && c.length <= 40) && (x.fx === undefined || (typeof x.fx === 'string' && x.fx.length <= 20)) && ['blur', 'tint', 'see', 'round'].every(k => x[k] === undefined || Number.isFinite(x[k])))),
      routilityNavCollapsed: (v) => typeof v === 'boolean',
      routilityLayouts: isObj,
      routilityHomeLayout: (v) => isObj(v) || Array.isArray(v),
      routilityHiddenGames: Array.isArray,
      routilityHiddenNames: isObj,
      routilityChatSize: (v) => v === null || (isObj(v) && Number.isFinite(v.w) && Number.isFinite(v.h)),
      routilityChatWindowSize: (v) => v === null || (isObj(v) && Number.isFinite(v.w) && Number.isFinite(v.h)),
      routilityPriceAlerts: isObj,
      routilityChartMode: shortText,
      routilityModalSort: shortText,
      routilityClassicViews: isObj,
      routilityTheme: (v) => isObj(v) && isObj(v.colors) && Object.values(v.colors).every(c => typeof c === 'string' && c.length <= 40) && (v.fx === undefined || (typeof v.fx === 'string' && v.fx.length <= 20)) && ['blur', 'tint', 'see', 'round'].every(k => v[k] === undefined || Number.isFinite(v[k])),
      routilityFun: (v) => isObj(v) && (v.spent === undefined || Number.isFinite(v.spent)) && (v.items === undefined || (Array.isArray(v.items) && v.items.length <= 500 && v.items.every(x => isObj(x) && typeof x.kind === 'string' && Number.isFinite(x.id) && Number.isFinite(x.price) && Number.isFinite(x.at)))) && (v.worn === undefined || (Array.isArray(v.worn) && v.worn.length <= 50 && v.worn.every(Number.isFinite))),
    };
    const myId = () => document.querySelector('meta[name="user-data"]')?.getAttribute('data-userid') || '';
    const validPlay = (v) => isObj(v) && isObj(v.days) && Object.keys(v.days).length <= 1000 && Object.entries(v.days).every(([d, games]) => /^\d{4}-\d{2}-\d{2}$/.test(d) && isObj(games) && Object.entries(games).every(([u, m]) => /^\d+$/.test(u) && Number.isFinite(m) && m >= 0 && m <= 1440)) && (v.place === undefined || isObj(v.place));
    const mergePlay = (a, b) => {
      const days = { ...((a && a.days) || {}) };
      for (const [d, games] of Object.entries(b.days)) {
        days[d] = { ...(days[d] || {}) };
        for (const [u, m] of Object.entries(games)) days[d][u] = Math.max(days[d][u] || 0, Math.round(m));
      }
      const place = { ...((a && a.place) || {}) };
      for (const [u, id] of Object.entries(b.place || {})) if (/^\d+$/.test(u) && Number.isFinite(Number(id)) && !place[u]) place[u] = Number(id);
      return { days, place, last: (a && a.last) || 0 };
    };
    const RESET_PREFS = ['routilityTheme', 'routilityThemeImage', 'routilityFont', 'routilityServerLayout', 'routilityNavLayout', 'routilityNavCollapsed', 'routilityLayouts', 'routilityHomeLayout', 'routilityChatSize', 'routilityChatWindowSize', 'routilityChartMode', 'routilityModalSort', 'routilityClassicViews', 'routilityFun'];
    buttons.appendChild(button(lt('Export'), () => {
      const me = myId();
      const playKey = me ? 'routilityPlaytime:' + me : null;
      const funKey = me ? 'routilityFun:' + me : null;
      chrome.storage.local.get(['routilitySettings', ...Object.keys(PREFS), ...(playKey ? [playKey] : []), ...(funKey ? [funKey] : [])], (st) => {
        const prefs = {};
        for (const k of Object.keys(PREFS)) if (st[k] !== undefined) prefs[k] = st[k];
        if (funKey && st[funKey] !== undefined) prefs.routilityFun = st[funKey];
        const mine = st.routilitySettings || {};
        const settings = {};
        for (const k of Object.keys(DEFAULTS)) settings[k] = k in mine && typeof mine[k] === typeof DEFAULTS[k] ? mine[k] : DEFAULTS[k];
        if (Object.hasOwn(FIAT_SYMBOLS, mine.calcRateCurrency)) settings.calcRateCurrency = mine.calcRateCurrency;
        const out = { routility: 2, settings, prefs };
        if (playKey && st[playKey] && isObj(st[playKey].days)) out.playtime = { userId: me, days: st[playKey].days, place: st[playKey].place || {} };
        const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
        const a = el('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'routility-settings.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        say(lt('Saved {file}.', { file: 'routility-settings.json' }));
      });
    }));
    const file = el('input');
    file.type = 'file';
    file.accept = 'application/json,.json';
    file.hidden = true;
    file.addEventListener('change', async () => {
      const f = file.files && file.files[0];
      file.value = '';
      if (!f) return;
      let parsed = null;
      try { parsed = JSON.parse(await f.text()); } catch {}
      const incoming = parsed && typeof parsed === 'object' ? (parsed.settings || parsed) : null;
      if (!incoming || typeof incoming !== 'object') return say(lt('That file isn’t a RoUtility settings file.'));
      const clean = {};
      for (const [k, v] of Object.entries(incoming)) if (k in DEFAULTS && typeof v === typeof DEFAULTS[k]) clean[k] = v;
      const count = Object.keys(clean).length;
      if ('calcRate' in clean) clean.calcRateCurrency = Object.hasOwn(FIAT_SYMBOLS, incoming.calcRateCurrency) ? incoming.calcRateCurrency : 'USD';
      const prefs = {};
      const given = parsed && isObj(parsed.prefs) ? parsed.prefs : {};
      for (const [k, test] of Object.entries(PREFS)) {
        if (!(k in given)) continue;
        const v = given[k];
        if (test(v) && JSON.stringify(v).length <= 200000) prefs[k] = v;
      }
      if (prefs.routilityFun && myId()) {
        prefs['routilityFun:' + myId()] = prefs.routilityFun;
        delete prefs.routilityFun;
      }
      const play = parsed && isObj(parsed.playtime) && /^\d+$/.test(String(parsed.playtime.userId)) && validPlay(parsed.playtime) ? parsed.playtime : null;
      if (!Object.keys(clean).length && !Object.keys(prefs).length && !play) return say(lt('That file isn’t a RoUtility settings file.'));
      const playKey = play ? 'routilityPlaytime:' + play.userId : null;
      chrome.storage.local.get(['routilitySettings', ...(playKey ? [playKey] : [])], (st) => {
        const extra = playKey ? { [playKey]: mergePlay(st[playKey], play) } : {};
        chrome.storage.local.set({ routilitySettings: { ...(st.routilitySettings || {}), ...clean }, ...prefs, ...extra }, () => {
          if (chrome.runtime.lastError) return say(lt('Couldn’t load that file. Chrome didn’t save it, try again.'));
          finish({ did: 'import', count, lists: !!Object.keys(prefs).length, play: !!play });
        });
      });
    });
    buttons.appendChild(file);
    buttons.appendChild(button(lt('Import'), () => file.click()));
    buttons.appendChild(button(lt('Reset'), (btn, text) => {
      if (text.textContent !== lt('Sure?')) {
        text.textContent = lt('Sure?');
        setTimeout(() => { text.textContent = lt('Reset'); }, 3000);
        return;
      }
      text.textContent = lt('Reset');
      chrome.storage.local.get(null, (all) => chrome.storage.local.remove([...RESET_PREFS, ...Object.keys(all).filter(k => k.startsWith('routilityFun:'))], () => {
        if (chrome.runtime.lastError) return say(lt('Couldn’t save it. Try again.'));
        chrome.storage.local.set({ routilitySettings: { ...DEFAULTS } }, () => (chrome.runtime.lastError ? say(lt('Couldn’t save it. Try again.')) : finish({ did: 'reset' })));
      }));
    }));
    status.classList.add('routility-set-row');
    backup.card.appendChild(status);
    section.appendChild(backup);
  }

  const SYNONYMS = {
    '$': 'price currency usd', 'r$': 'robux', usd: 'price currency', dollar: 'price currency', dollars: 'price currency', money: 'price currency robux', cash: 'price currency', euro: 'currency', euros: 'currency', pound: 'currency', pounds: 'currency',
    worth: 'value price', cost: 'price', costs: 'price', expensive: 'price', cheap: 'price', profit: 'gain value', loss: 'gain lose', win: 'gain verdict', average: 'rap', rolimons: 'value',
    hide: 'hide off', remove: 'hide', disable: 'hide off', blur: 'streamer', stream: 'streamer', streaming: 'streamer', youtube: 'streamer', twitch: 'streamer', private: 'streamer hidden privacy',
    alert: 'notification', alerts: 'notification', notify: 'notification', popup: 'notification hover', desktop: 'notification',
    hover: 'hover card', tooltip: 'hover hint', peek: 'preview hover',
    dark: 'theme', light: 'theme', color: 'theme colors', colour: 'theme colors', colours: 'theme colors', background: 'theme backdrop', look: 'theme classic',
    lag: 'ping region server', country: 'region', location: 'region', laggy: 'ping region server',
    old: 'classic', retro: 'classic', nostalgia: 'classic', nostalgic: 'classic',
    outfit: 'outfits avatar', clothes: 'clothing avatar', hat: 'accessories', hats: 'accessories', accessory: 'accessories',
    unfriend: 'unfriended unfriend', unfriended: 'unfriend history',
    lim: 'limited', lims: 'limited', ugc: 'ugc limited',
    group: 'community communities', groups: 'community communities', clan: 'community',
    sidebar: 'menu sidebar', nav: 'menu sidebar', left: 'sidebar',
    message: 'chat messages', dm: 'chat messages', dms: 'chat messages', inbox: 'messages',
    offer: 'trade', offers: 'trade', inbound: 'received', outbound: 'sent', incoming: 'received', outgoing: 'sent', accepted: 'completed', rejected: 'declined',
    join: 'server join launch', hotkey: 'press keys ctrl', shortcut: 'press keys ctrl shortcut', keyboard: 'keys press',
    translate: 'language', buy: 'purchase buying', spend: 'spent spending', bought: 'purchase spent',
  };

  let searchMemo = null;

  function searchIndex() {
    if (searchMemo) return searchMemo;
    const both = (...parts) => parts.filter(Boolean).flatMap(x => [x, lt(x)]).join(' ').toLowerCase();
    const seen = new Set();
    searchMemo = [];
    const free = new Map(ALL_ROWS.filter(d => d.key && d.title && !d.parent).map(d => [d.key, d]));
    for (const tab of TABS) {
      const page = PAGES[tab.key];
      if (!page) continue;
      for (const g of page.groups) for (const def of g.rows) {
        const id = def.key || (def.exp ? 'exp:' + def.exp.id : def.custom);
        if (!def.title || def.custom === 'showLink' || seen.has(id) || (def.parent && free.has(def.key))) continue;
        seen.add(id);
        const parent = def.parent && ALL_ROWS.find(x => x.key === def.parent);
        searchMemo.push({
          tab, group: g, def, id,
          title: both(def.title, def.place && PLACES[def.place]),
          keywords: (def.keywords || '').toLowerCase(),
          where: both(g.title, tab.label, parent && parent.title),
          desc: both(def.desc),
        });
      }
    }
    return searchMemo;
  }

  function queryWords(text) {
    return String(text || '').toLowerCase().replace(/[^\p{L}\p{N}$]+/gu, ' ').trim().split(/\s+/).filter(Boolean);
  }

  function alternatives(word) {
    const alts = new Set([word]);
    if (word.length > 3 && /s$/.test(word)) alts.add(word.slice(0, -1));
    for (const [k, v] of Object.entries(SYNONYMS)) if (k === word || (word.length >= 4 && k.startsWith(word))) for (const x of v.split(' ')) alts.add(x);
    return [...alts];
  }

  const OPTIONAL = new Set('a an the in on of to for my me i how do can is it its and or with from at by turn show hide remove disable enable off see get want where mode setting settings'.split(' '));

  function scoreEntry(entry, words) {
    let total = 0;
    for (const word of words) {
      let best = 0;
      const near = (hay, w) => new RegExp('(^|[^\\p{L}\\p{N}])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'u').test(hay);
      for (const alt of alternatives(word)) {
        if (alt === word || alt === word.slice(0, -1)) {
          if (entry.title.includes(alt)) best = Math.max(best, near(entry.title, alt) ? 9 : 6);
          else if (entry.keywords.includes(alt)) best = Math.max(best, 5);
          else if (entry.where.includes(alt)) best = Math.max(best, 3);
          else if (entry.desc.includes(alt)) best = Math.max(best, near(entry.desc, alt) ? 2 : 1);
        } else if (near(entry.title, alt)) best = Math.max(best, 5);
        else if (entry.keywords.includes(alt)) best = Math.max(best, 3);
        else if (near(entry.desc, alt)) best = Math.max(best, 1);
      }
      if (!best && !OPTIONAL.has(word)) return 0;
      total += best;
    }
    return total;
  }

  function rankSettings(words) {
    if (!words.length) return [];
    return searchIndex()
      .map((entry, i) => ({ entry, i, score: scoreEntry(entry, words) }))
      .filter(x => x.score)
      .sort((a, b) => b.score - a.score || a.i - b.i)
      .map(x => x.entry);
  }

  function settingsSearch(settings, save, stored, cache) {
    const field = el('div', 'foundation-web-input flex items-center width-full relative clip group/interactable stroke-standard bg-none height-1000 radius-medium padding-x-medium gap-x-small stroke-contrast-alpha focus-within:stroke-system-emphasis routility-set-search');
    field.appendChild(stateLayer());
    field.appendChild(icon('search', 'routility-set-search-icon'));
    const input = el('input', 'width-full min-width-0 padding-none bg-none stroke-none outline-none content-emphasis placeholder:content-muted text-body-medium placeholder:text-body-medium');
    input.type = 'search';
    input.placeholder = lt('Search settings');
    input.setAttribute('aria-label', lt('Search RoUtility settings'));
    input.autocomplete = 'off';
    input.spellcheck = false;
    field.appendChild(input);
    field.addEventListener('mousedown', (e) => { if (e.target !== input) { e.preventDefault(); input.focus(); } });
    const results = el('div', 'flex flex-col gap-xlarge routility-set-results');
    results.hidden = true;
    const render = () => {
      const words = queryWords(input.value);
      results.textContent = '';
      results.hidden = !words.length;
      results.parentElement?.classList.toggle('routility-finding', !!words.length);
      if (!words.length) return;
      const rows = [];
      let found = 0;
      const groups = new Map();
      for (const hit of rankSettings(words).slice(0, 40)) {
        const id = hit.tab.key + '|' + hit.group.title;
        if (!groups.has(id)) groups.set(id, { tab: hit.tab, g: hit.group, hits: [] });
        groups.get(id).hits.push(hit.def);
      }
      for (const { tab, g, hits } of groups.values()) {
        const wrap = group(lt(g.title) === lt(tab.label) ? lt(tab.label) : `${lt(tab.label)}: ${lt(g.title)}`);
        for (const def of hits) {
          found++;
          if (def.custom === 'experiment') wrap.card.appendChild(experimentRow(def.exp, settings, save));
          else if (def.custom) {
            const go = button(lt('Open'), () => {
              goTo(tab.hash);
              const wait = setInterval(() => {
                const target = document.querySelector(`.routility-pane[data-tab="${tab.hash}"] [data-key="${def.custom}"]`);
                if (!target) return;
                clearInterval(wait);
                if (target.closest('[hidden]')) document.querySelector(`.routility-pane[data-tab="${tab.hash}"] .routility-set-more-btn`)?.click();
                target.scrollIntoView({ block: 'center', behavior: 'smooth' });
              }, 100);
              setTimeout(() => clearInterval(wait), 4000);
            });
            const r = row(lt(def.title), lt(def.desc), go, true);
            r.classList.add('routility-set-row');
            wrap.card.appendChild(r);
          } else {
            const r = featureRow(def, settings, save, rows);
            if (def.place) r.querySelector('.routility-set-text')?.appendChild(el('p', 'text-body-small margin-none content-muted', lt('In {place}', { place: lt(PLACES[def.place]) })));
            wrap.card.appendChild(r);
          }
        }
        results.appendChild(wrap);
      }
      if (!found) results.appendChild(el('p', 'text-body-medium content-muted margin-none routility-set-empty', lt('No settings match “{query}”.', { query: input.value.trim() })));
      paint(rows, settings);
      fillMocks(results);
    };
    let timer = null;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(render, 120);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && input.value) {
        e.stopPropagation();
        input.value = '';
        render();
      }
    });
    return {
      field,
      results,
      hideWhileSearching: (n) => n.classList.add('routility-find-rest'),
      search: (query) => {
        input.value = query;
        render();
      },
    };
  }

  function buildPane(tab, stored, cache) {
    const settings = { ...DEFAULTS, ...(stored.routilitySettings || {}) };
    fiat.settings = settings;
    if (stored.routilityFiatRates) fiat.rates = stored.routilityFiatRates.rates || null;
    let bar = null;
    let barTurn = 0;
    const showBar = (text, offer) => {
      const turn = ++barTurn;
      if (!bar) {
        bar = el('div', 'routility-injected routility-set-applied');
        const words = el('span', 'text-body-medium');
        words.setAttribute('role', 'status');
        bar.appendChild(words);
        section.appendChild(bar);
      }
      bar.firstChild.textContent = text;
      bar.querySelector('button')?.remove();
      if (!offer) return;
      bar.appendChild(button(lt('Reload Other Tabs'), (btn) => {
        btn.disabled = true;
        window.RoUtilityUI.request({ type: 'reloadRobloxTabs' }, r => r && typeof r.n === 'number').then((r) => {
          if (turn !== barTurn) return;
          bar.firstChild.textContent = r ? ltn(r.n, 'Reloaded {n} tab.', 'Reloaded {n} tabs.') : lt('Couldn’t reload the other tabs.');
          if (r) btn.remove();
          else btn.disabled = false;
        });
      }));
    };
    let typed = null;
    let typedTimer = 0;
    const write = (patch) => chrome.storage.local.get('routilitySettings', (st) => {
      if (chrome.runtime.lastError) return showBar(lt('Couldn’t save it. Try again.'));
      chrome.storage.local.set({ routilitySettings: { ...settings, ...(st.routilitySettings || {}), ...patch } }, () => {
        if (chrome.runtime.lastError) return showBar(lt('Couldn’t save it. Try again.'));
        if ('oldLeftNav' in patch) return location.reload();
        if ('currency' in patch) return chrome.runtime.sendMessage({ type: 'fiatRates' }, () => { void chrome.runtime.lastError; location.reload(); });
        if (Object.keys(patch).some(k => !/^forum(Style|Density|Avatars|Stat)/.test(k))) showBar(lt('Saved. Roblox pages you already have open pick this up when they reload.'), true);
        else if (bar) showBar(lt('Saved.'));
      });
    });
    const save = (patch, typing) => {
      Object.assign(settings, patch);
      clearTimeout(typedTimer);
      if (typing) {
        typed = { ...typed, ...patch };
        typedTimer = setTimeout(() => { const p = typed; typed = null; write(p); }, 300);
      } else {
        write({ ...typed, ...patch });
        typed = null;
      }
    };

    const root = el('div', 'tab-pane active routility-pane routility-injected');
    root.dataset.tab = tab.hash;
    const section = el('section', 'settings-container-v2 flex flex-col gap-xlarge padding-bottom-large routility-set');
    const page = PAGES[tab.key];
    const head = header(lt(tab.title), page && page.intro && lt(page.intro));
    section.appendChild(head);
    const trimmable = !!page && !page.full && page.groups.reduce((n, g) => n + g.rows.length, 0) > 8;
    const trim = trimmable && settings.settingsView !== 'all';
    if (trimmable) {
      const top = el('div', 'routility-set-head-top');
      head.firstChild.replaceWith(top);
      top.append(el('h2', 'text-heading-medium content-emphasis margin-none', lt(tab.title)), viewSwitch(trim ? 'simple' : 'all', (v) => {
        settings.settingsView = v;
        chrome.storage.local.get('routilitySettings', (st) => {
          chrome.storage.local.set({ routilitySettings: { ...(st.routilitySettings || {}), settingsView: v } }, rebuildPane);
        });
      }));
    }


    if (tab.key === 'info') {
      const finder = settingsSearch(settings, save, stored, cache);
      section.appendChild(finder.results);
      liveFinder = finder;
      const before = section.children.length;
      infoPane(section, cache, settings, stored || {}, save);
      [...section.children].slice(before).forEach(n => finder.hideWhileSearching(n));
      if (searchQuery) finder.search(searchQuery);
    }

    if (tab.key === 'whatsnew') whatsNewPane(section);

    if (page) {
      const rows = [];
      const tuck = [];
      let tucked = 0;
      for (const g of page.groups) {
        const wrap = group(lt(g.title), g.note && lt(g.note));
        const byKey = new Map(g.rows.filter(x => x.key).map(x => [x.key, x]));
        const subs = new Map();
        const topOf = (def) => {
          let d = def;
          while (d.parent && byKey.has(d.parent)) d = byKey.get(d.parent);
          return d === def ? null : d.key;
        };
        const place = (def, node) => {
          const top = topOf(def);
          if (!top) return wrap.card.appendChild(node);
          let box = subs.get(top);
          if (!box) {
            box = el('div', 'routility-set-subs');
            subs.set(top, box);
            wrap.card.appendChild(box);
          }
          box.appendChild(node);
        };
        const one = (def) => {
          if (def.custom === 'showLink') {
            const link = row(lt(def.title), lt(def.desc), button(lt('Open What to Show'), () => goTo('#!/routility/show')), true);
            link.classList.add('routility-set-row');
            link.dataset.key = 'showLink';
            place(def, link);
            return;
          }
          if (def.custom === 'preferredRegion') {
            const FLAG_SET = new Set('us ca mx br ar cl co pe gb ie fr de nl be lu ch at it es pt pl cz se no dk fi ee lv lt ro hu bg gr tr ua il ae sa qa in sg hk jp kr tw cn th my id ph vn au nz za eg ng ke'.split(' '));
            const codes = new Map();
            try {
              const dn = new Intl.DisplayNames(['en'], { type: 'region' });
              for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) {
                const code = String.fromCharCode(a, b);
                const nm = dn.of(code);
                if (!nm || nm === code) continue;
                const prev = codes.get(nm.toLowerCase());
                if (!prev || (!FLAG_SET.has(prev) && FLAG_SET.has(code.toLowerCase()))) codes.set(nm.toLowerCase(), code.toLowerCase());
              }
            } catch {}
            codes.set('france', 'fr');
            codes.set('united states', 'us');
            codes.set('united kingdom', 'gb');
            codes.set('hong kong', 'hk');
            const flagFor = (country) => {
              const cc = codes.get(String(country || '').toLowerCase());
              return cc && FLAG_SET.has(cc) ? chrome.runtime.getURL(`assets/flags/${cc}.svg`) : '';
            };
            const holder = el('div', 'routility-region-select');
            const prRow = row(lt('Preferred Region'), lt('When you press Play, join a server in this region and see its details. Closest to me estimates your region from your time zone (it never leaves your browser). Off lets Roblox pick inside the app, so there are no server details.'), holder, true);
            prRow.classList.add('routility-set-row', 'routility-set-row-select', 'routility-set-child');
            prRow.dataset.key = 'preferredRegion';
            prRow.querySelector('h3')?.classList.replace('text-title-large', 'text-title-medium');
            place(def, prRow);
            const fill = (list) => {
              const names = new Map();
              for (const dc of list || []) {
                const name = [...new Set([dc.city, dc.country].filter(Boolean))].join(', ');
                if (name && !names.has(name)) names.set(name, dc.country || '');
              }
              const sorted = [...names.entries()].sort((a, b) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0]));
              const current = typeof settings.preferredRegion === 'string' ? settings.preferredRegion : '';
              if (current && current !== 'auto' && !names.has(current)) sorted.unshift([current, '']);
              const short = (n) => n.replace(/, United States$/, ', USA').replace(/, United Kingdom$/, ', UK').replace(/, United Arab Emirates$/, ', UAE');
              const opts = [{ value: '', label: lt('Off (Roblox picks)') }, { value: 'auto', label: lt('Closest to me') }, ...sorted.map(([n, country]) => ({ value: n, label: short(n), icon: flagFor(country) }))];
              holder.textContent = '';
              holder.appendChild(select(lt('Preferred Region'), opts, current, (v) => save({ preferredRegion: v })));
            };
            holder.appendChild(el('span', 'text-body-small content-muted', lt('Loading regions…')));
            chrome.runtime.sendMessage({ type: 'getDatacenters' }, (res) => { void chrome.runtime.lastError; fill(res && res.list); });
            return;
          }
          if (def.custom === 'layoutPreview') {
            wrap.card.appendChild(layoutVisualizer(stored));
            return;
          }
          if (def.custom === 'plusThemes') {
            place(def, plusThemes(settings, save));
            return;
          }
          if (def.custom === 'themeEditor') {
            place(def, themeEditor(settings));
            return;
          }
          if (def.custom === 'navLayout') {
            wrap.card.appendChild(navVisualizer(stored, settings, save));
            return;
          }
          if (def.custom === 'serverLayout') {
            wrap.card.appendChild(serverVisualizer(stored, settings));
            return;
          }
          if (def.custom === 'priceAlertList') {
            const box = el('div', 'routility-set-row routility-alert-list');
            box.dataset.key = 'priceAlertList';
            const draw = () => chrome.storage.local.get('routilityPriceAlerts', (st) => {
              const all = st.routilityPriceAlerts || {};
              const ids = Object.keys(all);
              box.textContent = '';
              if (!ids.length) {
                box.appendChild(el('div', 'text-body-small content-muted routility-alert-empty', lt('No alerts yet. Open a limited and press Price Alert under Best Price.')));
                return;
              }
              chrome.runtime.sendMessage({ type: 'getAssetThumbs', ids }, (thumbs) => {
                void chrome.runtime.lastError;
                for (const id of ids) {
                  const a = all[id];
                  const r = el('div', 'routility-alert-row');
                  const pic = el('span', 'routility-alert-thumb');
                  if (thumbs && thumbs[id]) {
                    const img = el('img');
                    img.src = thumbs[id];
                    img.alt = '';
                    pic.appendChild(img);
                  }
                  const name = el('a', 'text-body-medium content-emphasis text-overflow routility-alert-name', a.name);
                  name.href = `https://www.roblox.com/catalog/${id}`;
                  const target = el('span', 'text-body-small content-muted routility-alert-target', lt('At or below R$ {price}', { price: Number(a.target).toLocaleString('en-US') }));
                  const info = el('div', 'routility-alert-info');
                  info.append(name, target);
                  r.append(pic, info, button(lt('Remove'), () => chrome.storage.local.get('routilityPriceAlerts', (s2) => {
                    const next = { ...(s2.routilityPriceAlerts || {}) };
                    delete next[id];
                    chrome.storage.local.set({ routilityPriceAlerts: next });
                  })));
                  box.appendChild(r);
                }
              });
            });
            draw();
            let onAlertsSeen = false;
            const onAlerts = (changes, area) => {
              if (!box.isConnected) {
                if (onAlertsSeen) chrome.storage.onChanged.removeListener(onAlerts);
                return;
              }
              onAlertsSeen = true;
              if (area === 'local' && changes.routilityPriceAlerts) draw();
            };
            chrome.storage.onChanged.addListener(onAlerts);
            wrap.card.appendChild(box);
            return;
          }
          if (def.custom === 'socialVerify') {
            const send = (msg) => new Promise(r => chrome.runtime.sendMessage(msg, (res) => { void chrome.runtime.lastError; r(res); }));
            let busy = false;
            let draw = () => {};
            const verifyBtn = button(lt('Verify with Roblox'), async (btn, text) => {
              if (busy) return;
              busy = true;
              btn.disabled = true;
              text.textContent = lt('Waiting for Roblox…');
              const res = await send({ type: 'forumSignIn' });
              let ok = false;
              if (res && res.pairing) {
                const until = Date.now() + 180000;
                while (Date.now() < until) {
                  await new Promise(r => setTimeout(r, 1000));
                  const c = await send({ type: 'forumClaim', pairing: res.pairing });
                  if (c && c.status === 200) {
                    send({ type: 'forumSignInClose', pairing: res.pairing });
                    ok = true;
                    break;
                  }
                  if (c && c.status && c.status !== 404) break;
                }
              }
              if (ok) ok = !!((await send({ type: 'socialSync', force: true })) || {}).ok;
              busy = false;
              draw(ok ? '' : lt('Verifying didn’t finish. Try again.'));
            });
            const vRow = row(lt(def.title), lt(def.desc), verifyBtn, true);
            vRow.classList.add('routility-set-row', 'routility-set-child');
            vRow.dataset.key = 'socialVerify';
            draw = async (err) => {
              const st = await send({ type: 'socialState', me: document.querySelector('meta[name="user-data"]')?.dataset.userid });
              const label = verifyBtn.querySelector('.text-truncate-end');
              const done = !!(st && st.verified);
              label.textContent = done ? lt('Verified') : lt('Verify with Roblox');
              verifyBtn.disabled = done || !(st && st.me);
              vRow.description.textContent = err || (st && !st.me ? lt('Sign in to Roblox first.') : lt(def.desc));
            };
            draw();
            place(def, vRow);
            return;
          }
          if (def.custom === 'discordHook') {
            discordRows(def, wrap.card);
            return;
          }
          if (def.custom === 'notifyTest') {
            const testRow = row(lt(def.title), lt(def.desc), button(lt('Send Test'), (btn, text) => {
              btn.disabled = true;
              text.textContent = lt('Sending…');
              chrome.runtime.sendMessage({ type: 'notifyTest' }, (res) => {
                void chrome.runtime.lastError;
                text.textContent = res === 'denied' ? lt('Notifications Are Blocked') : res ? lt('Sent') : lt('Didn’t Send, Try Again');
                if (res === 'denied') btn.dataset.rtTip = lt('Chrome or your computer is blocking notifications. Allow them for Chrome in your system settings.');
                setTimeout(() => { text.textContent = lt('Send Test'); btn.disabled = false; }, res ? 2000 : 4000);
              });
            }), true);
            testRow.classList.add('routility-set-row');
            testRow.dataset.key = 'notifyTest';
            wrap.card.appendChild(testRow);
            return;
          }
          if (def.custom === 'experiment') {
            place(def, experimentRow(def.exp, settings, save));
            return;
          }
          if (def.custom === 'funItems') {
            place(def, funItems(def));
            return;
          }
          if (def.custom === 'funBadges') {
            place(def, funBadges(def, settings, save));
            return;
          }
          if (def.custom === 'freeItems') {
            place(def, freeItems(def));
            return;
          }
          if (def.custom === 'chartMode') {
            const chartRow = row(
              lt('Price Chart Opens In'),
              lt('Which chart item pages show first.'),
              select(lt('Price Chart Opens In'), [{ value: 'robux', label: 'Robux' }, { value: 'usd', label: 'USD' }],
                stored.routilityChartMode === 'usd' ? 'usd' : 'robux',
                (mode) => chrome.storage.local.set({ routilityChartMode: mode }))
            );
            chartRow.classList.add('routility-set-row', 'routility-set-row-select');
            chartRow.dataset.key = 'chartMode';
            wrap.card.appendChild(chartRow);
            return;
          }
          place(def, featureRow(def, settings, save, rows, !!topOf(def)));
        };
        if (g.grid) wrap.card.appendChild(showGrid(g, settings, save, rows));
        else for (const def of g.rows) {
          const seen = new Set(nodesOf(wrap.card));
          one(def);
          if (trim && !BASIC.has(def.key || def.custom) && !fresh.has(def.key)) {
            const fresh = nodesOf(wrap.card).filter(n => !seen.has(n));
            if (fresh.length) tucked++;
            for (const n of fresh) {
              n.hidden = true;
              tuck.push(n);
            }
          }
        }
        if (trim) {
          for (const box of wrap.card.querySelectorAll(':scope > .routility-set-subs')) if ([...box.children].every(n => n.hidden)) {
            box.hidden = true;
            tuck.push(box);
          }
          if ([...wrap.card.children].every(n => n.hidden)) {
            wrap.hidden = true;
            tuck.push(wrap);
          }
        }
        section.appendChild(wrap);
      }
      if (tucked) {
        const more = el('div', 'routility-set-more');
        more.appendChild(el('span', 'text-body-medium content-muted', ltn(tucked, '{n} more setting on this page.', '{n} more settings on this page.')));
        const showMore = button(lt('Show Them'), () => {
          for (const n of tuck) n.hidden = false;
          more.remove();
        });
        showMore.classList.add('routility-set-more-btn');
        more.appendChild(showMore);
        section.appendChild(more);
      }
      paint(rows, settings);
      fillMocks(section);
    }

    const note = takeNote();
    if (note) showBar(note, true);
    root.appendChild(section);
    return root;
  }

  function restoreNativeActive(menu) {
    if (menu.querySelector('.menu-option-content.active')) return;
    const a = [...menu.querySelectorAll('.menu-option-content')].find(x => x.getAttribute('href') === location.hash);
    if (a) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
  }

  function goTo(hash) {
    if (location.hash !== hash) history.pushState(history.state, '', RoUtilityPath() + location.search + hash);
    setOpen(hash);
  }

  function menuLink(className, text, href, onClick) {
    const li = el('li', 'menu-option routility-injected ' + className);
    li.setAttribute('role', 'tab');
    const a = el('a', 'menu-option-content');
    a.href = href;
    a.appendChild(el('span', 'font-caption-header', text));
    a.appendChild(el('span', 'rbx-tab-subtitle'));
    a.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!chrome.runtime?.id) {
        history.replaceState(null, '', RoUtilityPath() + location.search + href);
        location.reload();
        return;
      }
      onClick();
    });
    li.appendChild(a);
    return li;
  }

  function ensureTitle() {
    const native = document.querySelector('#react-user-account-base > h1:not(.routility-settings-title)');
    if (!native || native.nextElementSibling?.classList.contains('routility-settings-title')) return;
    document.querySelectorAll('.routility-settings-title').forEach(n => n.remove());
    const h1 = el('h1', 'routility-injected routility-settings-title', lt('RoUtility Settings'));
    const logo = el('img', 'routility-settings-logo');
    logo.src = chrome.runtime.getURL('assets/icons/logo.png');
    logo.alt = '';
    h1.prepend(logo);
    native.after(h1);
  }

  function ensureMenu(menu) {
    if (menu.querySelector('.routility-menu-item')) return;
    const split = el('li', 'routility-injected routility-menu-split');
    split.setAttribute('role', 'separator');
    const entry = menuLink('routility-menu-entry', 'RoUtility', TABS[0].hash, () => goTo(TABS[0].hash));
    const logo = el('img', 'routility-menu-entry-logo');
    logo.src = chrome.runtime.getURL('assets/icons/logo.png');
    logo.alt = '';
    entry.querySelector('.font-caption-header').before(logo);
    menu.append(split, entry);
    menu.appendChild(menuSearch(menu));
    let lastSection = null;
    for (const tab of TABS) {
      if (tab.foot) continue;
      if (tab.section && tab.section !== lastSection) {
        lastSection = tab.section;
        const many = TABS.filter(t => t.section === tab.section).length > 1;
        const line = el('li', 'routility-injected routility-sub routility-menu-divider' + (many ? ' routility-menu-group' : ''));
        line.setAttribute('role', 'separator');
        line.dataset.section = tab.section;
        if (many) {
          if (GROUP_ICONS[tab.section]) line.appendChild(el('span', 'icon icon-regular-' + GROUP_ICONS[tab.section] + ' routility-menu-group-icon'));
          line.appendChild(el('span', 'routility-menu-group-name', lt(tab.section)));
        }
        menu.appendChild(line);
      }
      const li = menuLink('routility-sub routility-menu-item', lt(tab.label), tab.hash, () => goTo(tab.hash));
      li.id = 'routility-' + tab.key;
      li.dataset.section = tab.section || '';
      menu.appendChild(li);
    }
    const foot = el('li', 'routility-injected routility-sub routility-menu-foot');
    foot.setAttribute('role', 'separator');
    const back = menuLink('routility-sub routility-menu-entry routility-menu-back', lt('Roblox Settings'), lastNativeHash, () => {
      location.hash = lastNativeHash;
      window.scrollTo({ top: 0 });
    });
    back.querySelector('.font-caption-header').before(el('span', 'icon-logo-r routility-menu-entry-logo routility-menu-back-logo'));
    menu.append(foot);
    for (const tab of TABS.filter(t => t.foot)) {
      const li = menuLink('routility-sub routility-menu-entry routility-menu-exp', lt(tab.label), tab.hash, () => goTo(tab.hash));
      li.id = 'routility-' + tab.key;
      li.querySelector('.font-caption-header').before(el('span', 'icon-logo-r routility-menu-entry-logo routility-menu-back-logo routility-menu-exp-logo'));
      menu.appendChild(li);
    }
    menu.appendChild(back);
    loadFresh().then(() => markMenu(menu));
  }

  function tabHits(tab, words) {
    return rankSettings(words).filter(e => e.tab === tab);
  }

  function menuSearch(menu) {
    const li = el('li', 'routility-injected routility-sub routility-menu-search');
    const box = el('label', 'routility-menu-search-box');
    box.appendChild(icon('search', 'routility-menu-search-icon'));
    const input = el('input');
    input.type = 'search';
    input.placeholder = lt('Search settings');
    input.setAttribute('aria-label', lt('Search RoUtility settings'));
    input.autocomplete = 'off';
    input.spellcheck = false;
    box.appendChild(input);
    li.appendChild(box);
    const words = () => queryWords(input.value);
    const matches = (text, list) => list.every(w => alternatives(w).some(a => text.includes(a)));
    const filter = () => {
      const list = words();
      const shown = new Set();
      for (const tab of TABS) {
        const item = menu.querySelector('#routility-' + tab.key);
        if (!item) continue;
        const hits = list.length ? tabHits(tab, list).length : 0;
        const on = !list.length || hits > 0 || matches(tab.label.toLowerCase() + ' ' + lt(tab.label).toLowerCase(), list);
        item.classList.toggle('routility-menu-off', !on);
        item.querySelector('.routility-menu-count')?.remove();
        if (list.length && hits) item.querySelector('.menu-option-content').appendChild(el('span', 'routility-menu-count', String(hits)));
        if (on) shown.add(tab.section || '');
      }
      for (const line of menu.querySelectorAll('.routility-menu-divider')) line.classList.toggle('routility-menu-off', !!list.length && !shown.has(line.dataset.section));
      menu.classList.toggle('routility-menu-searching', !!list.length);
      searchQuery = input.value.trim();
      if (searchQuery && open !== TABS[0].hash) goTo(TABS[0].hash);
      else liveFinder?.search(searchQuery);
    };
    const reveal = (tries = 0) => {
      const list = words();
      if (!list.length) return;
      const pane = document.querySelector(`.routility-pane[data-tab="${CSS.escape(open || '')}"]`);
      if (!pane) {
        if (tries < 12) setTimeout(() => reveal(tries + 1), 150);
        return;
      }
      const tab = TABS.find(t => t.hash === open);
      const hit = tab && tabHits(tab, list)[0];
      const target = hit && pane.querySelector(`[data-key="${CSS.escape(hit.id)}"]`);
      if (!target) return;
      if (target.closest('[hidden]')) pane.querySelector('.routility-set-more-btn')?.click();
      const flash = target.closest('.routility-show-line') || target;
      flash.scrollIntoView({ block: 'center', behavior: 'smooth' });
      flash.classList.remove('routility-set-flash');
      void flash.offsetWidth;
      flash.classList.add('routility-set-flash');
    };
    let typing = 0;
    input.addEventListener('input', () => {
      clearTimeout(typing);
      typing = setTimeout(filter, 120);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        clearTimeout(typing);
        input.value = '';
        filter();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        menu.querySelector(':is(.routility-menu-item, .routility-menu-exp):not(.routility-menu-off) .menu-option-content')?.click();
      }
    });
    menu.addEventListener('click', (e) => {
      if (words().length && e.target.closest('.routility-menu-item, .routility-menu-exp')) setTimeout(reveal, 200);
    }, true);
    return li;
  }

  function apply() {
    if (!langReady) return;
    const menu = document.querySelector('.settings-left-navigation .menu-vertical');
    const content = document.querySelector('.settings-left-navigation .tab-content');
    if (!menu || !content) return;
    ensureMenu(menu);
    ensureTitle();
    const modeOn = !!open;
    if (document.documentElement.classList.contains('routility-settings-mode') !== modeOn) {
      document.documentElement.classList.toggle('routility-settings-mode', modeOn);
    }
    const ours = [...menu.querySelectorAll('.routility-menu-item > .menu-option-content, .routility-menu-exp > .menu-option-content')];
    for (const stale of document.querySelectorAll('.routility-pane')) if (stale !== pane && stale !== leaving) stale.remove();

    if (open) {
      for (const a of menu.querySelectorAll('.menu-option-content')) {
        const want = a.getAttribute('href') === open && ours.includes(a);
        if (want && !a.classList.contains('active')) {
          a.classList.add('active');
          a.setAttribute('aria-current', 'page');
        } else if (!want && a.classList.contains('active')) {
          a.classList.remove('active');
          a.removeAttribute('aria-current');
        }
      }
      if ((pane || leaving) && !content.classList.contains('routility-open')) content.classList.add('routility-open');
      if (pane && pane.parentElement !== content) content.appendChild(pane);
    } else {
      for (const a of ours) {
        if (a.classList.contains('active')) {
          a.classList.remove('active');
          a.removeAttribute('aria-current');
        }
      }
      if (content.classList.contains('routility-open')) content.classList.remove('routility-open');
      restoreNativeActive(menu);
    }
  }

  let building = null;
  let leaving = null;
  let liveFinder = null;
  let searchQuery = '';

  function rebuildPane() {
    const hash = open;
    if (!hash) return;
    open = null;
    setOpen(hash);
  }

  function setOpen(hash) {
    const next = isOurs(hash) ? hash : null;
    if (next === open && (!next || (pane && pane.dataset.tab === next) || building === next)) return apply();
    open = next;
    if (pane) {
      if (next && !leaving) leaving = pane;
      else pane.remove();
      pane = null;
    }
    if (!next && leaving) {
      leaving.remove();
      leaving = null;
    }
    building = next;
    if (next) {
      const tab = TABS.find(t => t.hash === next);
      Promise.all([window.RoUtilityI18n.ready, loadFresh()]).then(() => chrome.storage.local.get(['routilitySettings', 'routilityFiatRates', 'routilityChartMode', 'routilityHiddenGames', 'routilityHiddenNames', 'routilityLayouts', 'routilityLayoutSeen', 'routilityHomeLayout', 'routilityNavLayout', 'routilityServerLayout'], (stored) => {
        chrome.runtime.sendMessage({ type: 'getCacheStatus' }, (cache) => {
          void chrome.runtime.lastError;
          if (open !== next || building !== next) return;
          building = null;
          pane?.remove();
          pane = buildPane(tab, stored, cache || {});
          pane.classList.add('routility-pane-in');
          leaving?.remove();
          leaving = null;
          apply();
        });
      }));
      window.scrollTo({ top: 0 });
    }
    apply();
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('.settings-left-navigation .menu-option-content');
    if (!a || a.parentElement.classList.contains('routility-injected')) return;
    userNav = true;
    booting = false;
    clearTimeout(settleTimer);
  }, true);

  function keepOurHash() {
    if (open && location.hash !== open) history.replaceState(history.state, '', RoUtilityPath() + location.search + open);
  }

  function settleSoon() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      booting = false;
      keepOurHash();
    }, 1200);
  }

  window.addEventListener('popstate', (e) => {
    if (!isOurs(location.hash)) return;
    e.stopImmediatePropagation();
    setOpen(location.hash);
  }, true);

  window.addEventListener('hashchange', (e) => {
    const to = new URL(e.newURL).hash;
    if (isOurs(to)) {
      e.stopImmediatePropagation();
      if (location.hash === to) setOpen(to);
      return;
    }
    if (booting && !userNav) {
      settleSoon();
      return;
    }
    userNav = false;
    if (to.startsWith('#!/')) lastNativeHash = to;
    setOpen(null);
  }, true);

  function start() {
    const root = document.querySelector('#user-account') || document.body;
    let queued = false;
    const watcher = new MutationObserver(() => {
      if (!chrome.runtime?.id) {
        watcher.disconnect();
        return;
      }
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        apply();
      });
    });
    watcher.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    if (open) {
      const target = open;
      open = null;
      setOpen(target);
    } else {
      apply();
    }
  }

  if (booting) setTimeout(() => { if (booting) settleSoon(); }, 8000);
  const boot = () => window.RoUtilityI18n.ready.then(() => {
    langReady = true;
    start();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

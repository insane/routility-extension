(function () {
  'use strict';

  const { el, onFrame, formatUSD, formatNumber, prices, request } = window.RoUtilityUI;
  const { lt, ltn, LT } = window.RoUtilityI18n;
  let state = null;

  const CARD = '.tab-pane.active .avatar-item-list .hlist > li.item-card';

  let acronyms = null;

  function cardText(li) {
    if (!li.dataset.routilitySearch) {
      const name = li.querySelector('.item-card-name')?.textContent || li.querySelector('[data-item-name]')?.dataset.itemName || '';
      const id = (li.querySelector('a[href*="/catalog/"], a[href*="/bundles/"]')?.getAttribute('href') || '').match(/\/(?:catalog|bundles)\/(\d+)/);
      li.dataset.routilitySearch = (name + ' ' + (id ? id[1] + ' ' + ((acronyms && acronyms[id[1]]) || '') : '')).toLowerCase();
    }
    return li.dataset.routilitySearch;
  }

  function loadAcronyms() {
    acronyms = {};
    request({ type: 'itemAcronyms' }, r => r && typeof r === 'object').then((r) => {
      if (!r || !Object.keys(r).length) {
        setTimeout(() => { acronyms = null; }, 30000);
        return;
      }
      acronyms = r;
      document.querySelectorAll('[data-routility-search]').forEach(n => delete n.dataset.routilitySearch);
      if (state && state.query) apply();
    });
  }

  function apply() {
    const s = state;
    if (!s) return;
    ensureBox();
    limListen();
    limTab();
    if (!LIM.on && !LIM.paused) document.querySelectorAll('.routility-av-lim-list, .routility-av-lim-crumb').forEach(n => n.remove());
    limEnsure();
    const root = document.documentElement;
    const q = root.classList.contains('routility-sandbox') && root.dataset.routilitySbSrc === 'market' ? '' : s.query;
    if (q && acronyms === null) loadAcronyms();
    const cards = [...document.querySelectorAll(LIM.on ? '.tab-pane.active .avatar-item-list .routility-av-lim-list > li.item-card' : CARD)];
    let shown = 0;
    for (const li of cards) {
      const name = li.querySelector('.item-card-name')?.textContent || '';
      if (li.dataset.routilityName !== name) {
        li.dataset.routilityName = name;
        delete li.dataset.routilitySearch;
      }
      const miss = (!!q && !q.split(/\s+/).every(w => cardText(li).includes(w))) || !passesFilter(s, li);
      li.classList.toggle('routility-av-miss', miss);
      if (!miss) shown++;
    }
    document.documentElement.classList.toggle('routility-av-searching', isActive(s));
    if (cards.length !== s.lastCount) {
      s.lastCount = cards.length;
      s.lastGrowth = Date.now();
    }
    status(shown, cards.length);
  }

  function status(shown, total) {
    const s = state;
    const list = document.querySelector('.tab-pane.active #avatar-items-container .avatar-item-list');
    let row = document.querySelector('.routility-av-status');
    const count = document.querySelector('.routility-av-count');
    if (count) {
      const text = isActive(s) ? ltn(shown, '{n} result', '{n} results') : '';
      if (count.textContent !== text) count.textContent = text;
    }
    if (!isActive(s) || !list) {
      row?.remove();
      clearTimeout(s.settle);
      return;
    }
    if (!row || row.previousElementSibling !== list) {
      row?.remove();
      row = el('div', 'routility-injected routility-av-status');
      list.after(row);
    }
    const loading = Date.now() - s.lastGrowth < 1500;
    const want = loading ? 'loading' : shown ? 'done' : 'empty';
    const text = want === 'empty' ? (s.query ? lt('No items match "{query}".', { query: s.query }) : lt('No items match these filters.')) : '';
    if (row.dataset.state !== want || row.dataset.text !== text) {
      row.dataset.state = want;
      row.dataset.text = text;
      row.textContent = '';
      if (want === 'loading') {
        const tiles = el('ul', 'hlist routility-av-sk');
        for (let i = 0; i < 7; i++) {
          const li = el('li', 'routility-av-sk-card');
          li.append(el('span', 'routility-sk routility-av-sk-thumb'), el('span', 'routility-sk routility-av-sk-line'));
          tiles.appendChild(li);
        }
        row.appendChild(tiles);
      } else if (text) {
        row.appendChild(el('p', 'text-secondary routility-av-empty', text));
      }
    }
    clearTimeout(s.settle);
    if (loading) s.settle = setTimeout(schedule, 1600 - (Date.now() - s.lastGrowth));
  }

  const STATE_LAYER = 'absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)] group-disabled/interactable:bg-none';
  const BY_SUB = new Set(['body', 'clothing', 'accessories']);
  const NAMES = { recent: LT('recent items') };

  function placeholder() {
    if (LIM.on) return lt('Search limiteds');
    const parts = LIM.on ? ['accessories', 'limiteds'] : [...document.querySelectorAll('#avatar-web-app .breadcrumb-container:not(.routility-av-lim-crumb) li')].map(l => l.textContent.trim()).filter(Boolean);
    const top = (parts[0] || '').toLowerCase();
    const last = parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
    const sub = last && last !== 'all' ? (top === 'accessories' ? lt('{type} accessories', { type: last }) : last) : '';
    const name = BY_SUB.has(top) && sub ? sub : NAMES[top] ? lt(NAMES[top]) : top;
    return name ? lt('Search {name}', { name }) : lt('Search');
  }

  function filterCount(s) {
    return (s.filter.show !== 'all' ? 1 : 0) + (s.filter.limited ? 1 : 0) + (s.filter.sale ? 1 : 0) + (s.filter.roblox ? 1 : 0);
  }

  function isActive(s) {
    return !!s.query || filterCount(s) > 0;
  }

  function passesFilter(s, li) {
    const f = s.filter;
    if (f.show !== 'all') {
      const worn = !!li.querySelector('.item-card-equipped[data-item-status="equipped"]');
      if (f.show === 'wearing' ? !worn : worn) return false;
    }
    if (f.limited) {
      if (!li.querySelector('.restriction-icon[class*="icon-limited"]')) return false;
      const own = tradable();
      if (own && !own.has(cardId(li))) return false;
    }
    if (f.sale || f.roblox) {
      if (!saleKey(li)) return false;
      const info = itemInfo(li);
      if (info && f.sale && info.off !== (f.sale === 'off')) return false;
      if (info && f.roblox && !info.roblox) return false;
    }
    return true;
  }

  const SALE = { known: new Map(), pending: new Set(), failed: new Set(), timer: null };
  const SHOP_SALE = new Set(['NotApplicable', 'ShopOnly', 'ShopAndMyExperiences', 'ShopAndAllExperiences', 'ShopAndExperiencesById']);
  const LIMITED_KINDS = new Set(['Collectible', 'LimitedUnique', 'Limited']);

  function saleKey(li) {
    const href = li.querySelector('a[href*="/catalog/"], a[href*="/bundles/"]')?.getAttribute('href') || '';
    const m = href.match(/\/(catalog|bundles)\/(\d+)/);
    return m ? (m[1] === 'bundles' ? 'Bundle:' : 'Asset:') + m[2] : '';
  }

  function itemInfo(li) {
    const key = saleKey(li);
    if (!key || SALE.failed.has(key)) return null;
    if (SALE.known.has(key)) return SALE.known.get(key);
    SALE.pending.add(key);
    if (!SALE.timer) SALE.timer = setTimeout(loadSale, 60);
    return null;
  }

  async function loadSale() {
    SALE.timer = null;
    const keys = [...SALE.pending].filter(k => !SALE.known.has(k));
    SALE.pending.clear();
    for (let i = 0; i < keys.length; i += 100) {
      const chunk = keys.slice(i, i + 100);
      const d = await catalogPost({ items: chunk.map(k => { const [itemType, id] = k.split(':'); return { itemType, id: Number(id) }; }) });
      if (!d || !Array.isArray(d.data)) {
        for (const k of chunk) SALE.failed.add(k);
        continue;
      }
      const got = new Set();
      for (const it of d.data) {
        const key = (it.itemType === 'Bundle' ? 'Bundle:' : 'Asset:') + it.id;
        const free = it.priceStatus === 'Free' || it.price === 0;
        const limited = (it.itemRestrictions || []).some(r => LIMITED_KINDS.has(r));
        const soldOut = (Number(it.totalQuantity) > 0 || limited) && (Number(it.unitsAvailableForConsumption) === 0 || it.quantityLimitPerUser === 0);
        const shop = !it.saleLocationType || SHOP_SALE.has(it.saleLocationType);
        const buyable = !it.isOffSale && !soldOut && shop && (free || Number(it.price) > 0) && it.priceStatus !== 'Off Sale';
        SALE.known.set(key, { off: !buyable, roblox: Number(it.creatorTargetId) === 1 && it.creatorType !== 'Group' });
        got.add(key);
      }
      for (const k of chunk) if (!got.has(k)) SALE.known.set(k, { off: true, roblox: false });
    }
    if (state) {
      state.lastGrowth = Date.now();
      schedule();
    }
  }

  function tradable() {
    if (LIM.items) return LIM.ids;
    limitedsData().then(() => {
      if (state) {
        state.lastGrowth = Date.now();
        schedule();
      }
    });
    return null;
  }

  function closeFilterMenu() {
    const s = state;
    if (!s || !s.menu) return;
    s.menu.remove();
    s.menu = null;
    document.querySelector('.routility-av-filter-btn')?.setAttribute('aria-expanded', 'false');
    document.removeEventListener('mousedown', s.onOutside, true);
    document.removeEventListener('keydown', s.onEsc, true);
    if (s.untrack) s.untrack();
    s.untrack = null;
  }

  function menuItem(label, checked, onPick) {
    const item = el('button', 'relative clip group/interactable focus-visible:outline-focus foundation-web-menu-item flex items-center content-default cursor-pointer stroke-none bg-none text-align-x-left width-full text-body-medium padding-x-medium padding-y-small gap-x-medium radius-medium routility-av-filter-item');
    item.type = 'button';
    item.setAttribute('role', 'menuitemcheckbox');
    item.setAttribute('aria-checked', String(checked));
    item.appendChild(el('div', STATE_LAYER));
    item.appendChild(el('span', 'grow-1 content-emphasis', label));
    const tick = el('span', 'routility-av-filter-tick');
    tick.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    tick.style.visibility = checked ? 'visible' : 'hidden';
    item.appendChild(tick);
    item.addEventListener('click', onPick);
    return item;
  }

  function renderFilterMenu() {
    const s = state;
    if (!s || !s.menu) return;
    const menu = s.menu.querySelector('.routility-av-filter-menu');
    menu.textContent = '';
    menu.appendChild(el('div', 'text-label-small content-muted routility-av-filter-head', lt('Show')));
    for (const [value, label] of [['all', lt('All items')], ['wearing', lt('Wearing')], ['not', lt('Not wearing')]]) {
      menu.appendChild(menuItem(label, s.filter.show === value, () => setFilter({ show: value })));
    }
    menu.appendChild(el('div', 'routility-av-filter-sep'));
    menu.appendChild(menuItem(lt('Limiteds only'), s.filter.limited, () => setFilter({ limited: !s.filter.limited })));
    menu.appendChild(menuItem(lt('On sale only'), s.filter.sale === 'on', () => setFilter({ sale: s.filter.sale === 'on' ? '' : 'on' })));
    menu.appendChild(menuItem(lt('Offsale only'), s.filter.sale === 'off', () => setFilter({ sale: s.filter.sale === 'off' ? '' : 'off' })));
    menu.appendChild(menuItem(lt('Made by Roblox'), !!s.filter.roblox, () => setFilter({ roblox: !s.filter.roblox })));
    if (filterCount(s)) {
      menu.appendChild(el('div', 'routility-av-filter-sep'));
      const reset = el('button', 'foundation-web-link bg-none stroke-none appearance-none inline-flex items-center content-emphasis no-underline hover:underline cursor-pointer text-body-medium routility-av-filter-clear', lt('Clear filters'));
      reset.type = 'button';
      reset.addEventListener('click', () => setFilter({ show: 'all', limited: false, sale: '', roblox: false }));
      menu.appendChild(reset);
    }
  }

  function setFilter(patch) {
    const s = state;
    if (!s) return;
    Object.assign(s.filter, patch);
    s.lastGrowth = Date.now();
    updateFilterButton();
    renderFilterMenu();
    schedule();
  }

  function updateFilterButton() {
    const s = state;
    const btn = document.querySelector('.routility-av-filter-btn');
    if (!s || !btn) return;
    const n = filterCount(s);
    const badge = btn.querySelector('.routility-av-filter-badge');
    badge.textContent = n ? String(n) : '';
    badge.hidden = !n;
    btn.classList.toggle('routility-av-filter-on', n > 0);
  }

  function openFilterMenu(btn) {
    const s = state;
    if (s.menu) return closeFilterMenu();
    const pop = el('div', 'routility-injected routility-av-filter-pop');
    const menu = el('div', 'foundation-web-menu bg-surface-100 stroke-standard stroke-default shadow-transient-high radius-large padding-small routility-av-filter-menu');
    menu.setAttribute('role', 'menu');
    pop.appendChild(menu);
    document.body.appendChild(pop);
    s.menu = pop;
    renderFilterMenu();
    const place = () => {
      const r = btn.getBoundingClientRect();
      pop.style.left = Math.round(r.left) + 'px';
      pop.style.top = window.RoUtilityUI.dropTop(r, pop);
    };
    place();
    btn.setAttribute('aria-expanded', 'true');
    s.onOutside = (e) => { if (!pop.contains(e.target) && !btn.contains(e.target)) closeFilterMenu(); };
    s.onEsc = (e) => { if (e.key === 'Escape') closeFilterMenu(); };
    document.addEventListener('mousedown', s.onOutside, true);
    document.addEventListener('keydown', s.onEsc, true);
    s.untrack = window.RoUtilityUI.trackPopover(pop, btn, place, closeFilterMenu);
  }

  function filterButton() {
    const btn = el('button', 'relative clip group/interactable focus-visible:outline-focus cursor-pointer flex items-center gap-small shrink-0 stroke-standard stroke-contrast-alpha bg-none height-1000 radius-medium padding-x-medium content-emphasis text-label-medium routility-av-filter-btn');
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.appendChild(el('div', STATE_LAYER));
    btn.appendChild(el('span', null, lt('Filter Items')));
    const badge = el('span', 'routility-av-filter-badge');
    badge.hidden = true;
    btn.appendChild(badge);
    const chev = el('span', 'icon icon-regular-chevron-small-down size-500');
    chev.setAttribute('aria-hidden', 'true');
    btn.appendChild(chev);
    btn.addEventListener('click', () => openFilterMenu(btn));
    return btn;
  }

  function ensureBox() {
    const s = state;
    const crumb = document.querySelector('#avatar-web-app .breadcrumb-container');
    if (!crumb) return;
    const host = crumb.parentElement;
    const existing = host.parentElement.querySelector(':scope > .routility-av-toolbar');
    if (existing) {
      if (existing.previousElementSibling !== host) host.after(existing);
      const input = existing.querySelector('input');
      const ph = placeholder();
      if (input.placeholder !== ph) {
        input.placeholder = ph;
        input.setAttribute('aria-label', ph);
      }
      const hide = !document.querySelector('.tab-pane.active #avatar-items-container .avatar-item-list');
      if (existing.hidden !== hide) {
        existing.hidden = hide;
        if (hide) closeFilterMenu();
      }
      return;
    }
    host.classList.add('routility-av-crumb-row');
    if (!host.querySelector('.routility-av-count')) crumb.after(el('span', 'text-secondary routility-injected routility-av-count'));
    const bar = el('div', 'routility-injected routility-av-toolbar');
    const box = el('div', 'routility-injected routility-av-search');
    const field = el('div', 'foundation-web-input flex items-center width-full relative clip group/interactable focus-visible:outline-focus disabled:outline-none stroke-standard bg-none height-1000 radius-medium padding-x-medium gap-x-small stroke-contrast-alpha focus-within:stroke-system-emphasis');
    const layer = el('div', STATE_LAYER + ' pointer-events-none');
    layer.setAttribute('aria-hidden', 'true');
    const lead = el('div', 'flex shrink-0 items-center');
    const glass = el('span', 'grow-0 shrink-0 basis-auto icon icon-regular-magnifying-glass size-[var(--icon-size-medium)] content-emphasis');
    glass.setAttribute('aria-hidden', 'true');
    lead.appendChild(glass);
    const input = el('input', 'width-full min-width-0 padding-none bg-none stroke-none outline-none content-emphasis placeholder:content-muted [appearance:none] text-body-medium placeholder:text-body-medium routility-av-search-input');
    input.type = 'search';
    input.placeholder = placeholder();
    input.setAttribute('aria-label', input.placeholder);
    input.maxLength = 100;
    input.spellcheck = false;
    input.autocomplete = 'off';
    input.value = s.raw;
    const trail = el('div', 'flex shrink-0 items-center');
    const clear = el('button', 'foundation-web-icon-button relative clip group/interactable focus-visible:outline-focus disabled:outline-none cursor-pointer relative flex items-center justify-center padding-none stroke-none select-none size-600 radius-circle bg-action-link routility-av-search-clear');
    clear.type = 'button';
    clear.setAttribute('aria-label', lt('Clear'));
    const clearLayer = el('div', STATE_LAYER);
    clearLayer.setAttribute('aria-hidden', 'true');
    clear.append(clearLayer, el('span', 'icon icon-regular-x size-400 content-emphasis'));
    clear.hidden = !s.raw;
    trail.appendChild(clear);
    field.append(layer, lead, input, trail);
    box.appendChild(field);
    let timer = null;
    const set = (v) => {
      s.raw = v;
      clear.hidden = !v;
      clearTimeout(timer);
      timer = setTimeout(() => {
        s.query = v.trim().toLowerCase();
        s.lastGrowth = Date.now();
        schedule();
      }, 120);
    };
    input.addEventListener('input', () => set(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && input.value) {
        e.stopPropagation();
        input.value = '';
        set('');
      }
    });
    clear.addEventListener('click', () => {
      input.value = '';
      set('');
      input.focus();
    });
    bar.append(filterButton(), box);
    host.after(bar);
    updateFilterButton();
  }

  const LIM = { on: false, paused: false, items: null, ids: null, job: null, cards: null, pics: new Map(), busy: new Set(), csrf: '' };
  const LIM_ON = 'routility-av-lim-on';
  const CLASSIC = new Set(['Limited', 'LimitedUnique']);

  async function catalogPost(body) {
    for (let i = 0; i < 5; i++) {
      try {
        const r = await fetch('https://catalog.roblox.com/v1/catalog/items/details', { method: 'POST', credentials: 'include', headers: Object.assign({ 'content-type': 'application/json' }, LIM.csrf ? { 'x-csrf-token': LIM.csrf } : {}), body: JSON.stringify(body) });
        if (r.status === 403 && r.headers.get('x-csrf-token')) { LIM.csrf = r.headers.get('x-csrf-token'); continue; }
        if (r.status === 429 || r.status >= 500) { await new Promise(res => setTimeout(res, 1500 * (i + 1))); continue; }
        return r.ok ? await r.json() : null;
      } catch {
        await new Promise(res => setTimeout(res, 1000));
      }
    }
    return null;
  }

  function limitedsData() {
    if (LIM.items) return Promise.resolve(LIM.items);
    if (!LIM.job) {
      LIM.job = (async () => {
        const me = document.querySelector('meta[name="user-data"]')?.dataset.userid;
        if (!me || !window.RoUtilityUI.collectibles) return [];
        const lists = await Promise.all([window.RoUtilityUI.collectibles(me, { pages: 30 }), window.RoUtilityUI.collectibles(me, { pages: 30, inventory: true })]);
        let failed = lists.every(r => !r || r.status !== 'ok');
        const owned = new Map();
        for (const x of lists.flatMap(r => (r && r.items) || [])) {
          if (x.bundle) continue;
          const had = owned.get(x.targetId);
          if (!had || x.rap > had.rap) owned.set(x.targetId, { id: x.targetId, name: x.name, rap: x.rap });
        }
        const ids = [...owned.keys()];
        const out = [];
        for (let i = 0; i < ids.length; i += 100) {
          const d = await catalogPost({ items: ids.slice(i, i + 100).map(id => ({ itemType: 'Asset', id: Number(id) })) });
          if (!d) failed = true;
          for (const it of (d && d.data) || []) {
            const restr = it.itemRestrictions || [];
            if (!restr.some(x => CLASSIC.has(x))) continue;
            const type = SANDBOX_TYPES[it.assetType] || '';
            if (!SECTION_FOR[type]) continue;
            const o = owned.get(String(it.id));
            if (o) out.push(Object.assign(o, { type, name: it.name || o.name }));
          }
        }
        out.sort((a, b) => b.rap - a.rap);
        if (failed) {
          LIM.job = null;
          out.failed = true;
          return out;
        }
        LIM.items = out;
        LIM.ids = new Set(out.map(x => x.id));
        return out;
      })();
    }
    return LIM.job;
  }

  async function limThumbs(ids, paint) {
    for (let round = 0; round < 3; round++) {
      const need = ids.filter(id => !LIM.pics.get(id));
      if (!need.length) return;
      if (round) await wait(1500);
      await Promise.all(limThumbJobs(need));
      paint();
    }
  }

  function limThumbJobs(need) {
    const jobs = [];
    for (let i = 0; i < need.length; i += 100) {
      const part = need.slice(i, i + 100);
      jobs.push(fetch('https://thumbnails.roblox.com/v1/batch', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify(part.map(id => ({ requestId: id, type: 'Asset', targetId: Number(id), size: '150x150', format: 'webp' }))) })
        .then(r => (r.ok ? r.json() : null))
        .then((d) => { for (const t of (d && d.data) || []) if (t.imageUrl) LIM.pics.set(String(t.targetId), t.imageUrl); })
        .catch(() => {}));
    }
    return jobs;
  }

  function limCard(it) {
    const li = el('li', 'list-item item-card seven-column routility-av-lim-card');
    li.dataset.id = it.id;
    const box = el('div', 'item-card-container remove-panel');
    const link = el('div', 'item-card-link');
    const a = el('a', 'item-card-thumb-container');
    a.href = `https://www.roblox.com/catalog/${it.id}/`;
    const t = el('div', 'item-card-thumb');
    const holder = el('span', 'thumbnail-2d-container float-left overflow-hidden');
    const img = el('img');
    img.alt = '';
    img.loading = 'lazy';
    img.dataset.for = it.id;
    if (LIM.pics.get(it.id)) img.src = LIM.pics.get(it.id);
    holder.appendChild(img);
    t.appendChild(holder);
    a.appendChild(t);
    link.appendChild(a);
    const cap = el('div', 'item-card-caption');
    const nameLink = el('a', 'item-card-name-link');
    nameLink.href = a.href;
    const name = el('div', 'item-card-name', it.name);
    name.title = it.name;
    nameLink.appendChild(name);
    cap.appendChild(nameLink);
    box.append(link, cap);
    li.appendChild(box);
    const go = (e) => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      limToggle(it, li);
    };
    a.addEventListener('click', go);
    nameLink.addEventListener('click', go);
    return li;
  }

  async function limToggle(it, li) {
    const w = wear;
    if (!w || LIM.busy.has(it.id)) return;
    const section = SECTION_FOR[it.type];
    if (!section) return;
    LIM.busy.add(it.id);
    li.classList.add('routility-av-lim-pending');
    const hide = () => {
      LIM.paused = true;
      document.documentElement.classList.remove(LIM_ON);
      document.querySelectorAll('.routility-av-lim-list, .routility-av-lim-crumb').forEach(n => n.remove());
      return () => {
        LIM.paused = false;
        if (!LIM.on) return;
        document.documentElement.classList.add(LIM_ON);
        limEnsure();
      };
    };
    const viaPopup = async () => {
      if (!RIGID.test(it.type) || wear !== w) return false;
      const id = String(it.id);
      const restore = hide();
      try {
        return await advanced((values) => {
          if (values.includes(id)) return values.map(v => (v === id ? '' : v));
          const slot = values.findIndex(v => !v);
          return slot < 0 ? null : values.map((v, i) => (i === slot ? id : v));
        });
      } finally {
        restore();
      }
    };
    w.queue = (w.queue || Promise.resolve()).then(async () => (RIGID.test(it.type) && wear === w && await change(it.id, it.name, it.type)) || (await viaPopup()) || viaSection(w, it.id, it.name, section[0], section[1], false, hide)).catch(() => false).then((done) => {
      LIM.busy.delete(it.id);
      li.classList.remove('routility-av-lim-pending');
      if (!done) wearError(lt('Couldn’t change {name}. Try again, or open its section.', { name: it.name }));
      refreshWearing();
    });
  }

  function limSkeleton() {
    const li = el('li', 'list-item item-card seven-column routility-av-lim-sk');
    li.append(el('div', 'routility-sk routility-av-lim-sk-thumb'), el('div', 'routility-sk routility-av-lim-sk-name'));
    return li;
  }

  function limEnsure() {
    if (!LIM.on || LIM.paused) return;
    const holder = document.querySelector('.tab-pane.active #avatar-items-container .avatar-item-list');
    if (!holder) return;
    let list = holder.querySelector(':scope > .routility-av-lim-list');
    if (!list) {
      document.querySelectorAll('.routility-av-lim-list').forEach(n => n.remove());
      list = el('ul', 'hlist item-cards-stackable routility-injected routility-av-lim-list');
      holder.prepend(list);
      list.append(...(LIM.cards && LIM.shown ? LIM.cards : Array.from({ length: 14 }, limSkeleton)));
      if (LIM.shown) window.RoUtilityInventory?.refresh();
    }
    const row = document.querySelector('#avatar-web-app .tab-pane.active .routility-av-crumb-row') || document.querySelector('#avatar-web-app .breadcrumb-container:not(.routility-av-lim-crumb)')?.parentElement;
    if (row && !row.querySelector('.routility-av-lim-crumb')) {
      document.querySelectorAll('.routility-av-lim-crumb').forEach(n => n.remove());
      const crumb = el('ul', 'breadcrumb-container routility-injected routility-av-lim-crumb');
      const first = el('li');
      first.appendChild(el('span', null, lt('Accessories')));
      const sep = el('li');
      const arrow = el('span', 'grow-0 shrink-0 basis-auto icon icon-regular-chevron-small-right size-[var(--icon-size-small)]');
      arrow.setAttribute('aria-hidden', 'true');
      sep.appendChild(arrow);
      const last = el('li');
      last.appendChild(el('span', null, lt('Limiteds')));
      crumb.append(first, sep, last);
      row.prepend(crumb);
    }
  }

  async function limRender() {
    const started = Date.now();
    document.querySelectorAll('.routility-av-lim-list').forEach(n => n.replaceChildren(...Array.from({ length: 14 }, limSkeleton)));
    limEnsure();
    let items = await limitedsData();
    if (items.failed && !items.length && LIM.on) {
      await new Promise(r => setTimeout(r, 3000));
      if (LIM.on) items = await limitedsData();
    }
    const wait = 350 - (Date.now() - started);
    if (wait > 0) await new Promise(r => setTimeout(r, wait));
    if (!LIM.on) return;
    LIM.cards = items.length ? items.map(it => limCard(it)) : [el('li', 'text-secondary routility-av-lim-empty', items.failed ? lt('Couldn’t load limiteds. Try again.') : lt('No classic limiteds you can wear.'))];
    LIM.shown = true;
    document.querySelectorAll('.routility-av-lim-list').forEach(n => n.replaceChildren(...LIM.cards));
    limEnsure();
    window.RoUtilityInventory?.refresh();
    if (state) {
      state.lastGrowth = Date.now();
      schedule();
    }
    limThumbs(items.map(x => x.id), () => {
      for (const img of document.querySelectorAll('.routility-av-lim-list img[data-for]')) if (!img.src && LIM.pics.get(img.dataset.for)) img.src = LIM.pics.get(img.dataset.for);
    });
  }

  const LIM_KEY = 'routilityAvLimiteds';

  function limSet(on) {
    if (LIM.on === on) return;
    LIM.on = on;
    try {
      if (on) localStorage.setItem(LIM_KEY, '1');
      else localStorage.removeItem(LIM_KEY);
    } catch {}
    document.documentElement.classList.toggle(LIM_ON, on);
    document.querySelector('.routility-av-lim-tab')?.classList.toggle('active', on);
    if (on) {
      LIM.shown = false;
      limRender();
    } else document.querySelectorAll('.routility-av-lim-list, .routility-av-lim-crumb').forEach(n => n.remove());
    if (state) {
      state.lastGrowth = Date.now();
      schedule();
    }
  }

  let limAllowed = null;
  try {
    chrome.storage.local.get('routilitySettings', (st) => {
      limAllowed = ((st && st.routilitySettings) || {}).avatarLimiteds !== false;
      if (state) schedule();
    });
  } catch {}

  function limTab() {
    if (/^\/my\/avatar\/?$/i.test(RoUtilityPath()) && new URLSearchParams(location.search).has('sandbox')) {
      document.querySelectorAll('.routility-av-lim-tab').forEach(n => n.remove());
      return;
    }
    if (!limAllowed) {
      if (limAllowed === false && LIM.on) limSet(false);
      return;
    }
    const lists = [...document.querySelectorAll('#avatar-web-app .tab-horizontal-submenu ul')];
    const ul = lists.find(u => [...u.children].some(li => li.textContent.trim() === 'Gear'));
    if (!LIM.restored) {
      let saved = false;
      try { saved = localStorage.getItem(LIM_KEY) === '1'; } catch {}
      if (saved && document.querySelector('.tab-pane.active #avatar-items-container .avatar-item-list')) {
        LIM.restored = true;
        limSet(true);
      } else if (!saved) LIM.restored = true;
    }
    if (!ul || ul.querySelector('.routility-av-lim-tab')) return;
    const li = el('li', 'routility-injected routility-av-lim-tab' + (LIM.on ? ' active' : ''), lt('Limiteds'));
    const pick = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      if (li.dataset.picked) return;
      li.dataset.picked = '1';
      setTimeout(() => { delete li.dataset.picked; }, 400);
      const close = ul.querySelector(':scope > li.active:not(.routility-av-lim-tab)') || ul.querySelector(':scope > li:not(.routility-av-lim-tab)');
      limSet(true);
      if (close) press(close);
    };
    li.addEventListener('pointerdown', pick);
    li.addEventListener('click', pick);
    ul.appendChild(li);
  }

  let limWatch = false;
  function limListen() {
    if (limWatch) return;
    limWatch = true;
    const leave = (e) => {
      if (!LIM.on || !e.isTrusted || (e.button !== undefined && e.button !== 0)) return;
      const t = e.target;
      if (t.closest?.('.routility-av-lim-tab')) return;
      if (t.closest?.('#avatar-web-app .tab-horizontal-submenu li')) limSet(false);
    };
    document.addEventListener('pointerdown', leave, true);
    document.addEventListener('click', leave, true);
  }

  const schedule = onFrame(apply);

  function setup() {
    if (state) return;
    state = { raw: '', query: '', filter: { show: 'all', limited: false, sale: '', roblox: false }, menu: null, lastCount: 0, lastGrowth: 0, settle: null };
    state.observer = new MutationObserver(() => {
      try {
        limTab();
        limEnsure();
      } catch {}
      schedule();
    });
    state.observer.observe(document.querySelector('#content') || document.body, { childList: true, subtree: true, characterData: true });
    schedule();
  }


  const FIXED = /Animation$|^(Face|Head|DynamicHead)$/;
  const BODY_PART = /^(Head|DynamicHead|Torso|LeftArm|RightArm|LeftLeg|RightLeg)$/;
  const HIDDEN_TYPES = /Animation$/;
  const WRITE = /avatar\.roblox\.com\/v\d+\/avatar$|avatar\.roblox\.com\/v\d+\/outfits\/\d+\/wear|set-wearing|avatar\.roblox\.com\/v\d+\/avatar\/(set|remove|wear)/;
  let wear = null;

  const NATIVE_WORN = '.item-card-equipped:not(.routility-av-worn)';

  function cardId(li) {
    return ((li.querySelector('a[href*="/catalog/"]')?.getAttribute('href') || '').match(/\/catalog\/(\d+)/) || [])[1] || '';
  }

  function markWorn() {
    const w = wear;
    const ids = new Set(w && w.assets ? w.assets.filter(a => !a.fake).map(a => a.id) : []);
    for (const li of document.querySelectorAll('#avatar-web-app .avatar-item-list li.item-card')) {
      if (li.closest('.routility-av-snapshot')) continue;
      const ours = li.querySelector('.routility-av-worn');
      const want = ids.has(cardId(li)) && !li.querySelector(NATIVE_WORN);
      if (want && !ours) {
        const caption = li.querySelector('.item-card-caption');
        if (!caption) continue;
        const mark = el('div', 'item-card-equipped routility-injected routility-av-worn');
        mark.dataset.itemStatus = 'equipped';
        const icon = el('span', 'grow-0 shrink-0 basis-auto icon icon-filled-circle-check size-[var(--icon-size-medium)] item-card-equipped-icon');
        icon.setAttribute('aria-hidden', 'true');
        mark.appendChild(icon);
        caption.prepend(mark);
      } else if (!want && ours) ours.remove();
    }
  }

  function cardFor(id) {
    const cards = [...document.querySelectorAll('.avatar-item-list li.item-card')].filter(l => !l.closest('.routility-av-snapshot, .routility-av-lim-list') && (l.querySelector('a[href*="/catalog/"]')?.getAttribute('href') || '').includes(`/catalog/${id}/`));
    return cards.find(c => c.closest('.tab-pane.active')) || cards[0] || null;
  }

  function press(node) {
    for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
      const Ctor = type.startsWith('pointer') ? PointerEvent : MouseEvent;
      node.dispatchEvent(new Ctor(type, { bubbles: true, cancelable: true, view: window, button: 0 }));
    }
  }

  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  const RIGID = /^(Hat|HairAccessory|FaceAccessory|NeckAccessory|ShoulderAccessory|FrontAccessory|BackAccessory|WaistAccessory)$/;
  const SUB_TYPE = { head: 'Hat', face: 'FaceAccessory', neck: 'NeckAccessory', shoulders: 'ShoulderAccessory', front: 'FrontAccessory', back: 'BackAccessory', waist: 'WaistAccessory', hair: 'HairAccessory' };
  const MAX_RIGID = 10;
  const DIALOG = '.advanced-accessories-dialog';

  async function openSection(tabId, subName) {
    const tab = document.getElementById(tabId);
    if (!tab) return false;
    tab.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, view: window }));
    let sub = null;
    for (let i = 0; i < 10 && !sub; i++) {
      await wait(60);
      sub = [...document.querySelectorAll('.tab-horizontal-submenu li')].find(l => l.textContent.trim() === subName);
    }
    if (sub) press(sub);
    tab.dispatchEvent(new MouseEvent('mouseout', { bubbles: true, view: window }));
    if (!sub) return false;
    return true;
  }

  function rigidWorn() {
    return (wear?.assets || []).filter(a => RIGID.test(a.type));
  }

  async function loadRules() {
    if (wear.limits) return;
    try {
      const res = await fetch('https://avatar.roblox.com/v1/avatar-rules', { credentials: 'include' });
      const data = res.ok ? await res.json() : null;
      const limits = {};
      for (const t of (data && data.wearableAssetTypes) || []) limits[String(t.name || '').replace(/\s+/g, '')] = t.maxNumber;
      if (wear) wear.limits = limits;
    } catch {}
  }

  function setValue(input, value) {
    if (input.value === value) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function currentSection() {
    const crumbs = [...document.querySelectorAll('#avatar-web-app .breadcrumb-container:not(.routility-av-lim-crumb) li')].map(l => l.textContent.trim()).filter(Boolean);
    if (!crumbs.length) return null;
    const tab = [...document.querySelectorAll('#avatar-web-app .rbx-tab .rbx-tab-heading')].find(b => b.textContent.trim().toLowerCase() === crumbs[0].toLowerCase());
    if (!tab || !tab.id || crumbs.length < 2) return null;
    return { tabId: tab.id, sub: crumbs[crumbs.length - 1], key: crumbs.join('>') };
  }

  function freezePanel() {
    const panel = document.querySelector('#avatar-web-app .right-panel');
    if (!panel || !panel.parentElement) return () => {};
    const r = panel.getBoundingClientRect();
    const host = panel.offsetParent || document.body;
    const hr = host.getBoundingClientRect();
    const shot = panel.cloneNode(true);
    shot.classList.add('routility-av-snapshot');
    shot.removeAttribute('id');
    shot.setAttribute('aria-hidden', 'true');
    Object.assign(shot.style, { position: 'absolute', left: (r.left - hr.left + host.scrollLeft) + 'px', top: (r.top - hr.top + host.scrollTop) + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0', zIndex: '5', pointerEvents: 'none', overflow: 'hidden' });
    if (getComputedStyle(host).position === 'static') host.classList.add('routility-av-snapshot-host');
    panel.after(shot);
    panel.classList.add('routility-av-frozen');
    return () => {
      shot.remove();
      panel.classList.remove('routility-av-frozen');
      host.classList.remove('routility-av-snapshot-host');
    };
  }

  const SECTION_KEY = 'routilityAvSection';
  let remember = null;

  function setupRemember() {
    if (remember || new URLSearchParams(location.search).has('sandbox')) return;
    const r = { restored: false, last: '', restoring: false };
    remember = r;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(SECTION_KEY) || 'null'); } catch {}
    const root = document.documentElement;
    const done = () => {
      r.restoring = false;
      root.classList.remove('routility-av-restoring');
    };
    const tick = async () => {
      if (remember !== r || r.restoring) return;
      const now = currentSection();
      if (!now) return;
      if (!r.restored) {
        r.restored = true;
        if (saved && saved.tabId && saved.sub && saved.key !== now.key && document.getElementById(saved.tabId)) {
          r.restoring = true;
          root.classList.add('routility-av-restoring');
          const ok = await openSection(saved.tabId, saved.sub);
          for (let i = 0; ok && i < 30; i++) {
            await wait(50);
            if (currentSection()?.key === saved.key) break;
          }
          r.last = currentSection()?.key || '';
          setTimeout(done, 150);
          return;
        }
      }
      if (now.key === r.last) return;
      r.last = now.key;
      try { localStorage.setItem(SECTION_KEY, JSON.stringify({ tabId: now.tabId, sub: now.sub, key: now.key })); } catch {}
    };
    r.observer = new MutationObserver(onFrame(tick));
    r.observer.observe(document.querySelector('#avatar-web-app') || document.body, { childList: true, subtree: true, characterData: true });
    setTimeout(() => { if (remember === r && r.restoring) done(); }, 3000);
    tick();
  }

  function teardownRemember() {
    if (!remember) return;
    remember.observer.disconnect();
    remember = null;
    document.documentElement.classList.remove('routility-av-restoring');
  }

  async function shutDialog(dialog, noKey) {
    const isOpen = () => dialog.isConnected && dialog.dataset.state === 'open';
    const ways = [
      () => [...dialog.querySelectorAll('button')].find(b => b.textContent.trim() === 'Cancel'),
      () => dialog.querySelector('.foundation-web-dialog-close-container button'),
    ];
    for (const way of ways) {
      const button = isOpen() && way();
      if (!button) continue;
      button.click();
      for (let i = 0; i < 10 && isOpen(); i++) await wait(50);
    }
    if (noKey || !isOpen()) return;
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
    for (let i = 0; i < 10 && isOpen(); i++) await wait(50);
  }

  async function shutOpened(before, saving) {
    for (const d of document.querySelectorAll(DIALOG + '[data-state=open]')) if (!before.has(d) && d !== saving) await shutDialog(d, !!saving);
  }

  async function advanced(change) {
    const w = wear;
    if (!w || w.advancedBusy) return false;
    w.advancedBusy = true;
    renderWearing();
    const root = document.documentElement;
    root.classList.add('routility-av-adv-auto');
    let ok = false;
    let back = null;
    let thaw = null;
    let before = null;
    let asked = null;
    try {
      const activeLink = () => document.querySelector('#avatar-web-app .tab-pane.active .advanced-link');
      let link = activeLink();
      if (!link) {
        back = currentSection();
        if (back) {
          back.y = window.scrollY;
          thaw = freezePanel();
        }
      }
      if (!link && await openSection('heading.accessories-dropdown', 'Head')) {
        for (let i = 0; i < 30 && !link; i++) {
          await wait(100);
          link = activeLink();
        }
      }
      if (link) {
        before = new Set(document.querySelectorAll(DIALOG + '[data-state=open]'));
        link.click();
        let dialog = null;
        for (let i = 0; i < 30 && !dialog; i++) {
          await wait(60);
          dialog = [...document.querySelectorAll(DIALOG)].find(d => d.dataset.state === 'open' && d.querySelector('input'));
        }
        if (dialog) {
          const inputs = [...dialog.querySelectorAll('input')];
          const next = change(inputs.map(i => i.value.trim()));
          if (next) {
            inputs.forEach((input, i) => setValue(input, next[i] || ''));
            await wait(80);
          }
          const known = new Set(document.querySelectorAll('[role=dialog]'));
          const button = [...dialog.querySelectorAll('button')].find(b => b.textContent.trim() === (next ? 'Save' : 'Cancel'));
          button?.click();
          if (next && button) {
            let confirm = null;
            for (let i = 0; i < 30 && !confirm; i++) {
              await wait(60);
              confirm = [...document.querySelectorAll('[role=dialog][data-state=open]')].find(d => !known.has(d) && d !== dialog);
            }
            asked = confirm;
            const yes = confirm && [...confirm.querySelectorAll('button')].find(b => b.textContent.trim() === 'Save');
            if (yes) {
              yes.click();
              ok = true;
            } else {
              const no = [...dialog.querySelectorAll('button')].find(b => b.textContent.trim() === 'Cancel');
              no?.click();
            }
          }
          const stillOpen = () => dialog.isConnected && dialog.dataset.state === 'open';
          for (let i = 0; i < (ok ? 8 : button && !asked ? 40 : 0) && stillOpen(); i++) await wait(50);
          if (asked && !ok) await shutDialog(asked);
        }
        await shutOpened(before, ok ? asked : null);
      }
      if (back && await openSection(back.tabId, back.sub)) {
        for (let i = 0; i < 30; i++) {
          await wait(100);
          const now = currentSection();
          if (now && now.key === back.key && document.querySelector('#avatar-web-app .tab-pane.active .avatar-item-list li.item-card')) break;
        }
        await wait(120);
        window.scrollTo(window.scrollX, back.y);
      }
    } finally {
      thaw?.();
      if (before) await shutOpened(before, ok ? asked : null).catch(() => {});
      setTimeout(() => root.classList.remove('routility-av-adv-auto'), 400);
      if (wear === w) {
        w.advancedBusy = false;
        renderWearing();
      }
    }
    return ok;
  }

  function removeAllAccessories() {
    const ids = new Set(rigidWorn().map(a => a.id));
    if (!ids.size) return;
    ids.forEach(id => wear.pending.add(id));
    advanced(values => values.map(() => '')).then((ok) => {
      if (ok || !wear) return;
      ids.forEach(id => wear.pending.delete(id));
      wearError(lt('Couldn’t remove your accessories. Try again.'));
    });
  }

  function wearError(text) {
    const w = wear;
    if (!w) return;
    w.error = text;
    renderWearing();
    clearTimeout(w.errorTimer);
    w.errorTimer = setTimeout(() => {
      if (wear !== w) return;
      w.error = '';
      renderWearing();
    }, 6000);
  }

  const TYPE_BY_ID = { 8: 'Hat', 41: 'HairAccessory', 42: 'FaceAccessory', 43: 'NeckAccessory', 44: 'ShoulderAccessory', 45: 'FrontAccessory', 46: 'BackAccessory', 47: 'WaistAccessory' };
  const MIXED = new Set(['recently added', 'recently worn', 'accessories']);
  const typeCache = new Map();
  const typeKnown = new Map();
  let typeBatch = null;

  function learnTypes() {
    const w = wear;
    if (!w || !w.more || typeBatch) return;
    const ids = [...document.querySelectorAll('#avatar-web-app .tab-pane.active .avatar-item-list li.item-card a[href*="/catalog/"]')]
      .map(a => ((a.getAttribute('href') || '').match(/\/catalog\/(\d+)/) || [])[1])
      .filter(id => id && !typeKnown.has(id));
    const todo = [...new Set(ids)].slice(0, 100);
    if (!todo.length) return;
    typeBatch = catalogPost({ items: todo.map(id => ({ itemType: 'Asset', id: Number(id) })) }).then((d) => {
      for (const it of (d && d.data) || []) {
        const id = String(it.id);
        const type = TYPE_BY_ID[it.assetType] || '';
        typeKnown.set(id, type);
        if (!typeCache.has(id)) typeCache.set(id, Promise.resolve(type));
      }
    }).catch(() => {}).then(() => {
      typeBatch = null;
      setTimeout(learnTypes, 300);
    });
  }

  function assetType(id) {
    if (typeCache.has(id)) return typeCache.get(id);
    const job = fetch(`https://economy.roblox.com/v2/assets/${id}/details`, { credentials: 'include' })
      .then(r => (r.ok ? r.json() : null))
      .then(d => (d ? TYPE_BY_ID[d.AssetTypeId] || '' : null))
      .catch(() => null);
    typeCache.set(id, job);
    job.then(t => { if (t === null) typeCache.delete(id); });
    return job;
  }

  function limitOf(type) {
    return (wear?.limits || {})[type] ?? (type === 'Hat' ? 3 : 1);
  }

  let changeKey = 0;

  function change(id, name, typeName, off) {
    if (document.documentElement.dataset.routilityAvHook !== 'next') return Promise.resolve(false);
    const type = Number(Object.keys(TYPE_BY_ID).find(k => TYPE_BY_ID[k] === typeName)) || 0;
    const key = ++changeKey;
    return new Promise((done) => {
      const finish = (ok) => {
        clearTimeout(timer);
        window.removeEventListener('message', hear);
        done(ok);
      };
      const hear = (e) => {
        if (e.source === window && e.data && e.data.type === 'routility-av-changed' && e.data.key === key) finish(!!e.data.ok);
      };
      const timer = setTimeout(() => finish(false), 8000);
      window.addEventListener('message', hear);
      window.postMessage({ type: 'routility-av-change', key, item: { id: Number(id), name, type, typeName, off } }, location.origin);
    });
  }

  function addViaAdvanced(id) {
    return advanced((values) => {
      if (values.includes(id)) return null;
      const slot = values.findIndex(v => !v);
      if (slot < 0) return null;
      const next = values.slice();
      next[slot] = id;
      return next;
    });
  }

  function onCardClick(e) {
    const w = wear;
    const marked = w && e.isTrusted && e.button === 0 && e.target.closest?.('.avatar-item-list li.item-card');
    if (marked && marked.querySelector('.routility-av-worn') && !e.target.closest('.item-card-menu')) {
      const id = cardId(marked);
      if (id) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        unequip(id);
        return;
      }
    }
    if (!w || !w.more || !w.assets || w.advancedBusy || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (document.documentElement.dataset.routilityAvHook) return;
    const thumb = e.target.closest?.('.tab-pane.active .avatar-item-list li.item-card');
    if (!thumb || !e.isTrusted) return;
    const parts = LIM.on ? ['accessories', 'limiteds'] : [...document.querySelectorAll('#avatar-web-app .breadcrumb-container:not(.routility-av-lim-crumb) li')].map(l => l.textContent.trim().toLowerCase()).filter(Boolean);
    const id = ((thumb.querySelector('a[href*="/catalog/"]')?.getAttribute('href') || '').match(/\/catalog\/(\d+)/) || [])[1];
    if (!id || w.assets.some(a => a.id === id)) return;
    const rigid = rigidWorn();
    if (rigid.length >= MAX_RIGID) return;
    const full = (type) => rigid.filter(a => a.type === type).length >= limitOf(type);
    const known = (parts[0] === 'accessories' || parts[0] === 'body') ? SUB_TYPE[parts[parts.length - 1]] : null;
    if (known) {
      if (!full(known)) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      addViaAdvanced(id);
      return;
    }
    if (parts[0] !== 'recent' || !MIXED.has(parts[parts.length - 1])) return;
    if (!Object.values(TYPE_BY_ID).some(full)) return;
    if (typeKnown.has(id)) {
      const type = typeKnown.get(id);
      if (!(type && RIGID.test(type) && full(type))) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      addViaAdvanced(id);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    const target = thumb.querySelector('.item-card-thumb-container') || thumb;
    thumb.classList.add('routility-av-checking');
    assetType(id).then((type) => {
      thumb.classList.remove('routility-av-checking');
      if (wear !== w || !thumb.isConnected) return;
      if (type && RIGID.test(type) && full(type) && rigidWorn().length < MAX_RIGID) addViaAdvanced(id);
      else target.click();
    });
  }

  const SECTION_FOR = {
    TShirt: ['heading.clothing-dropdown', 'Classic T-Shirts'],
    Shirt: ['heading.clothing-dropdown', 'Classic Shirts'],
    Pants: ['heading.clothing-dropdown', 'Classic Pants'],
    TShirtAccessory: ['heading.clothing-dropdown', 'T-Shirts'],
    ShirtAccessory: ['heading.clothing-dropdown', 'Shirts'],
    SweaterAccessory: ['heading.clothing-dropdown', 'Sweaters'],
    JacketAccessory: ['heading.clothing-dropdown', 'Jackets'],
    PantsAccessory: ['heading.clothing-dropdown', 'Pants'],
    ShortsAccessory: ['heading.clothing-dropdown', 'Shorts'],
    DressSkirtAccessory: ['heading.clothing-dropdown', 'Dresses & Skirts'],
    LeftShoeAccessory: ['heading.clothing-dropdown', 'Left Shoes'],
    RightShoeAccessory: ['heading.clothing-dropdown', 'Right Shoes'],
    Gear: ['heading.accessories-dropdown', 'Gear'],
    Hat: ['heading.accessories-dropdown', 'Head'],
    FaceAccessory: ['heading.accessories-dropdown', 'Face'],
    NeckAccessory: ['heading.accessories-dropdown', 'Neck'],
    ShoulderAccessory: ['heading.accessories-dropdown', 'Shoulders'],
    FrontAccessory: ['heading.accessories-dropdown', 'Front'],
    BackAccessory: ['heading.accessories-dropdown', 'Back'],
    WaistAccessory: ['heading.accessories-dropdown', 'Waist'],
    HairAccessory: ['heading.body-dropdown', 'Hair'],
    Head: ['heading.body-dropdown', 'Heads'],
    DynamicHead: ['heading.body-dropdown', 'Heads'],
    Torso: ['heading.body-dropdown', 'Torso'],
    LeftArm: ['heading.body-dropdown', 'Left Arms'],
    RightArm: ['heading.body-dropdown', 'Right Arms'],
    LeftLeg: ['heading.body-dropdown', 'Left Legs'],
    RightLeg: ['heading.body-dropdown', 'Right Legs'],
  };

  const SWAP_SECTION = {
    Head: SECTION_FOR.Head,
    DynamicHead: SECTION_FOR.DynamicHead,
    Face: ['heading.body-dropdown', 'Heads'],
  };

  function searchBox() {
    return [...document.querySelectorAll('#avatar-web-app .right-panel input[type="search"]')].find(i => !i.closest('.routility-av-snapshot')) || null;
  }

  function equippedCard() {
    const list = document.querySelector('#avatar-web-app .tab-pane.active .avatar-item-list');
    const hit = list && [...list.querySelectorAll('li.item-card')].find(li => !li.closest('.routility-av-snapshot') && li.querySelector(NATIVE_WORN));
    return hit || null;
  }

  async function findCard(id, name, worn) {
    let card = null;
    let search = null;
    let shown = 0;
    let count = -1;
    let still = 0;
    for (let i = 0; i < 250 && !card; i++) {
      await wait(100);
      card = cardFor(id) || (worn && currentSection()?.sub === worn ? equippedCard() : null);
      if (card) break;
      const list = document.querySelector('#avatar-web-app .tab-pane.active .avatar-item-list');
      const cards = list ? list.querySelectorAll('li.item-card').length : 0;
      if (!cards || ++shown < 3) continue;
      if (!search && name) {
        search = searchBox();
        if (search) setValue(search, worn ? name.split(/\s+/)[0] : name);
      }
      if (cards !== count) {
        count = cards;
        still = 0;
        list.scrollIntoView({ block: 'end' });
      } else if (++still > 50) break;
      else if (still % 10 === 0) list.scrollIntoView({ block: 'end' });
    }
    for (let i = 0; card && i < 25 && !card.querySelector(NATIVE_WORN); i++) {
      await wait(80);
      card = cardFor(id) || card;
    }
    return { card, search };
  }

  async function viaSection(w, id, name, tabId, sub, own, prep) {
    const back = currentSection();
    if (back) back.y = window.scrollY;
    const thaw = back ? freezePanel() : null;
    const restore = prep ? prep() : null;
    let found = { card: null, search: null };
    try {
      if (await openSection(tabId, sub)) found = await findCard(id, name, own && BODY_PART.test(wear?.assets?.find(a => a.id === id)?.type || '') ? sub : '');
      const target = found.card?.querySelector('.item-card-thumb-container');
      if (target && wear === w) {
        target.click();
        await wait(150);
      }
      if (found.search) {
        setValue(found.search, '');
        await wait(100);
      }
      if (back && back.key !== currentSection()?.key && await openSection(back.tabId, back.sub)) {
        for (let i = 0; i < 30; i++) {
          await wait(100);
          const now = currentSection();
          if (now && now.key === back.key && document.querySelector('#avatar-web-app .tab-pane.active .avatar-item-list li.item-card')) break;
        }
        await wait(120);
      }
      if (back) window.scrollTo(window.scrollX, back.y);
    } finally {
      restore?.();
      thaw?.();
    }
    return !!found.card;
  }

  async function takeOff(w, id) {
    if (wear !== w) return false;
    const item = (w.assets || []).find(a => a.id === id);
    const card = cardFor(id);
    const here = card && (item?.fake || card.querySelector(NATIVE_WORN)) ? card.querySelector('.item-card-thumb-container') : null;
    if (here) {
      here.click();
      return true;
    }
    const type = item?.type || '';
    const rigid = RIGID.test(type);
    const viaAdvanced = () => advanced(values => (values.includes(id) ? values.map(v => (v === id ? '' : v)) : null));
    if (rigid && await change(id, item.name, type, true)) return true;
    if (rigid && await viaAdvanced()) return true;
    if (wear !== w) return false;
    const section = SECTION_FOR[type];
    if (section && await viaSection(w, id, item?.name, section[0], section[1], true)) return true;
    return wear === w && viaSection(w, id, '', 'heading.recent-dropdown', 'Recently Worn', false);
  }

  function unequip(id) {
    const w = wear;
    if (!w || w.pending.has(id)) return;
    w.pending.add(id);
    renderWearing();
    w.queue = (w.queue || Promise.resolve()).then(() => takeOff(w, id)).catch(() => false).then((done) => {
      if (!done && wear === w && w.pending.has(id)) {
        const item = (w.assets || []).find(a => a.id === id);
        w.pending.delete(id);
        wearError(lt('Couldn’t remove {name}. Try again, or click it in the list.', { name: (item && item.name) || lt('that item') }));
        return;
      }
      setTimeout(() => {
        if (wear !== w || !w.pending.delete(id)) return;
        renderWearing();
      }, 8000);
    });
  }

  const SANDBOX_TYPES = { 2: 'TShirt', 8: 'Hat', 11: 'Shirt', 12: 'Pants', 17: 'Head', 18: 'Face', 19: 'Gear', 27: 'Torso', 28: 'RightArm', 29: 'LeftArm', 30: 'LeftLeg', 31: 'RightLeg', 41: 'HairAccessory', 42: 'FaceAccessory', 43: 'NeckAccessory', 44: 'ShoulderAccessory', 45: 'FrontAccessory', 46: 'BackAccessory', 47: 'WaistAccessory', 48: 'ClimbAnimation', 50: 'FallAnimation', 51: 'IdleAnimation', 52: 'JumpAnimation', 53: 'RunAnimation', 54: 'SwimAnimation', 55: 'WalkAnimation', 61: 'EmoteAnimation', 64: 'TShirtAccessory', 65: 'ShirtAccessory', 66: 'PantsAccessory', 67: 'JacketAccessory', 68: 'SweaterAccessory', 69: 'ShortsAccessory', 70: 'LeftShoeAccessory', 71: 'RightShoeAccessory', 72: 'DressSkirtAccessory', 76: 'EyebrowAccessory', 77: 'EyelashAccessory', 78: 'MoodAnimation', 79: 'DynamicHead' };

  function sandboxAvatar() {
    if (!document.documentElement.classList.contains('routility-sandbox')) return null;
    try {
      const s = JSON.parse(sessionStorage.getItem('routilitySandbox') || 'null');
      return s && s.on && Array.isArray(s.assets) ? { assets: s.assets.map(a => ({ id: a.id, name: a.name || '', assetType: { id: a.type || 0, name: SANDBOX_TYPES[a.type] || '' } })) } : null;
    } catch {
      return null;
    }
  }

  async function loadWearing() {
    const w = wear;
    if (!w) return;
    const token = ++w.token;
    let data = sandboxAvatar();
    const sandbox = !!data;
    if (!data) {
      try {
        const res = await fetch('https://avatar.roblox.com/v1/avatar', { credentials: 'include' });
        data = res.ok ? await res.json() : null;
      } catch {}
    }
    if (wear !== w || token !== w.token) return;
    if (!data) {
      if (!w.assets) w.failed = true;
      renderWearing();
      return;
    }
    w.failed = false;
    w.assets = (data.assets || []).filter(a => !HIDDEN_TYPES.test(a.assetType?.name || '')).map(a => ({ id: String(a.id), name: a.name, type: a.assetType?.name || '', removable: !FIXED.test(a.assetType?.name || '') }));
    const FAKE_TYPES = { 8: 'Hat', 41: 'HairAccessory', 42: 'FaceAccessory', 43: 'NeckAccessory', 44: 'ShoulderAccessory', 45: 'FrontAccessory', 46: 'BackAccessory', 47: 'WaistAccessory', 57: 'EarAccessory', 58: 'EyeAccessory' };
    for (const f of window.RoUtilityFun && !sandbox ? window.RoUtilityFun.worn() : []) {
      if (!w.assets.some(a => a.id === String(f.id))) w.assets.push({ id: String(f.id), name: f.name, type: (window.RoUtilityFun.typeName && window.RoUtilityFun.typeName(f.type)) || FAKE_TYPES[f.type] || 'Hat', removable: !FIXED.test((window.RoUtilityFun.typeName && window.RoUtilityFun.typeName(f.type)) || ''), fake: true });
    }
    const ids = new Set(w.assets.map(a => a.id));
    for (const id of [...w.pending]) if (!ids.has(id)) w.pending.delete(id);
    loadWearThumbs(w, token);
    const priced = loadWearPrices(w, token);
    await Promise.race([priced, wait(400)]);
    if (wear !== w || token !== w.token) return;
    renderWearing();
    await priced;
    if (wear === w && token === w.token) renderWearing();
  }

  async function loadWearThumbs(w, token) {
    for (let round = 0; round < 3; round++) {
      const missing = w.assets.map(a => a.id).filter(id => !w.thumbs.get(id));
      if (!missing.length) return;
      if (round) await wait(1500);
      if (wear !== w || token !== w.token) return;
      const found = (await request({ type: 'getAssetThumbs', ids: missing }).catch(() => null)) || {};
      if (wear !== w) return;
      for (const id of missing) if (found[id]) w.thumbs.set(id, found[id]);
      if (token !== w.token) return;
      if (round === 2) for (const id of missing) if (!w.thumbs.get(id)) w.thumbs.set(id, '');
      renderWearing();
    }
  }

  async function loadWearPrices(w, token) {
    if (!w.values) return;
    const ids = w.assets.map(a => a.id);
    for (let round = 0; round < 3; round++) {
      const found = await prices(ids.map(id => 'id:' + id)).catch(() => []);
      if (wear !== w || token !== w.token) return;
      const old = w.prices;
      w.prices = new Map(ids.map((id, i) => [id, found[i] === undefined ? old?.get(id) || null : found[i]]));
      if (ids.every((id, i) => found[i] !== undefined)) return;
    }
  }

  function wearHost() {
    if (!wear.panel) return null;
    const left = document.querySelector('#avatar-web-app .left-wrapper');
    if (!left) return null;
    let panel = left.querySelector('.routility-av-wearing');
    if (!panel) {
      panel = el('div', 'routility-injected routility-av-wearing');
      left.appendChild(panel);
      wear.rendered = '';
    }
    return panel;
  }

  const sbOwned = new Map();
  const sbCosts = new Map();
  const sbMeta = new Map();
  let sbBg = null;
  let sbAsked = '';
  let sbChecking = false;
  let plusJob = null;

  function plusOff() {
    if (!plusJob) {
      plusJob = fetch(`https://apis.roblox.com/subscriptions/v2/user/subscriptions?ProductType=Blackbird&ExpirationTimestampMsStart=${Date.now()}&ResultsPerPage=1`, { credentials: 'include' })
        .then(r => (r.ok ? r.json() : null))
        .then((d) => {
          const sub = d && Array.isArray(d.subscriptions) && d.subscriptions[0];
          const cfg = sub && sub.productInfo?.productTypeDetails?.robloxSubscriptionProductDetails?.featureConfig;
          const feat = sub && sub.productTypeMembershipDetails?.robloxSubscriptionMembershipDetails?.features;
          const tier = cfg && feat && (cfg.virtualTransactionDiscounts || []).find(t => t.tierId === feat.virtualTransactionDiscountTierId);
          const pct = Number(tier && tier.discountPercent) || 0;
          return pct > 0 && pct < 100 ? pct : 0;
        })
        .catch(() => 0)
        .then((pct) => {
          if (pct && wear) {
            wear.rendered = '';
            renderWearing();
          }
          return pct;
        });
      plusJob.value = 0;
      plusJob.then((pct) => { plusJob.value = pct; });
    }
    return plusJob.value;
  }

  function buyButton(need) {
    const total = need.reduce((sum, x) => sum + x.pay, 0);
    const short = (n) => {
      if (n < 1e6) return formatNumber(n);
      for (const [d, u] of [[1e9, 'B'], [1e6, 'M']]) if (n >= d) return (Math.floor(n / d * 10) / 10).toString().replace(/\.0$/, '') + u;
      return formatNumber(n);
    };
    const one = need.length === 1 ? need[0] : null;
    const wrap = el('div', 'routility-av-buy');
    const btn = el(one ? 'a' : 'button', 'foundation-web-button relative clip group/interactable focus-visible:outline-focus cursor-pointer flex items-center justify-between stroke-none select-none radius-medium text-label-medium height-1000 padding-x-medium bg-action-emphasis content-action-emphasis width-full routility-av-buy-btn');
    const label = one
      ? (total > 0 ? lt('Buy {name}', { name: one.name || lt('Item {id}', { id: one.id }) }) : lt('Get {name}', { name: one.name || lt('Item {id}', { id: one.id }) }))
      : (total > 0 ? ltn(need.length, 'Buy {n} item', 'Buy {n} items', { n: formatNumber(need.length) }) : ltn(need.length, 'Get {n} item', 'Get {n} items', { n: formatNumber(need.length) }));
    const price = el('span', 'flex items-center gap-xsmall routility-av-buy-total');
    if (total > 0) price.appendChild(el('span', 'grow-0 shrink-0 basis-auto icon icon-regular-robux size-[var(--icon-size-small)]'));
    price.appendChild(el('span', null, total > 0 ? short(total) : lt('Free')));
    if (one) {
      btn.href = one.href || `https://www.roblox.com/catalog/${one.id}`;
      btn.target = '_blank';
      btn.rel = 'noopener';
    } else {
      btn.type = 'button';
      btn.setAttribute('aria-haspopup', 'menu');
      price.appendChild(el('span', 'grow-0 shrink-0 basis-auto icon icon-regular-chevron-small-down size-[var(--icon-size-small)]'));
      btn.addEventListener('click', () => buyMenu(btn, need));
    }
    btn.append(el('span', 'routility-av-buy-label', label), price);
    wrap.appendChild(btn);
    return wrap;
  }

  function buyMenu(anchor, list) {
    const open = anchor.parentElement.querySelector('.routility-av-buy-menu');
    if (open) return open.remove();
    const menu = el('div', 'foundation-web-menu bg-surface-100 stroke-standard stroke-default shadow-transient-high radius-large padding-small routility-av-buy-menu');
    menu.setAttribute('role', 'menu');
    for (const x of list) {
      const a = el('a', 'relative clip group/interactable focus-visible:outline-focus foundation-web-menu-item flex items-center gap-x-medium content-default cursor-pointer radius-medium padding-x-medium padding-y-small text-body-medium routility-av-buy-item');
      a.href = x.href || `https://www.roblox.com/catalog/${x.id}`;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute('role', 'menuitem');
      const price = el('span', 'flex items-center gap-xsmall content-muted routility-av-buy-price');
      if (x.pay > 0) price.appendChild(el('span', 'grow-0 shrink-0 basis-auto icon icon-regular-robux size-[var(--icon-size-small)]'));
      price.appendChild(el('span', null, x.pay > 0 ? formatNumber(x.pay) : lt('Free')));
      a.append(el('span', 'routility-av-buy-name', x.name || lt('Item {id}', { id: x.id })), price);
      menu.appendChild(a);
    }
    anchor.after(menu);
    let box = anchor.parentElement;
    while (box && box !== document.body && !/(auto|scroll|hidden)/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    const limit = Math.min(window.innerHeight, box && box !== document.body ? box.getBoundingClientRect().bottom : window.innerHeight);
    if (menu.getBoundingClientRect().bottom > limit - 8 && anchor.getBoundingClientRect().top - menu.offsetHeight - 6 > 8) menu.classList.add('routility-av-buy-menu-up');
    const away = (e) => {
      if (menu.contains(e.target) || anchor.contains(e.target)) return;
      menu.remove();
      document.removeEventListener('mousedown', away, true);
    };
    document.addEventListener('mousedown', away, true);
  }

  let selfId = '';

  async function myId() {
    const tag = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    if (tag) return tag;
    if (!selfId) {
      const d = await fetch('https://users.roblox.com/v1/users/authenticated', { credentials: 'include' }).then(r => (r.ok ? r.json() : null)).catch(() => null);
      selfId = d && d.id ? String(d.id) : '';
    }
    return selfId;
  }

  async function checkOwned(ids) {
    const me = await myId();
    const todo = [...new Set(ids)].filter(id => !sbOwned.has(id));
    if (!me || !todo.length || sbChecking) return;
    sbChecking = true;
    try {
      for (let i = 0; i < todo.length; i += 4) {
        await Promise.all(todo.slice(i, i + 4).map(async (id) => {
          try {
            const r = await fetch(`https://inventory.roblox.com/v1/users/${me}/items/Asset/${id}/is-owned`, { credentials: 'include' });
            if (r.ok) sbOwned.set(id, (await r.json()) === true);
          } catch {}
        }));
      }
    } finally {
      sbChecking = false;
    }
    if (wear) {
      wear.rendered = '';
      renderWearing();
    }
  }

  function ownedRow(assets) {
    const bg = sbBg && sbBg.id ? String(sbBg.id) : '';
    const ids = assets.map(a => a.id).concat(bg && !assets.some(a => a.id === bg) ? [bg] : []);
    const key = ids.slice().sort().join(',');
    if (ids.some(id => !sbCosts.has(id)) && sbAsked !== key) {
      sbAsked = key;
      window.postMessage({ type: 'routility-sandbox', action: 'state' }, location.origin);
    }
    if (ids.some(id => !sbOwned.has(id))) {
      checkOwned(ids);
      return null;
    }
    let owned = 0;
    let off = 0;
    const need = [];
    const pct = plusOff();
    for (const id of ids) {
      if (sbOwned.get(id)) {
        owned++;
        continue;
      }
      const c = sbCosts.get(id);
      if (c == null) continue;
      if (c < 0) {
        off++;
        continue;
      }
      const m = sbMeta.get(id) || {};
      const pay = !m.limited && pct ? Math.round(c * (100 - pct) / 100) : c;
      need.push({ id, name: m.name, full: c, pay });
    }
    const box = el('div', 'routility-av-worth-own-box');
    const row = el('div', 'routility-av-worth-own font-caption-body');
    row.appendChild(el('span', 'content-default', lt('You own {n} of {total}', { n: formatNumber(owned), total: formatNumber(ids.length) })));
    if (off) row.appendChild(el('span', 'content-muted', ltn(off, '{n} off sale', '{n} off sale', { n: formatNumber(off) })));
    box.appendChild(row);
    if (!need.length) return box;
    const total = need.reduce((sum, x) => sum + x.pay, 0);
    const brief = (n) => {
      for (const [d, u] of [[1e9, 'B'], [1e6, 'M']]) if (n >= d) return (Math.floor(n / d * 10) / 10).toString().replace(/\.0$/, '') + u;
      return formatNumber(n);
    };
    const before = need.reduce((sum, x) => sum + x.full, 0);
    const wrap = buyButton(need);
    box.appendChild(wrap);
    if (before > total) {
      const note = el('div', 'flex items-center gap-xsmall content-muted font-caption-body routility-av-buy-plus');
      note.append(el('span', 'grow-0 shrink-0 basis-auto icon icon-regular-robux size-[var(--icon-size-small)]'), el('s', null, brief(before)), el('span', null, lt('{pct}% off with Roblox Plus', { pct })));
      box.appendChild(note);
    }
    return box;
  }

  function worthCard(rap, usd) {
    const w = wear;
    const short = (n) => {
      for (const [d, u] of [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']]) if (n >= d) return (Math.floor(n / d * 10) / 10).toString().replace(/\.0$/, '') + u;
      return String(Math.round(n));
    };
    const showValue = window.RoUtilityUI.shows('Avatar').value;
    const worth = showValue ? w.assets.reduce((sum, a) => { const p = w.prices?.get(a.id); return sum + (window.RoUtilityUI.itemValue(p) || p?.rap || 0); }, 0) : rap;
    const card = el('div', 'routility-av-worth');
    card.appendChild(el('span', 'text-secondary font-caption-body', lt('Outfit Worth')));
    const big = el('div', 'routility-av-worth-big');
    big.dataset.rtTip = showValue ? lt('RoUtility Value of the limiteds you’re wearing, counting RAP for items we haven’t valued yet') : lt('Recent average price of the limiteds you’re wearing');
    let icon;
    if (showValue) {
      icon = el('img', 'routility-logo');
      icon.src = chrome.runtime.getURL('assets/icons/logo.png');
      icon.alt = '';
    } else {
      icon = el('span', 'icon icon-regular-robux size-400');
    }
    big.append(icon, el('span', null, formatNumber(Math.round(worth))));
    card.appendChild(big);
    const row = el('div', 'routility-av-worth-row font-caption-body');
    const part = (ic, text, tip) => {
      const p = el('span', 'routility-av-worth-part');
      p.dataset.rtTip = tip;
      p.append(ic, el('span', null, text));
      return p;
    };
    if (showValue) row.appendChild(part(el('span', 'icon icon-regular-robux size-400'), short(rap) + ' ' + lt('RAP'), lt('Recent average price of the limiteds you’re wearing')));
    row.appendChild(part(window.RoUtilityUI.usdIcon('routility-logo'), formatUSD(usd), lt('RoUtility USD price of the limiteds you’re wearing')));
    card.appendChild(row);
    if (document.documentElement.classList.contains('routility-sandbox')) {
      const own = ownedRow(w.assets);
      if (own) card.appendChild(own);
    }
    return card;
  }

  const SWAP = [2, 8, 11, 12, 41, 42, 43, 44, 45, 46, 47, 57, 58, 64, 65, 66, 67, 68, 69, 70, 71, 72];
  const EXTRAS = [[41, 0.7], [8, 0.85], [42, 0.45], [43, 0.35], [44, 0.3], [45, 0.25], [46, 0.5], [47, 0.3]];
  const LOOK_KEY = 'routilityShuffleLook';
  const LOOK_DAYS = 7;
  let closet = null;

  async function ownedOf(type) {
    const out = [];
    let token = '';
    for (let page = 0; page < 5; page++) {
      const res = await fetch(`https://avatar.roblox.com/v1/avatar-inventory?sortOption=recentAdded&pageLimit=100&itemCategories%5B0%5D.ItemSubType=${type}&itemCategories%5B0%5D.ItemType=Asset${token ? '&pageToken=' + encodeURIComponent(token) : ''}`, { credentials: 'include' });
      if (!res.ok) {
        if (out.length) break;
        throw new Error('inventory');
      }
      const d = await res.json();
      for (const it of d.avatarInventoryItems || []) {
        if (it.availabilityStatus && it.availabilityStatus !== 'Available') continue;
        out.push({ id: Number(it.itemId), name: it.itemName || '', assetType: { id: type, name: SANDBOX_TYPES[type] } });
      }
      token = d.nextPageToken;
      if (!token) break;
    }
    return out;
  }

  async function loadCloset() {
    if (closet && Date.now() - closet.at < 120000) return closet.items;
    const types = [11, 12, 8, 41, 42, 43, 44, 45, 46, 47, 67, 68];
    const items = {};
    await Promise.all([0, 1, 2, 3].map(async () => {
      while (types.length) {
        const type = types.shift();
        items[type] = await ownedOf(type);
      }
    }));
    closet = { at: Date.now(), items };
    return items;
  }

  function pickOutfit(items, r15, wornIds) {
    const out = [];
    const take = (type) => {
      const all = (items[type] || []).filter(x => !out.some(o => o.id === x.id));
      const fresh = all.filter(x => !wornIds.has(String(x.id)));
      const from = fresh.length ? fresh : all;
      if (from.length) out.push(from[Math.floor(Math.random() * from.length)]);
    };
    take(11);
    take(12);
    for (const [type, odds] of EXTRAS) if (Math.random() < odds) take(type);
    if (!out.some(x => x.assetType.id !== 11 && x.assetType.id !== 12)) for (const [type] of EXTRAS) if (out.length < 4) take(type);
    if (out.some(x => x.assetType.id === 8) && limitOf('Hat') > 1 && Math.random() < 0.25) take(8);
    if (r15 && Math.random() < 0.3) take((items[67] || []).length && Math.random() < 0.6 ? 67 : 68);
    return out;
  }

  function dress(items, swap) {
    const key = ++changeKey;
    return new Promise((done) => {
      const finish = (before) => {
        clearTimeout(timer);
        window.removeEventListener('message', hear);
        done(before);
      };
      const hear = (e) => {
        if (e.source === window && e.data && e.data.type === 'routility-av-dressed' && e.data.key === key) finish(e.data.before || null);
      };
      const timer = setTimeout(() => finish(null), 12000);
      window.addEventListener('message', hear);
      window.postMessage({ type: 'routility-av-dress', key, items, swap }, location.origin);
    });
  }

  const wornNow = () => fetch('https://avatar.roblox.com/v1/avatar', { credentials: 'include', cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null);
  const lookIds = list => list.map(a => String(a.id)).sort().join();

  async function loadLook() {
    const w = wear;
    const me = await myId();
    const saved = (await chrome.storage.local.get(LOOK_KEY))[LOOK_KEY];
    if (wear !== w || !w) return;
    w.look = saved && saved.user === me && Date.now() - saved.at < LOOK_DAYS * 864e5 && Array.isArray(saved.items) ? saved : null;
    renderWearing();
  }

  async function wearsAll(items) {
    for (let round = 0; round < 3; round++) {
      if (round) await wait(700);
      const now = await wornNow();
      const have = new Set(((now && now.assets) || []).map(a => String(a.id)));
      if (now && items.every(x => have.has(String(x.id)))) return now;
    }
    return null;
  }

  function dressing(mode, job) {
    const w = wear;
    if (!w || w.dressing) return;
    w.dressing = mode;
    w.error = '';
    renderWearing();
    w.queue = (w.queue || Promise.resolve()).catch(() => false).then(() => job(w)).catch(() => lt('Couldn’t change your outfit. Try again.')).then((failed) => {
      if (wear !== w) return;
      w.dressing = '';
      if (failed) wearError(failed);
      loadWearing().then(renderWearing);
      renderWearing();
    });
  }

  function shuffleOutfit() {
    dressing('shuffle', async (w) => {
      const [items, now] = await Promise.all([loadCloset(), wornNow()]);
      if (!now) throw new Error('avatar');
      const picks = pickOutfit(items, now.playerAvatarType === 'R15', new Set(now.assets.map(a => String(a.id))));
      if (picks.length < 2) return lt('You don’t own enough clothes and accessories to shuffle yet.');
      const before = await dress(picks, SWAP);
      if (!before) throw new Error('save');
      const after = await wearsAll(picks);
      if (!after) throw new Error('save');
      const keep = w.look && w.look.last === lookIds(now.assets);
      w.look = { user: await myId(), at: Date.now(), items: keep ? w.look.items : before, last: lookIds(after.assets) };
      await chrome.storage.local.set({ [LOOK_KEY]: w.look });
      return '';
    });
  }

  function restoreOutfit() {
    dressing('restore', async (w) => {
      const items = w.look.items;
      if (!await dress(items, null) || !await wearsAll(items)) throw new Error('save');
      w.look = null;
      await chrome.storage.local.remove(LOOK_KEY);
      return '';
    });
  }

  function shuffleRow() {
    const w = wear;
    const row = el('div', 'routility-av-shuffle');
    const add = (mode, text, busy, tip, run) => {
      const b = el('button', 'btn-control btn-control-md routility-av-shuffle-btn', w.dressing === mode ? busy : text);
      b.type = 'button';
      b.disabled = !!w.dressing;
      b.dataset.rtTip = tip;
      b.addEventListener('click', run);
      row.appendChild(b);
    };
    add('shuffle', lt('Shuffle Outfit'), lt('Shuffling…'), lt('Puts a random outfit from your inventory on your avatar'), shuffleOutfit);
    if (w.look) add('restore', lt('Restore'), lt('Restoring…'), lt('Puts back what you wore before you shuffled'), restoreOutfit);
    return row;
  }

  const canShuffle = () => wear.shuffle && document.documentElement.dataset.routilityAvHook === 'next' && !document.documentElement.classList.contains('routility-sandbox');

  function renderWearing() {
    const w = wear;
    if (!w) return;
    const panel = wearHost();
    if (!panel) return;
    const assets = w.assets;
    const key = JSON.stringify([assets && assets.map(a => a.id + (w.thumbs.get(a.id) ? 't' : w.thumbs.has(a.id) ? 'b' : '') + (w.prices?.get(a.id) ? 'p' : '')), [...w.pending], w.failed, !!w.advancedBusy, w.error || '', canShuffle(), w.dressing || '', !!w.look]);
    if (w.rendered === key) return;
    w.rendered = key;
    panel.textContent = '';
    const head = el('div', 'routility-av-wearing-head');
    head.appendChild(el('div', 'text-label content-default', lt('Wearing')));
    const rigid = assets ? rigidWorn() : [];
    if (rigid.length) {
      const all = el('button', 'foundation-web-link bg-none stroke-none padding-none appearance-none inline-flex items-center content-emphasis no-underline hover:underline hover:cursor-pointer font-caption-body routility-av-remove-all', lt('Remove all accessories'));
      all.type = 'button';
      all.disabled = !!w.advancedBusy;
      all.addEventListener('click', removeAllAccessories);
      head.appendChild(all);
    }
    panel.appendChild(head);
    if (assets) {
      panel.appendChild(el('div', 'text-secondary font-caption-body routility-av-wearing-sub', ltn(assets.length, '{n} item, {worn}/{max} accessories', '{n} items, {worn}/{max} accessories', { n: formatNumber(assets.length), worn: rigid.length, max: MAX_RIGID })));
      if (canShuffle()) panel.appendChild(shuffleRow());
      if (w.error) panel.appendChild(el('div', 'text-secondary font-caption-body routility-av-wearing-error', w.error));
      const usd = assets.reduce((sum, a) => sum + (w.prices?.get(a.id)?.usd || 0), 0);
      const rap = assets.reduce((sum, a) => sum + (w.prices?.get(a.id)?.rap || 0), 0);
      if (w.values && (usd > 0 || rap > 0)) {
        panel.appendChild(worthCard(rap, usd));
      }
    }
    const grid = el('ul', 'routility-av-wearing-grid');
    if (!assets) {
      if (w.failed) {
        panel.appendChild(el('p', 'text-secondary routility-av-wearing-note', lt('Couldn\u2019t load what you\u2019re wearing.')));
        return;
      }
      for (let i = 0; i < 8; i++) {
        const li = el('li', 'routility-av-wearing-tile');
        li.appendChild(el('span', 'routility-sk routility-av-wearing-sk'));
        grid.appendChild(li);
      }
      panel.appendChild(grid);
      return;
    }
    if (!assets.length) {
      panel.appendChild(el('p', 'text-secondary routility-av-wearing-note', lt('Nothing equipped.')));
      return;
    }
    for (const a of assets) {
      const li = el('li', 'routility-av-wearing-tile' + (w.pending.has(a.id) ? ' routility-av-wearing-pending' : ''));
      const link = el('a', 'item-card-thumb-container routility-av-wearing-thumb');
      link.href = `/catalog/${a.id}`;
      link.dataset.rtTip = a.name;
      const src = w.thumbs.get(a.id);
      if (src) {
        const img = el('img', 'routility-fade');
        img.alt = '';
        img.src = src;
        img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
        link.appendChild(img);
        if (img.complete && img.naturalWidth) img.classList.add('loaded');
      } else if (!w.thumbs.has(a.id)) {
        link.appendChild(el('span', 'routility-sk routility-av-wearing-sk'));
      }
      if (a.removable) {
        link.classList.add('routility-av-wearing-removable');
        link.setAttribute('aria-label', lt('Remove {name}', { name: a.name }));
        link.addEventListener('click', (e) => {
          if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          unequip(a.id);
        });
      } else if (SWAP_SECTION[a.type]) {
        link.addEventListener('click', (e) => {
          if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          openSection(...SWAP_SECTION[a.type]);
        });
      }
      li.appendChild(link);
      grid.appendChild(li);
    }
    panel.appendChild(grid);
  }

  const refreshWearing = (() => {
    let timer = null;
    return () => {
      clearTimeout(timer);
      timer = setTimeout(loadWearing, 250);
    };
  })();

  function setupWearing(opts = {}) {
    if (wear) return;
    wear = { assets: null, thumbs: new Map(), prices: null, pending: new Set(), token: 0, failed: false, rendered: '', panel: opts.panel !== false, values: opts.values !== false, more: !!opts.more, shuffle: !!opts.shuffle, look: null, dressing: '', limits: null, advancedBusy: false };
    const w = wear;
    document.addEventListener('click', onCardClick, true);
    loadRules();
    w.perf = new PerformanceObserver((list) => {
      if (list.getEntries().some(e => WRITE.test(e.name.split('?')[0]))) refreshWearing();
    });
    w.perf.observe({ type: 'resource' });
    w.onSandbox = (e) => {
      if (e.source !== window || !e.data || e.data.type !== 'routility-sandbox-state') return;
      const st = e.data.state || {};
      sbBg = st.background && st.background.id ? st.background : null;
      for (const x of (st.worn || []).concat(sbBg ? [sbBg] : [])) {
        if (!x.known) continue;
        const limited = (x.restrictions || []).some(r => /Limited|Collectible/i.test(r));
        const resale = Number.isFinite(x.lowest) && x.lowest > 0 ? x.lowest : null;
        const price = Number.isFinite(x.price) && x.price >= 0 ? x.price : null;
        sbCosts.set(String(x.id), limited ? resale ?? price ?? -1 : price ?? resale ?? -1);
        sbMeta.set(String(x.id), { name: x.name || '', limited });
      }
      w.rendered = '';
      refreshWearing();
    };
    window.addEventListener('message', w.onSandbox);
    w.observer = new MutationObserver(onFrame(() => {
      if (wear !== w) return;
      if (!document.querySelector('#avatar-web-app .left-wrapper .routility-av-wearing') || w.shuffleShown !== canShuffle()) {
        w.shuffleShown = canShuffle();
        renderWearing();
      }
      markWorn();
      learnTypes();
    }));
    w.observer.observe(document.querySelector('#content') || document.body, { childList: true, subtree: true });
    renderWearing();
    loadWearing();
    if (w.shuffle) loadLook();
  }

  function teardownWearing() {
    if (!wear) return;
    document.removeEventListener('click', onCardClick, true);
    document.documentElement.classList.remove('routility-av-adv-auto');
    wear.perf.disconnect();
    window.removeEventListener('message', wear.onSandbox);
    wear.observer.disconnect();
    wear = null;
    document.querySelectorAll('.routility-av-wearing, .routility-av-worn').forEach(n => n.remove());
  }

  const RIG_SOURCE = '#avatar-web-app .right-panel .avatar-type-toggle-scale button[role="switch"]';
  let rig = null;

  function rigSource() {
    return document.querySelector(RIG_SOURCE);
  }

  function syncRig(row, src) {
    const on = src.getAttribute('aria-checked') === 'true';
    const btn = row.querySelector('button[role="switch"]');
    const busy = !!src.disabled;
    if (btn.getAttribute('aria-checked') === String(on) && btn.disabled === busy) return;
    const st = on ? 'checked' : 'unchecked';
    btn.setAttribute('aria-checked', String(on));
    btn.disabled = busy;
    row.querySelectorAll('[data-state]').forEach(n => { n.dataset.state = st; });
    const [r6, r15] = row.querySelectorAll('.routility-av-rig-label');
    r6.classList.toggle('content-emphasis', !on);
    r6.classList.toggle('content-muted', on);
    r15.classList.toggle('content-emphasis', on);
    r15.classList.toggle('content-muted', !on);
  }

  function pickRig(want) {
    const src = rigSource();
    if (!src || src.disabled) return;
    if (want === null || (src.getAttribute('aria-checked') === 'true') !== want) src.click();
  }

  function ensureRig() {
    if (!rig) return;
    const sliders = document.querySelector('#avatar-web-app .left-wrapper .section-sliders');
    const src = rigSource();
    if (!sliders || !src) return;
    let row = sliders.querySelector(':scope > .routility-av-rig');
    if (!row) {
      row = el('div', 'routility-injected routility-av-rig');
      row.appendChild(el('div', 'text-label content-default', lt('Avatar Type')));
      const wrap = src.closest('.avatar-type-toggle-scale').cloneNode(true);
      const spans = wrap.querySelectorAll(':scope > span');
      spans.forEach((sp, i) => {
        sp.classList.add('routility-av-rig-label');
        sp.addEventListener('click', () => pickRig(i === 1));
      });
      const btn = wrap.querySelector('button[role="switch"]');
      btn.setAttribute('aria-label', lt('Avatar type, R6 or R15'));
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        pickRig(null);
      });
      row.appendChild(wrap);
      sliders.prepend(row);
    }
    syncRig(row, src);
  }

  function setupRig() {
    if (rig) return;
    rig = {};
    rig.observer = new MutationObserver(onFrame(ensureRig));
    rig.observer.observe(document.querySelector('#content') || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-checked', 'disabled'] });
    ensureRig();
  }

  function teardownRig() {
    if (!rig) return;
    rig.observer.disconnect();
    rig = null;
    document.querySelectorAll('.routility-av-rig').forEach(n => n.remove());
  }

  function teardown() {
    teardownWearing();
    teardownRig();
    teardownRemember();
    if (!state) return;
    closeFilterMenu();
    state.observer.disconnect();
    clearTimeout(state.settle);
    state = null;
    document.documentElement.classList.remove('routility-av-searching');
    document.querySelectorAll('.routility-av-toolbar, .routility-av-search, .routility-av-status, .routility-av-count').forEach(n => n.remove());
    document.querySelectorAll('.routility-av-miss').forEach(n => n.classList.remove('routility-av-miss'));
    document.querySelectorAll('.routility-av-crumb-row').forEach(n => n.classList.remove('routility-av-crumb-row'));
  }

  let pinned = null;
  const sizer = new ResizeObserver(() => pinTop());

  function pinTop() {
    const box = pinned && pinned.isConnected ? pinned : null;
    if (!box) return;
    const v = Math.min(64, Math.round(window.innerHeight - box.offsetHeight - 16)) + 'px';
    if (box.style.getPropertyValue('--routility-av-top') !== v) box.style.setProperty('--routility-av-top', v);
  }

  function watchPin() {
    const box = document.querySelector('#avatar-web-app .left-wrapper-placeholder');
    if (box && box !== pinned) {
      pinned = box;
      sizer.disconnect();
      sizer.observe(box);
    }
    pinTop();
  }

  if (/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?my\/avatar/i.test(RoUtilityPath())) {
    window.addEventListener('resize', pinTop);
    setInterval(watchPin, 1000);
    watchPin();
  }

  window.RoUtilityAvatar = { setup, setupWearing, setupRig, setupRemember, teardown, plusPct: () => { plusOff(); return plusJob; }, buyButton };
})();

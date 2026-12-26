(function () {
  'use strict';

  const { el, pageTitle, formatNumber, formatUSD, shows, request, valueTag, catalogFor, collectibles, chunks } = window.RoUtilityUI;
  const { lt, ltn, LT } = window.RoUtilityI18n;
  const { plan, worth } = window.RoUtilityRoute;
  const showing = shows('Trades');
  const PATH = /^\/dream-item\/?$/i;
  const KEY = 'routilityDream';
  const PEOPLE = 4;
  const CHECKS = 10;
  const PREFILL = 'routilityPrefill';
  const AD_AGE = 14 * 86400;
  const SEEN_AGE = 7 * 86400;
  const STATE_LAYER = 'absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)] group-disabled/interactable:bg-none';
  const BLOCKED = {
    SenderPrivacyTooStrict: LT('Your trade settings don’t allow trades with them.'),
    ReceiverPrivacyTooStrict: LT('Their trade settings don’t allow trades with you.'),
  };

  let settings = {};
  let s = null;

  const me = () => document.querySelector('meta[name="user-data"]')?.dataset.userid || '';
  const now = () => Date.now() / 1000;

  function button(label, onClick, main) {
    const btn = el('button', 'foundation-web-button relative clip group/interactable focus-visible:outline-focus disabled:outline-none cursor-pointer flex items-center justify-center stroke-none padding-y-none select-none radius-medium text-label-medium height-1000 padding-x-medium ' + (main ? 'bg-action-emphasis content-action-emphasis' : 'bg-action-standard content-action-standard'));
    btn.type = 'button';
    const layer = el('div', STATE_LAYER);
    layer.setAttribute('aria-hidden', 'true');
    btn.append(layer, el('span', 'padding-y-xsmall text-truncate-end text-no-wrap', label));
    btn.addEventListener('click', onClick);
    return btn;
  }

  function money(value, usd, cls, small) {
    const row = el('span', 'routility-dream-money ' + (cls || ''));
    row.appendChild(valueTag(value, { tip: false }));
    if (showing.usd && usd > 0) row.appendChild(el('span', 'routility-dream-usd' + (small ? '' : ' content-muted'), formatUSD(usd)));
    return row;
  }

  function dollars(list) {
    return list.reduce((n, x) => n + (Number(x.usd) || 0), 0);
  }

  function thumb(item, cls) {
    const box = el('span', 'routility-dream-thumb' + (cls ? ' ' + cls : ''));
    box.dataset.rtTip = item.name;
    if (item.thumb) {
      const img = el('img');
      img.alt = item.name;
      img.loading = 'lazy';
      img.src = item.thumb;
      box.appendChild(img);
    }
    return box;
  }

  function brief(item) {
    return { id: String(item.id), name: item.name, thumb: item.thumb, worth: worth(item), usd: Number(item.usd) || 0, demand: item.demand, acr: item.acr };
  }

  function readAd(ad) {
    const side = (list) => (Array.isArray(list) ? list : []).filter(x => x && x.asset_id).map((x) => {
      const item = s.byId.get(String(x.asset_id));
      return item ? brief(item) : { id: String(x.asset_id), name: String(x.name || ''), thumb: String(x.thumb || ''), worth: Number(x.value) || Number(x.rap) || 0, usd: Number(x.usd) || 0 };
    });
    return {
      user: { id: String(ad.roblox_id || ''), name: String(ad.roblox_username || '') },
      at: Number(ad.created_at) || 0,
      robux: Number(ad.offering_robux) || 0,
      offering: side(ad.offering),
      wants: new Set(side(ad.looking_for).map(x => x.id)),
      tags: new Set((Array.isArray(ad.looking_for) ? ad.looking_for : []).map(x => x && x.tag).filter(Boolean)),
    };
  }

  async function adsFor(id, pages) {
    const out = [];
    for (let page = 0; page < pages; page++) {
      const res = await request({ type: 'tradeAdsList', params: id ? { page, itemId: id } : { page } }, r => r && r.status !== 0);
      const list = res && res.status === 200 && res.data && Array.isArray(res.data.ads) ? res.data.ads : null;
      if (!list || !list.length) break;
      out.push(...list.map(readAd));
      if (out[out.length - 1].at < now() - AD_AGE) break;
    }
    return out.filter(a => /^\d+$/.test(a.user.id) && a.user.id !== me() && a.at > now() - AD_AGE);
  }

  async function peopleFor(step) {
    const id = step.get.id;
    const gives = new Set(step.give.map(g => g.id));
    const found = new Map();
    const add = (user, score, why) => {
      const old = found.get(user.id);
      if (!old || old.score < score) found.set(user.id, { ...user, score, why });
    };
    for (const ad of await adsFor(id, 3)) {
      if (!ad.offering.some(o => o.id === id)) continue;
      const hit = step.give.find(g => ad.wants.has(g.id));
      const fresh = Math.max(0, 1 - (now() - ad.at) / AD_AGE);
      if (step.ad && step.ad.id === ad.user.id) add(ad.user, 10, lt('Their ad offers exactly this'));
      else if (hit) add(ad.user, 6 + fresh, lt('Their ad asks for {item}', { item: hit.name }));
      else if (gives.size > 1 && ad.tags.has('downgrade')) add(ad.user, 4 + fresh, lt('Their ad asks for a downgrade'));
      else if (gives.size === 1 && ad.tags.has('upgrade')) add(ad.user, 4 + fresh, lt('Their ad asks for an upgrade'));
      else if (ad.tags.has('any')) add(ad.user, 3 + fresh, lt('Their ad is open to any offer'));
      else add(ad.user, 1 + fresh, lt('Offering it in a trade ad'));
    }
    if (found.size < PEOPLE) {
      for (let page = 0; page < 3 && found.size < PEOPLE * 2; page++) {
        const owners = await request({ type: 'getOwners', id, filter: 'premium', page });
        const list = owners && Array.isArray(owners.uaids) ? owners.uaids : [];
        for (const o of list) {
          const seen = Math.max(Number(o.last_active) || 0, Number(o.last_online) || 0);
          if (!o.owner_id || String(o.owner_id) === me() || seen < now() - SEEN_AGE) continue;
          add({ id: String(o.owner_id), name: String(o.owner_name || '') }, seen / now(), lt('Owns it, active this week'));
        }
        if (list.length < 10) break;
      }
    }
    const list = [...found.values()].sort((a, b) => b.score - a.score).slice(0, CHECKS);
    const good = await Promise.all(list.map(u => canDo(u, step)));
    return list.filter((u, i) => good[i]);
  }

  async function canDo(user, step) {
    const inv = await collectibles(user.id, { pages: 10 });
    if (inv.status !== 'ok') return false;
    const find = catalogFor(s.items);
    const left = inv.items.filter(a => !a.onHold).map((a) => {
      const item = find(a);
      return { id: item ? String(item.id) : String(a.id), worth: item ? worth(item) : Number(a.rap) || 0 };
    });
    for (const want of [step.get, ...(step.extra || [])]) {
      const at = left.findIndex(x => x.id === want.id);
      if (at < 0) return false;
      left.splice(at, 1);
    }
    if (!step.adds) return true;
    return left.sort((a, b) => b.worth - a.worth).slice(0, 3).reduce((n, x) => n + x.worth, 0) >= step.adds * 0.8;
  }

  function tradeUrl(user, step) {
    const ids = (list) => list.map(x => ({ id: x.id, name: x.name }));
    chrome.storage.local.set({ [PREFILL]: { user: user.id, at: Date.now(), give: ids(step.give), get: ids([step.get, ...(step.extra || [])]) } });
    return `https://www.roblox.com/users/${encodeURIComponent(user.id)}/trade`;
  }

  async function openTrade(row, user, step) {
    if (row.dataset.busy) return;
    row.dataset.busy = '1';
    let status = '';
    try {
      const r = await fetch(`https://trades.roblox.com/v1/users/${user.id}/can-trade-with`, { credentials: 'include' });
      if (r.ok) {
        const d = await r.json();
        if (d && d.canTrade === false) status = d.status || 'no';
      }
    } catch {}
    delete row.dataset.busy;
    if (!status) return location.assign(tradeUrl(user, step));
    const why = row.querySelector('.routility-dream-why');
    why.textContent = lt(BLOCKED[status] || LT('You can’t trade with them right now.'));
    why.classList.add('routility-dream-blocked');
  }

  function personRow(user, step, live) {
    const row = el('li', 'routility-dream-person');
    const face = el('a', 'routility-dream-face');
    face.href = `https://www.roblox.com/users/${encodeURIComponent(user.id)}/profile`;
    face.dataset.face = user.id;
    face.setAttribute('aria-label', user.name);
    const text = el('span', 'routility-dream-who');
    text.append(el('span', 'text-label-medium content-emphasis text-overflow', user.name), el('span', 'text-body-small content-muted routility-dream-why', user.why));
    row.append(face, text);
    if (live) {
      const go = button(lt('Open Trade'), (e) => {
        if (e.ctrlKey || e.metaKey) return window.open(tradeUrl(user, step), '_blank', 'noopener');
        openTrade(row, user, step);
      }, true);
      go.classList.replace('height-1000', 'height-800');
      row.appendChild(go);
    }
    return row;
  }

  async function faces(root) {
    const spots = [...root.querySelectorAll('[data-face]:not(:has(img))')];
    if (!spots.length) return;
    const map = await request({ type: 'getHeadshots', ids: [...new Set(spots.map(n => n.dataset.face))] });
    for (const spot of spots) {
      if (!map || !map[spot.dataset.face] || spot.querySelector('img')) continue;
      const img = el('img');
      img.alt = '';
      img.src = map[spot.dataset.face];
      spot.appendChild(img);
    }
  }

  function side(label, items, total) {
    const usd = dollars(items);
    const box = el('div', 'routility-dream-side');
    const row = el('div', 'routility-dream-items');
    items.forEach(i => row.appendChild(thumb(i)));
    const line = el('div', 'routility-dream-line text-body-medium');
    line.append(el('span', 'content-muted', label), money(total, usd, 'content-emphasis'));
    box.append(row, line);
    return box;
  }

  function stepCard(step, index, job) {
    const live = index === 0;
    const card = el('section', 'bg-surface-100 radius-large routility-dream-step' + (live ? ' routility-dream-live' : ''));
    const gives = step.give.reduce((n, g) => n + g.worth, 0);
    const gets = [step.get, ...(step.extra || [])];
    const got = gets.reduce((n, g) => n + g.worth, 0);
    const head = el('div', 'routility-dream-step-head');
    const title = el('div', 'routility-dream-step-title');
    title.append(el('span', 'routility-dream-pill text-label-small', lt('Step {n}', { n: formatNumber(s.done + index + 1) })), el('h2', 'text-title-large content-emphasis margin-none', step.get.id === s.target.id ? lt('Get your {item}', { item: step.get.name }) : lt('Trade up to {item}', { item: step.get.name })));
    head.appendChild(title);
    const over = gives - got;
    if (step.adds) head.appendChild(el('span', 'text-body-medium content-muted', lt('Ask for about {n} in adds', { n: formatNumber(step.adds) })));
    else head.appendChild(el('span', 'text-body-medium content-muted', over > 0 ? lt('Overpay {n} ({pct}%)', { n: formatNumber(over), pct: Math.round(over / got * 100) }) : lt('Even trade')));
    const body = el('div', 'routility-dream-step-body');
    const swap = el('span', 'icon routility-calc-icon routility-calc-icon-swap size-600 content-muted');
    swap.setAttribute('aria-hidden', 'true');
    const people = el('div', 'routility-dream-people');
    people.appendChild(el('div', 'routility-dream-sk'));
    body.append(side(lt('You give'), step.give, gives), swap, side(lt('You get'), gets, got), people);
    card.append(head, body);
    peopleFor(step).then((list) => {
      if (!s || s.job !== job) return;
      const shown = live ? Math.min(list.length, PEOPLE) : list.length;
      people.replaceChildren(el('span', 'text-label-medium content-emphasis', list.length ? ltn(shown, '{n} person might take this', '{n} people might take this', { n: formatNumber(shown) }) : lt('Nobody found right now')));
      if (!list.length) return people.appendChild(el('span', 'text-body-small content-muted', lt('New trade ads come in all the time. Try again later.')));
      const ul = el('ul', 'routility-dream-list');
      list.slice(0, live ? PEOPLE : 1).forEach(u => ul.appendChild(personRow(u, step, live)));
      people.appendChild(ul);
      if (!live) people.appendChild(el('span', 'text-body-small content-muted', lt('Opens after step {n}', { n: formatNumber(s.done + index) })));
      faces(people);
    });
    return card;
  }

  function hero(result) {
    const box = el('section', 'bg-surface-100 radius-large routility-dream-hero');
    const text = el('div', 'routility-dream-hero-text');
    const top = el('div', 'routility-dream-step-head');
    const name = el('a', 'text-heading-medium content-emphasis', s.target.name);
    name.href = `https://www.roblox.com/catalog/${encodeURIComponent(s.target.id)}`;
    top.append(name, money(s.target.worth, s.target.usd, 'text-title-large content-emphasis'));
    const left = result.steps ? result.steps.length : 0;
    const all = s.done + left;
    const mine = dollars(s.units.filter(u => !u.hold));
    const total = formatNumber(result.total) + (showing.usd && mine > 0 ? ` (${formatUSD(mine)})` : '');
    const say = s.owned ? lt('It’s in your inventory. Nice one!')
      : result.steps ? ltn(left, 'Your items are worth {total}. This is {n} trade away', 'Your items are worth {total}. This is {n} trades away', { n: formatNumber(left), total })
        : result.short ? lt('Your items are worth {total}. You need about {n} more to trade for this', { total, n: formatNumber(result.short) })
          : lt('Your items are worth {total}, but no route fits right now. Too many small items, or nothing close enough in value', { total });
    const share = s.owned ? 1 : result.steps ? s.done / all : Math.min(1, result.total / s.target.worth);
    const bar = el('div', 'routility-dream-bar');
    const fill = el('span');
    fill.style.width = Math.round(share * 100) + '%';
    bar.appendChild(fill);
    const foot = el('div', 'routility-dream-step-head text-body-small content-muted');
    foot.appendChild(el('span', null, s.owned ? lt('Done') : result.steps ? lt('{done} of {total} trades done', { done: formatNumber(s.done), total: formatNumber(all) }) : lt('{pct}% of the value', { pct: Math.floor(share * 100) })));
    if (result.steps) {
      const over = result.steps.reduce((n, x) => n + x.give.reduce((m, g) => m + g.worth, 0) - x.get.worth - (x.extra || []).reduce((m, g) => m + g.worth, 0) - (x.adds || 0), 0);
      if (over > 0) foot.appendChild(el('span', null, lt('About {n} total overpay', { n: formatNumber(over) })));
    }
    text.append(top, el('p', 'text-body-medium content-muted margin-none', say), bar, foot);
    box.append(thumb(s.target, 'routility-dream-big'), text);
    return box;
  }

  function note(title, text, action) {
    const box = el('div', 'bg-surface-100 radius-large routility-dream-note');
    box.append(el('h2', 'text-title-large content-emphasis margin-none', title), el('p', 'text-body-medium content-muted margin-none', text));
    if (action) box.appendChild(action);
    return box;
  }

  function tile(item) {
    const btn = el('button', 'relative clip group/interactable cursor-pointer routility-dream-tile');
    btn.type = 'button';
    const cap = el('span', 'routility-dream-cap');
    cap.append(el('span', 'text-label-medium content-emphasis text-overflow', item.name), money(worth(item), Number(item.usd) || 0, 'text-body-small content-muted', true));
    btn.append(thumb(item), cap);
    btn.addEventListener('click', () => choose(String(item.id)));
    return btn;
  }

  function nearby() {
    const total = s.units.reduce((n, u) => n + (u.hold ? 0 : u.worth), 0);
    const owned = new Set(s.units.map(u => u.id));
    const pool = s.items.filter(i => worth(i) > 0 && !i.projected && !owned.has(String(i.id))).sort((a, b) => worth(b) - worth(a));
    const reach = pool.filter(i => worth(i) <= total / 1.07);
    return reach.length >= 6 ? reach.slice(0, 24) : pool.slice(-24).reverse();
  }

  function picker() {
    const box = el('section', 'bg-surface-100 radius-large routility-dream-picker');
    const field = el('div', 'foundation-web-input flex items-center width-full relative clip group/interactable focus-visible:outline-focus stroke-standard bg-none height-1000 radius-medium padding-x-medium gap-x-small stroke-contrast-alpha focus-within:stroke-system-emphasis');
    const input = el('input', 'width-full min-width-0 padding-none bg-none stroke-none outline-none content-emphasis placeholder:content-muted [appearance:none] text-body-medium placeholder:text-body-medium routility-calc-input');
    input.type = 'text';
    input.placeholder = lt('Search limiteds by name');
    input.setAttribute('aria-label', input.placeholder);
    input.autocomplete = 'off';
    input.spellcheck = false;
    field.append(el('span', 'icon icon-regular-magnifying-glass size-500 content-muted'), input);
    const hint = el('span', 'text-body-small content-muted');
    const grid = el('div', 'routility-dream-grid');
    const paint = () => {
      const q = input.value.trim().toLowerCase();
      const list = q ? s.items.filter(i => worth(i) > 0 && (i.name.toLowerCase().includes(q) || (i.acr || '').toLowerCase() === q)).sort((a, b) => ((b.acr || '').toLowerCase() === q) - ((a.acr || '').toLowerCase() === q) || worth(b) - worth(a)).slice(0, 24) : nearby();
      hint.textContent = q ? (list.length ? '' : lt('No limiteds with that name.')) : lt('The best ones your items could trade up to');
      grid.replaceChildren(...list.map(tile));
    };
    input.addEventListener('input', paint);
    box.append(field, hint, grid);
    paint();
    setTimeout(() => input.focus({ preventScroll: true }), 0);
    return box;
  }

  function choose(id) {
    s.picking = false;
    s.saved = { id, done: 0, had: null, next: '' };
    history.replaceState(history.state, '', location.pathname);
    save();
    show();
  }

  function save() {
    chrome.storage.local.get(KEY, (st) => {
      const all = st[KEY] && typeof st[KEY] === 'object' ? st[KEY] : {};
      if (s.saved) all[me()] = s.saved;
      else delete all[me()];
      chrome.storage.local.set({ [KEY]: all });
    });
  }

  function count(id) {
    return s.units.filter(u => u.id === id).length;
  }

  function trackDone() {
    const v = s.saved;
    if (v.next && count(v.next) > (Number(v.had) || 0)) v.done = (Number(v.done) || 0) + 1;
    s.done = Number(v.done) || 0;
    s.owned = count(v.id) > 0;
  }

  async function show() {
    const job = s.job = {};
    const head = s.root.querySelector('.routility-dream-actions');
    const main = s.root.querySelector('.routility-dream-main');
    const item = s.saved && s.byId.get(String(s.saved.id));
    if (!item || s.picking) {
      head.replaceChildren(...(item ? [button(lt('Cancel'), () => { s.picking = false; show(); })] : []));
      return main.replaceChildren(picker());
    }
    s.target = brief(item);
    trackDone();
    head.replaceChildren(button(lt('Change Item'), () => { s.picking = true; show(); }), button(lt('Refresh'), refresh));
    main.replaceChildren(el('div', 'routility-dream-wait'), el('div', 'routility-dream-wait routility-dream-wait-tall'));
    const ads = await adsFor(s.target.id, 3);
    if (!s || s.job !== job) return;
    const middles = s.items.filter(i => !i.projected && !i.hoarded && worth(i) > 0).map(brief).sort((a, b) => (s.offered.has(b.id) - s.offered.has(a.id)) || (/^(High|Very High)$/.test(b.demand) - /^(High|Very High)$/.test(a.demand)) || b.worth - a.worth);
    const result = s.owned ? { total: s.units.reduce((n, u) => n + u.worth, 0) } : plan(s.target, s.units, middles, ads);
    const first = result.steps && result.steps[0];
    s.saved.next = first ? first.get.id : '';
    s.saved.had = first ? count(first.get.id) : 0;
    s.saved.done = s.done;
    save();
    const parts = [hero(result)];
    (result.steps || []).forEach((step, i) => parts.push(stepCard(step, i, job)));
    if (result.steps) parts.push(el('p', 'text-body-small content-muted margin-none', lt('Routes are suggestions. People can still say no, and nothing is sent until you press Send on Roblox.')));
    else {
      const near = el('section', 'bg-surface-100 radius-large routility-dream-picker');
      const grid = el('div', 'routility-dream-grid');
      grid.append(...nearby().slice(0, 12).map(tile));
      near.append(el('h2', 'text-title-large content-emphasis margin-none', s.owned ? lt('What’s next?') : lt('Closer to what you have')), grid);
      parts.push(near);
    }
    main.replaceChildren(...parts);
  }

  async function loadUnits() {
    const inv = await collectibles(me(), { pages: 20 });
    if (inv.status !== 'ok') return false;
    const find = catalogFor(s.items);
    s.units = inv.items.map((a) => {
      const item = find(a);
      return item ? { ...brief(item), key: String(a.key), hold: a.onHold } : { id: a.id, name: a.name, thumb: '', worth: a.rap || 0, usd: 0, key: String(a.key), hold: a.onHold };
    });
    const bare = [...new Set(s.units.filter(u => !u.thumb).map(u => u.id))];
    for (const part of chunks(bare, 100)) {
      const map = await request({ type: 'getAssetThumbs', ids: part });
      for (const u of s.units) if (!u.thumb && map && map[u.id]) u.thumb = map[u.id];
    }
    return true;
  }

  async function refresh() {
    const main = s.root.querySelector('.routility-dream-main');
    s.job = {};
    main.replaceChildren(el('div', 'routility-dream-wait'), el('div', 'routility-dream-wait routility-dream-wait-tall'));
    const again = button(lt('Try Again'), refresh, true);
    if (!s.items.length) {
      const items = await request({ type: 'calcItems' }, r => Array.isArray(r));
      s.items = Array.isArray(items) ? items : [];
      s.byId = new Map(s.items.map(i => [String(i.id), i]));
      if (!s.items.length) return main.replaceChildren(note(lt('Couldn’t load item values'), lt('Try again in a moment.'), again));
    }
    const [ok, recent] = await Promise.all([loadUnits(), adsFor('', 4)]);
    s.offered = new Set(recent.flatMap(a => a.offering.map(o => o.id)));
    if (!ok) return main.replaceChildren(note(lt('Couldn’t load your inventory'), lt('Try again in a moment.'), again));
    show();
  }

  function setup() {
    if (s || settings.dreamItem === false || !PATH.test(RoUtilityPath()) || !me()) return;
    const content = document.querySelector('#content');
    if (!content) return;
    s = { items: [], byId: new Map(), units: [], offered: new Set(), done: 0 };
    pageTitle(lt('Dream Item - Roblox'));
    const root = el('div', 'routility-injected routility-dream');
    const head = el('div', 'routility-dream-top');
    const titles = el('div');
    titles.append(el('h1', 'text-heading-large content-emphasis margin-none', lt('Dream Item')), el('p', 'text-body-medium content-muted margin-none', lt('Pick a limited and see the trades that could get you there.')));
    head.append(titles, el('div', 'routility-dream-actions'));
    root.append(head, el('div', 'routility-dream-main'));
    s.root = root;
    content.appendChild(root);
    document.documentElement.classList.add('routility-dream-ready');
    chrome.storage.local.get(KEY, (st) => {
      const mine = st[KEY] && st[KEY][me()];
      const linked = new URLSearchParams(location.hash.slice(1)).get('item');
      s.saved = mine && mine.id ? mine : null;
      if (/^\d+$/.test(linked || '') && !(s.saved && s.saved.id === linked)) {
        s.saved = { id: linked, done: 0, had: null, next: '' };
        history.replaceState(history.state, '', location.pathname);
      }
      refresh();
    });
  }

  if (!PATH.test(RoUtilityPath())) return;
  chrome.storage.local.get('routilitySettings', (st) => {
    settings = st.routilitySettings || {};
    setup();
    if (s || settings.dreamItem === false) return;
    const wait = new MutationObserver(() => { setup(); if (s) wait.disconnect(); });
    wait.observe(document.documentElement, { childList: true, subtree: true });
  });
})();

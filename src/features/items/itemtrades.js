(function () {
  'use strict';

  if (location.hostname !== 'www.roblox.com') return;
  const { el, formatNumber, formatUSD, request, json, valueTag } = window.RoUtilityUI;
  const { lt, ltn } = window.RoUtilityI18n;
  const RANGES = [['7d', 'Past 7 Days'], ['30d', 'Past 30 Days'], ['all', 'All Time']];
  const KINDS = [['confirmed', 'Confirmed', ''], ['likely', 'Likely', 'Matched from item movements, not confirmed'], ['lopsided', 'Lopsided', 'One side is worth far more than the other, likely from Robux or USD added on the side']];
  const PER_PAGE = 20;
  const counts = new Map();

  function fetchTrades(id, range, page, limit, kind) {
    return request({ type: 'itemTrades', id: String(id), range, page, limit, kind: kind || 'confirmed' }, r => r && Array.isArray(r.trades));
  }

  function buildTabs(tabs, s, onPick) {
    const group = (cls, rows, key) => {
      const box = el('div', 'routility-it-tab-group ' + cls);
      for (const [value, label, tip] of rows) {
        const b = el('button', 'routility-it-tab', lt(label));
        b.type = 'button';
        b.dataset[key] = value;
        if (tip) b.dataset.rtTip = lt(tip);
        b.addEventListener('click', () => {
          s[key] = value;
          onPick();
        });
        box.appendChild(b);
      }
      tabs.appendChild(box);
    };
    group('routility-it-tab-range', RANGES, 'range');
    group('routility-it-tab-kind', KINDS, 'kind');
  }

  function markTabs(tabs, s) {
    tabs.querySelectorAll('button').forEach(b => b.classList.toggle('routility-it-tab-on', b.dataset.range ? b.dataset.range === s.range : b.dataset.kind === s.kind));
  }

  function ago(ts) {
    const s = Math.max(0, Date.now() / 1000 - ts);
    const units = [
      [31536000, n => ltn(n, '{n} year ago', '{n} years ago')],
      [2592000, n => ltn(n, '{n} month ago', '{n} months ago')],
      [604800, n => ltn(n, '{n} week ago', '{n} weeks ago')],
      [86400, n => ltn(n, '{n} day ago', '{n} days ago')],
      [3600, n => ltn(n, '{n} hour ago', '{n} hours ago')],
      [60, n => ltn(n, '{n} minute ago', '{n} minutes ago')],
    ];
    for (const [size, text] of units) {
      const n = Math.floor(s / size);
      if (n >= 1) return text(n);
    }
    return lt('just now');
  }

  function svg(d) {
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('width', '20');
    s.setAttribute('height', '20');
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '2');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    s.appendChild(p);
    return s;
  }

  async function count(id) {
    if (counts.has(id)) return counts.get(id);
    const job = Promise.all([fetchTrades(id, '7d', 1, 1), fetchTrades(id, '30d', 1, 1)]).then(([week, month]) => {
      if (!week || !month) return null;
      return { week: week.total || 0, month: month.total || 0, all: week.total_all || 0 };
    });
    counts.set(id, job);
    const out = await job;
    if (!out) counts.delete(id);
    return out;
  }

  async function fill(tile, item) {
    const id = String(item.id);
    const c = await count(id);
    if (!c || !c.all) {
      tile.remove();
      return;
    }
    const [n, when] = c.week ? [c.week, lt('Past Week')] : c.month ? [c.month, lt('Past Month')] : [c.all, lt('All Time')];
    const link = el('a', 'text-link routility-it-open', lt('See trades'));
    link.href = '#';
    link.addEventListener('click', (e) => {
      e.preventDefault();
      open([item], c.week ? '7d' : c.month ? '30d' : 'all');
    });
    const sub = el('div', 'text-body-small content-muted routility-market-sub routility-market-trades');
    sub.append(el('span', null, when), link);
    tile.querySelector('.routility-market-value').replaceChildren(formatNumber(n));
    tile.querySelector('.routility-market-sub').replaceWith(sub);
    if (!tile.isConnected) return;
    placeSection(item, c.week ? '7d' : c.month ? '30d' : 'all');
  }

  function placeSection(item, startRange) {
    const assetId = String(item.id);
    let tries = 0;
    let waited = 0;
    const attempt = () => {
      const chart = document.querySelector('#price-chart');
      const resellers = document.querySelector('#resellers');
      const old = document.querySelector('.routility-it-section');
      const again = (ms) => {
        if (tries++ < 60) setTimeout(attempt, ms);
      };
      if (old && old.dataset.asset === assetId) {
        if (resellers && !(resellers.compareDocumentPosition(old) & Node.DOCUMENT_POSITION_FOLLOWING)) resellers.after(old);
        return;
      }
      old?.remove();
      if (!chart) {
        again(500);
        return;
      }
      const ready = resellers && [...resellers.querySelectorAll('.section-content li')].some(n => !n.closest('.routility-injected'));
      if (!ready && waited < (resellers ? 5000 : 2500)) {
        waited += 250;
        again(250);
        return;
      }
      (resellers || chart).after(section(item, startRange));
      if (!resellers) setTimeout(attempt, 5000);
    };
    attempt();
  }

  function section(item, startRange) {
    const assetId = String(item.id);
    const box = el('div', 'tab-pane price-chart-section routility-injected routility-it-section');
    box.dataset.asset = assetId;
    const head = el('div', 'container-header routility-it-section-head');
    head.appendChild(el('h2', null, lt('Recent Trades')));
    const tabs = el('div', 'routility-it-tabs');
    head.appendChild(tabs);
    const list = el('ul', 'routility-it-list');
    const note = el('p', 'routility-modal-note routility-it-note', '');
    const all = el('button', 'btn-control-sm routility-it-more', lt('See all trades'));
    all.type = 'button';
    box.append(head, sideNote(), list, note, all);
    const heads = new Map();
    const s = { range: startRange, kind: 'confirmed', token: 0 };
    all.addEventListener('click', () => open([item], s.range, 0, s.kind));
    const load = async () => {
      const token = ++s.token;
      markTabs(tabs, s);
      list.textContent = '';
      note.textContent = '';
      for (let i = 0; i < 5; i++) list.appendChild(skeletonRow());
      const r = await fetchTrades(assetId, s.range, 1, 5, s.kind);
      if (token !== s.token) return;
      if (!r) {
        list.textContent = '';
        note.textContent = lt('Couldn’t load trades. Try again in a moment.');
        all.hidden = true;
        return;
      }
      const ids = [...new Set(r.trades.flatMap(t => [t.side_a && t.side_a.id, t.side_b && t.side_b.id]).filter(Boolean).map(String))];
      await avatars(ids, heads);
      if (token !== s.token) return;
      list.replaceChildren(...r.trades.map(t => tradeCard(t, assetId, heads)));
      note.textContent = r.trades.length ? '' : lt('No trades in this time.');
      all.hidden = (r.total || 0) <= r.trades.length;
    };
    buildTabs(tabs, s, load);
    load();
    return box;
  }

  async function avatars(ids, into) {
    const need = ids.filter(i => i && !into.has(i)).slice(0, 100);
    if (!need.length) return;
    const ask = async (list) => {
      const r = await json(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${list.join(',')}&size=48x48&format=Webp&isCircular=true`).catch(() => null);
      for (const d of (r && r.data) || []) if (d.imageUrl) into.set(String(d.targetId), d.imageUrl);
      return list.filter(i => !into.has(i));
    };
    let left = await ask(need);
    if (!left.length) return;
    (async () => {
      for (let i = 0; i < 4 && left.length; i++) {
        await new Promise(r => setTimeout(r, 1500));
        left = await ask(left);
        document.querySelectorAll('img.routility-it-head[data-user]:not([src])').forEach((img) => {
          const src = into.get(img.dataset.user);
          if (src) img.src = src;
        });
      }
    })();
  }

  function person(side, heads) {
    const id = side && side.id;
    const a = el(id ? 'a' : 'span', 'routility-it-user');
    if (id) a.href = `https://www.roblox.com/users/${id}/profile`;
    let face;
    if (id) {
      face = el('img', 'routility-it-head');
      face.alt = '';
      face.dataset.user = String(id);
      const src = heads.get(String(id));
      if (src) face.src = src;
    } else {
      face = el('span', 'routility-it-head routility-it-head-hidden');
      face.appendChild(el('span', 'icon icon-regular-person'));
    }
    const label = (side && side.name) || lt('Hidden / Private');
    const name = el('span', 'routility-it-name' + (id ? '' : ' routility-it-name-hidden'), label);
    name.dataset.rtTip = label;
    a.append(face, name);
    return a;
  }

  function sideNote() {
    const p = el('p', 'routility-it-warn');
    const parts = lt('Trades can include {extra} on the side, which we can’t see. The totals only count the items.').split('{extra}');
    p.append(parts[0] || '', el('strong', null, lt('Robux or USD')), parts.slice(1).join(''));
    return p;
  }

  function skeletonRow() {
    const li = el('li', 'routility-it-trade routility-it-skeleton');
    const side = () => {
      const box = el('div', 'routility-it-side');
      const head = el('div', 'routility-it-side-head');
      const who = el('div', 'routility-it-user');
      who.append(el('span', 'routility-it-head routility-it-sk'), el('span', 'routility-it-sk routility-it-sk-name'));
      head.append(who, el('span', 'routility-it-sk routility-it-sk-total'));
      const tiles = el('div', 'routility-it-tiles');
      tiles.appendChild(el('span', 'routility-it-tile routility-it-sk'));
      box.append(head, tiles);
      return box;
    };
    const mid = el('div', 'routility-it-mid');
    mid.append(el('span', 'routility-it-swap routility-it-sk'), el('span', 'routility-it-sk routility-it-sk-when'));
    li.append(side(), mid, side());
    return li;
  }

  function tile(it, assetId) {
    const a = el('a', 'routility-it-tile' + (String(it.asset_id) === assetId ? ' routility-it-this' : ''));
    a.href = `https://www.roblox.com/catalog/${it.asset_id}`;
    window.RoUtilityUI.itemTip(a, { name: it.name || '', serial: it.serial, value: Number(it.value_then) || 0, usd: Number(it.usd) || 0, rap: Number(it.rap) || 0 });
    const img = el('img');
    img.alt = it.name || '';
    img.decoding = 'async';
    img.addEventListener('load', () => img.classList.add('routility-it-loaded'), { once: true });
    if (it.thumb) img.src = it.thumb;
    a.appendChild(img);
    return a;
  }

  function totals(items, usd) {
    const box = el('div', 'routility-it-totals');
    const value = (items || []).reduce((n, it) => n + (Number(it.value_then) || Number(it.rap) || 0), 0);
    const rap = (items || []).reduce((n, it) => n + (Number(it.rap) || 0), 0);
    if (usd) box.appendChild(el('span', 'routility-it-usd', formatUSD(usd)));
    if (value && (items || []).some(it => Number(it.value_then) > 0)) box.appendChild(valueTag(value, { short: true, className: 'routility-it-value' }));
    const r = el('span', 'routility-it-rap');
    const icon = el('span', 'icon icon-regular-robux routility-it-rap-icon');
    icon.setAttribute('aria-hidden', 'true');
    r.append(icon, el('span', null, formatNumber(rap)));
    r.dataset.rtTip = 'RAP ' + formatNumber(rap);
    box.appendChild(r);
    return box;
  }

  function sideBox(user, items, usd, assetId, heads) {
    const box = el('div', 'routility-it-side');
    const head = el('div', 'routility-it-side-head');
    head.append(person(user, heads), totals(items, usd));
    const tiles = el('div', 'routility-it-tiles');
    for (const it of items || []) tiles.appendChild(tile(it, assetId));
    if (!items || !items.length) tiles.appendChild(el('span', 'routility-it-none', lt('Nothing')));
    box.append(head, tiles);
    return box;
  }

  function tradeCard(t, assetId, heads) {
    const card = el('li', 'routility-it-trade');
    const mid = el('div', 'routility-it-mid');
    const swap = el('span', 'routility-it-swap');
    swap.appendChild(svg('M7 7h13l-4-4M17 17H4l4 4'));
    const when = el('span', 'routility-it-when', ago(t.ts_latest || t.ts));
    when.dataset.rtTip = new Date((t.ts_latest || t.ts) * 1000).toLocaleString();
    mid.append(swap, when);
    card.append(sideBox(t.side_a, t.side_a_items, t.total_usd_a, assetId, heads), mid, sideBox(t.side_b, t.side_b_items, t.total_usd_b, assetId, heads));
    return card;
  }

  function open(source, startRange, startIndex = 0, startKind = 'confirmed', opts = {}) {
    document.querySelector('.routility-it-backdrop')?.remove();
    const backdrop = el('div', 'routility-modal-backdrop routility-injected routility-it-backdrop');
    const modal = el('div', 'routility-modal routility-it-modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', opts.title || lt('Recent Trades'));
    const head = el('div', 'routility-modal-head');
    const title = el('h2', 'routility-modal-title', opts.title || lt('Recent Trades'));
    const sub = el('span', 'routility-modal-count');
    title.appendChild(sub);
    const ext = el('a', 'routility-modal-icon');
    ext.target = '_blank';
    ext.rel = 'noopener';
    ext.dataset.rtTip = lt('Open on RoUtility');
    ext.appendChild(svg('M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'));
    const close = el('button', 'routility-modal-icon routility-modal-close');
    close.type = 'button';
    close.setAttribute('aria-label', lt('Close'));
    close.appendChild(el('span', 'icon icon-regular-x'));
    head.append(title, ext, close);
    const picker = el('div', 'routility-it-items-pick');
    const tabs = el('div', 'routility-it-tabs');
    const body = el('div', 'routility-modal-body');
    const list = el('ul', 'routility-it-list');
    const note = el('p', 'routility-modal-note routility-it-note', '');
    const more = el('button', 'btn-control-sm routility-it-more', lt('See More'));
    more.type = 'button';
    more.hidden = true;
    body.append(list, note, more);
    const views = el('div', 'routility-it-views');
    const overview = el('div', 'routility-modal-body routility-it-overview');
    modal.append(head, views, overview, picker, tabs, sideNote(), body);
    views.hidden = !opts.overview;
    picker.hidden = Array.isArray(source);
    if (!picker.hidden) for (let i = 0; i < 3; i++) picker.appendChild(el('span', 'routility-it-pick routility-it-pick-sk'));
    for (let i = 0; i < 4; i++) list.appendChild(skeletonRow());
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    document.documentElement.classList.add('routility-modal-open');

    const heads = new Map();
    let items = [];
    const s = { index: 0, range: startRange, kind: startKind, page: 0, pages: 1, token: 0 };

    const shut = () => {
      backdrop.remove();
      document.documentElement.classList.remove('routility-modal-open');
      document.removeEventListener('keydown', onKey, true);
    };
    const onKey = (e) => { if (e.key === 'Escape') shut(); };
    document.addEventListener('keydown', onKey, true);
    close.addEventListener('click', shut);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) shut(); });

    const load = async () => {
      const token = s.token;
      const assetId = String(items[s.index].id);
      more.disabled = true;
      note.textContent = '';
      if (!s.page) for (let i = 0; i < 4; i++) list.appendChild(skeletonRow());
      const r = await fetchTrades(assetId, s.range, s.page + 1, PER_PAGE, s.kind);
      if (token !== s.token || !backdrop.isConnected) return;
      more.disabled = false;
      if (!r) {
        list.querySelectorAll('.routility-it-skeleton').forEach(n => n.remove());
        note.textContent = lt('Couldn’t load trades. Try again in a moment.');
        return;
      }
      s.page = r.page || s.page + 1;
      s.pages = r.pages || 1;
      const ids = [...new Set(r.trades.flatMap(t => [t.side_a && t.side_a.id, t.side_b && t.side_b.id]).filter(Boolean).map(String))];
      await avatars(ids, heads);
      if (token !== s.token) return;
      list.querySelectorAll('.routility-it-skeleton').forEach(n => n.remove());
      list.append(...r.trades.map(t => tradeCard(t, assetId, heads)));
      note.textContent = list.children.length ? '' : lt('No trades in this time.');
      more.hidden = s.page >= s.pages;
    };

    const show = () => {
      const it = items[s.index];
      sub.textContent = modal.classList.contains('routility-it-ov') ? '' : it.name || '';
      ext.href = `https://routility.io/catalog/${it.id}`;
      s.page = 0;
      s.token++;
      list.textContent = '';
      body.scrollTop = 0;
      markTabs(tabs, s);
      picker.querySelectorAll('button').forEach((b, i) => b.classList.toggle('routility-it-pick-on', i === s.index));
      load();
    };

    const start = (list0) => {
      items = (list0 || []).filter(i => i && /^\d+$/.test(String(i.id)));
      if (!backdrop.isConnected) return;
      if (!items.length) {
        picker.hidden = true;
        list.textContent = '';
        note.textContent = lt('No trades in this time.');
        return;
      }
      s.index = Math.min(startIndex, items.length - 1);
      picker.textContent = '';
      picker.hidden = items.length < 2;
      build();
    };

    const build = () => {
      items.forEach((it, i) => {
        const b = el('button', 'routility-it-pick');
        b.type = 'button';
        if (it.thumb) {
          const img = el('img');
          img.src = it.thumb;
          img.alt = '';
          b.appendChild(img);
        }
        const name = el('span', 'routility-it-pick-name', it.name || '');
        const n = el('span', 'routility-it-pick-count', '');
        const text = el('span', 'routility-it-pick-text');
        text.append(name, n);
        b.appendChild(text);
        b.title = it.name || '';
        b.addEventListener('click', () => {
          s.index = i;
          show();
        });
        picker.appendChild(b);
        if (items.length > 1) count(String(it.id)).then((c) => {
          n.classList.add('routility-it-pick-count-done');
          if (!c) return;
          n.textContent = c.week ? ltn(c.week, '{n} this week', '{n} this week', { n: formatNumber(c.week) }) : c.all ? '' : lt('No trades');
          if (!c.all) b.classList.add('routility-it-pick-none');
        });
      });
      buildTabs(tabs, s, show);
      more.addEventListener('click', load);
      show();
    };

    if (opts.overview) {
      const pick = (on) => {
        modal.classList.toggle('routility-it-ov', on);
        views.querySelectorAll('button').forEach(b => b.classList.toggle('routility-it-tab-on', (b.dataset.view === 'ov') === on));
        sub.textContent = on || !items[s.index] ? '' : items[s.index].name || '';
      };
      for (const [key, label] of [['ov', lt('Overview')], ['trades', lt('Recent Trades')]]) {
        const b = el('button', 'routility-it-tab', label);
        b.type = 'button';
        b.dataset.view = key;
        b.addEventListener('click', () => pick(key === 'ov'));
        views.appendChild(b);
      }
      pick(true);
      opts.overview(overview);
    }

    Promise.resolve(source).then(start, () => start([]));
  }

  window.RoUtilityItemTrades = { fill, open };
})();

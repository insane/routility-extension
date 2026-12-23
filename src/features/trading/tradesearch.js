(function () {
  'use strict';

  const { el, formatNumber, formatCash, request, itemTip, serialText, serialKind } = window.RoUtilityUI;
  const { lt, ltn } = window.RoUtilityI18n;
  const LIST_WAIT = 2500;
  const DETAIL_WAIT = 3000;
  const SLOW_WAIT = 20000;
  const PAGE = 40;
  let on = true;
  let store = null;
  let job = null;
  let last = Promise.resolve();
  let elsewhere = false;
  let paint = null;
  let copies = null;

  const me = () => document.querySelector('meta[name="user-data"]')?.dataset.userid || '';
  const pause = (ms) => new Promise(r => setTimeout(r, ms));

  let opened = null;
  function db() {
    opened ||= new Promise((resolve) => {
      const req = indexedDB.open('routility-trades', 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore('trades');
        req.result.createObjectStore('meta');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
    return opened;
  }

  async function read(name, get) {
    const d = await db();
    if (!d) return null;
    return new Promise((resolve) => {
      const req = get(d.transaction(name).objectStore(name));
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    });
  }

  async function write(s, trades) {
    const d = await db();
    if (!d) return;
    await new Promise((resolve) => {
      const tx = d.transaction(['trades', 'meta'], 'readwrite');
      tx.oncomplete = resolve;
      tx.onerror = resolve;
      tx.onabort = resolve;
      for (const t of trades) tx.objectStore('trades').put(t, `${s.user}|${t.id}`);
      tx.objectStore('meta').put(s.meta, s.user);
    });
  }

  const range = (user) => IDBKeyRange.bound(`${user}|`, `${user}|\uffff`);

  async function load() {
    const user = me();
    if (!user) return null;
    if (store && store.user === user) return store.ready;
    const s = { user, trades: new Map(), meta: { cursor: '', started: false, done: false, paused: false } };
    store = s;
    s.ready = Promise.all([read('trades', o => o.getAll(range(user))), read('meta', o => o.get(user))]).then(([trades, meta]) => {
      for (const t of trades || []) s.trades.set(t.id, t);
      if (meta) Object.assign(s.meta, meta);
      return s;
    });
    return s.ready;
  }

  async function forget() {
    stop();
    const s = await load();
    if (!s) return;
    const d = await db();
    if (d) {
      await new Promise((resolve) => {
        const tx = d.transaction(['trades', 'meta'], 'readwrite');
        tx.oncomplete = resolve;
        tx.onerror = resolve;
        tx.objectStore('trades').delete(range(s.user));
        tx.objectStore('meta').delete(s.user);
      });
    }
    store = null;
  }

  async function ask(run, url) {
    const T = window.RoUtilityTrades;
    for (let tries = 0; tries < 4 && !run.stop; tries++) {
      while (T.cooling() && !run.stop) {
        run.state = 'slow';
        paint?.();
        await pause(Math.max(SLOW_WAIT, T.cooling() + 1000));
      }
      if (run.stop) return null;
      const got = await T.json(url);
      if (got) {
        run.state = 'busy';
        return got;
      }
      if (!T.cooling()) await pause(4000 * (tries + 1));
    }
    return null;
  }

  const listUrl = (cursor) => `https://trades.roblox.com/v1/trades/Completed?sortOrder=Desc&limit=100&cursor=${encodeURIComponent(cursor)}`;

  function short(t) {
    return { id: String(t.id), at: Date.parse(t.created) || 0, user: { id: String(t.user?.id || ''), name: t.user?.name || '', shown: t.user?.displayName || t.user?.name || '' } };
  }

  async function newest(run, s) {
    const fresh = [];
    let cursor = '';
    for (;;) {
      const page = await ask(run, listUrl(cursor));
      if (!page || !Array.isArray(page.data) || run.stop) return;
      const add = page.data.map(short).filter(t => !s.trades.has(t.id));
      fresh.push(...add);
      cursor = page.nextPageCursor || '';
      if (add.length < page.data.length || !cursor) break;
      await pause(LIST_WAIT);
    }
    if (!fresh.length) return;
    for (const t of fresh) s.trades.set(t.id, t);
    await write(s, fresh);
    paint?.();
  }

  async function older(run, s) {
    let misses = 0;
    while (!s.meta.done && !run.stop) {
      const page = await ask(run, listUrl(s.meta.cursor));
      if (run.stop) return;
      if (!page || !Array.isArray(page.data)) {
        if (!s.meta.cursor || ++misses > 1) return;
        s.meta.cursor = '';
        continue;
      }
      const add = page.data.map(short).filter(t => !s.trades.has(t.id));
      for (const t of add) s.trades.set(t.id, t);
      s.meta.started = true;
      s.meta.cursor = page.nextPageCursor || '';
      s.meta.done = !s.meta.cursor;
      await write(s, add);
      paint?.();
      await pause(LIST_WAIT);
    }
  }

  function sideOf(offer) {
    return {
      robux: Number(offer.robux) || 0,
      items: (offer.items || []).map((it) => {
        const k = window.RoUtilityTrades.offerItemKey(it);
        return { key: (k.bundle ? 'b' : '') + k.targetId, name: it.itemName || '', serial: Number(it.serialNumber) || 0, copy: String(it.collectibleItemInstanceId || '').toLowerCase() };
      }),
    };
  }

  async function details(run, s) {
    const todo = [...s.trades.values()].filter(t => !t.give && !t.gone).sort((a, b) => b.at - a.at);
    const last = todo.length > 1 ? todo.pop() : null;
    if (last) todo.unshift(last);
    for (const t of todo) {
      while (window.RoUtilityTrades.busy() && !run.stop) await pause(1000);
      if (run.stop) return;
      const d = await ask(run, `https://trades.roblox.com/v2/trades/${t.id}`);
      if (run.stop) return;
      const a = d && d.participantAOffer;
      const b = d && d.participantBOffer;
      if (a && b) {
        const [mine, theirs] = String(b.user?.id) === s.user ? [b, a] : [a, b];
        t.give = sideOf(mine);
        t.get = sideOf(theirs);
      } else if (d) t.gone = true;
      else {
        t.fails = (t.fails || 0) + 1;
        if (t.fails > 2) t.gone = true;
      }
      await write(s, [t]);
      paint?.();
      await pause(DETAIL_WAIT);
    }
  }

  async function start() {
    if (job) return;
    const run = { stop: false, state: 'busy' };
    elsewhere = false;
    job = run;
    paint?.();
    const work = async (lock) => {
      if (!lock) {
        elsewhere = true;
        return;
      }
      const s = await load();
      if (!s || run.stop) return;
      if (s.meta.started) await newest(run, s);
      await older(run, s);
      if (s.meta.done) await details(run, s);
    };
    const before = last;
    let ended;
    last = new Promise(r => { ended = r; });
    await before;
    try {
      if (!run.stop) await navigator.locks.request('routility-old-trades', { ifAvailable: true }, work);
    } catch {}
    ended();
    if (job !== run) return;
    job = null;
    paint?.();
  }

  function stop() {
    elsewhere = false;
    if (job) job.stop = true;
    job = null;
  }

  async function resume() {
    if (!on || !/^\/trades\/?$/i.test(RoUtilityPath())) return;
    await pause(8000);
    if (!/^\/trades\/?$/i.test(RoUtilityPath())) return;
    const s = await load();
    if (s && s.meta.started && !s.meta.paused) start();
  }

  function myCopies() {
    copies ||= (async () => {
      const map = new Map();
      let cursor = '';
      do {
        const r = await fetch(`https://inventory.roblox.com/v1/users/${me()}/assets/collectibles?limit=100&cursor=${encodeURIComponent(cursor)}`, { credentials: 'include' });
        if (!r.ok) throw new Error(String(r.status));
        const page = await r.json();
        for (const x of page.data || []) if (x.userAssetId && x.collectibleItemInstanceId) map.set(String(x.userAssetId), String(x.collectibleItemInstanceId).toLowerCase());
        cursor = page.nextPageCursor || '';
      } while (cursor);
      return map;
    })().catch(() => {
      copies = null;
      return new Map();
    });
    return copies;
  }

  async function matcher(text) {
    const q = text.trim().toLowerCase();
    if (!q) return null;
    const number = q.match(/^#?\s*([\d,]+)$/);
    if (number) {
      const digits = number[1].replace(/,/g, '');
      const n = Number(digits);
      const serialOnly = q[0] === '#';
      const copy = !serialOnly && digits.length > 5 ? (await myCopies()).get(digits) : '';
      return (it) => it.serial === n || (!serialOnly && (it.name.toLowerCase().includes(digits) || (!!copy && it.copy === copy)));
    }
    if (/^[0-9a-f]{8}-[0-9a-f-]{20,}$/.test(q)) return (it) => it.copy === q;
    const words = q.split(/\s+/);
    return (it) => { const name = it.name.toLowerCase(); return words.every(w => name.includes(w)); };
  }

  function search(s, hit, text) {
    const q = text.trim().toLowerCase();
    const list = [...s.trades.values()].sort((a, b) => b.at - a.at);
    if (!hit) return list;
    return list.filter((t) => {
      if (`${t.user.name} ${t.user.shown}`.toLowerCase().includes(q)) return true;
      return !!t.give && [...t.give.items, ...t.get.items].some(hit);
    });
  }

  const day = (at) => new Date(at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

  function itemTile(it, hit, map) {
    const c = map && map.lookup ? map.lookup({ bundle: it.key[0] === 'b', targetId: it.key.replace('b', '') }) : null;
    const a = el('a', 'routility-ts-item' + (hit && hit(it) ? ' routility-ts-hit' : ''));
    a.href = it.key[0] === 'b' ? `https://www.roblox.com/bundles/${it.key.slice(1)}` : `https://www.roblox.com/catalog/${it.key}`;
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', it.name);
    a.dataset.thumbKey = it.key;
    itemTip(a, { name: it.name, serial: it.serial || undefined, value: c ? Number(c.value) || 0 : 0, usd: c ? Number(c.usd) || 0 : 0, rap: c ? Number(c.rap) || 0 : 0 });
    if (it.serial) {
      const tag = el('span', 'routility-ts-serial');
      tag.append(serialText('#' + formatNumber(it.serial), it.name));
      if (serialKind(it.serial, it.name)) tag.classList.add('routility-ts-special');
      a.append(tag);
    }
    return a;
  }

  function offerBox(label, offer, hit, map) {
    const box = el('div', 'routility-ts-side');
    box.append(el('span', 'text-caption-medium content-muted', label));
    const tiles = el('div', 'routility-ts-items');
    for (const it of offer.items) tiles.append(itemTile(it, hit, map));
    if (offer.robux > 0) {
      const r = el('span', 'routility-ts-robux text-label-small content-emphasis');
      r.append(el('span', 'icon-robux-16x16'), formatNumber(offer.robux));
      tiles.append(r);
    }
    if (!tiles.childElementCount) tiles.append(el('span', 'text-body-small content-muted', lt('Nothing')));
    box.append(tiles);
    return box;
  }

  function change(t, map) {
    if (!t.give || !map || !map.lookup) return null;
    const sum = (offer) => {
      let total = window.RoUtilityUI.afterTax(offer.robux);
      for (const it of offer.items) {
        const c = map.lookup({ bundle: it.key[0] === 'b', targetId: it.key.replace('b', '') });
        const worth = window.RoUtilityTrades.worthOf(c);
        if (!(worth > 0)) return null;
        total += worth;
      }
      return total;
    };
    const give = sum(t.give);
    const get = sum(t.get);
    if (give === null || get === null) return null;
    const n = get - give;
    const node = el('span', 'text-label-medium routility-ts-change ' + (n > 0 ? 'content-system-success' : n < 0 ? 'content-system-alert' : 'content-muted'), (n > 0 ? '+' : n < 0 ? '-' : '') + formatNumber(Math.abs(n)));
    node.dataset.rtTip = lt('What you gained or lost at today’s values');
    return node;
  }

  function card(t, hit, map, first) {
    const li = el('li', 'routility-ts-card' + (first ? ' routility-ts-first' : ''));
    const who = el('div', 'routility-ts-who');
    const face = el('span', 'routility-ts-face');
    face.dataset.user = t.user.id;
    const text = el('div', 'routility-ts-names');
    const name = el('a', 'text-label-medium content-emphasis routility-ts-name', t.user.shown);
    name.href = `https://www.roblox.com/users/${t.user.id}/profile`;
    name.target = '_blank';
    name.rel = 'noopener';
    text.append(name, el('span', 'text-caption-medium content-muted', day(t.at)));
    who.append(face, text);
    li.append(who);
    if (t.give) li.append(offerBox(lt('You gave'), t.give, hit, map), offerBox(lt('You received'), t.get, hit, map));
    else li.append(el('span', 'text-body-small content-muted routility-ts-later', t.gone ? lt('Roblox couldn’t show this trade’s items.') : lt('Items not loaded yet')));
    li.append(change(t, map) || el('span', 'routility-ts-change'));
    return li;
  }

  const drop = (map, ids, type, root, attr) => {
    const need = [...new Set(ids)].filter(id => id && !map.has(id));
    const put = () => {
      for (const n of root.querySelectorAll(`[data-${attr}]`)) {
        const src = map.get(n.getAttribute('data-' + attr));
        if (!src || n.querySelector('img')) continue;
        const img = el('img');
        img.alt = '';
        img.src = src;
        n.prepend(img);
      }
    };
    put();
    for (const part of window.RoUtilityUI.chunks(need, 100)) {
      request({ type, ids: part }).then((got) => {
        for (const [id, src] of Object.entries(got || {})) if (src) map.set(id, src);
        put();
      });
    }
  };
  const faces = new Map();
  const thumbs = new Map();

  function open() {
    if (document.querySelector('.routility-ts-back')) return;
    const before = document.activeElement;
    const back = el('div', 'routility-modal-backdrop routility-injected routility-ts-back');
    const modal = el('div', 'routility-modal routility-ts-modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.dataset.state = 'open';
    const head = el('div', 'routility-modal-head');
    const title = el('h2', 'routility-modal-title', lt('Search Old Trades'));
    modal.setAttribute('aria-label', title.textContent);
    const x = el('button', 'routility-modal-icon routility-modal-close');
    x.type = 'button';
    x.setAttribute('aria-label', lt('Close'));
    x.append(el('span', 'icon icon-regular-x'));
    head.append(title, x);
    const field = el('label', 'routility-ts-field');
    const glass = el('span', 'icon icon-regular-magnifying-glass size-500 content-muted');
    glass.setAttribute('aria-hidden', 'true');
    const input = el('input', 'text-body-medium content-emphasis');
    input.type = 'search';
    input.placeholder = lt('Item name, #serial, UAID or player');
    input.setAttribute('aria-label', input.placeholder);
    input.autocomplete = 'off';
    input.spellcheck = false;
    field.append(glass, input);
    const bar = el('div', 'routility-ts-bar');
    const status = el('span', 'text-body-small content-muted');
    status.setAttribute('role', 'status');
    const track = el('span', 'routility-ts-track');
    const fill = track.appendChild(el('i'));
    const toggle = el('button', 'btn-control-xs routility-ts-btn');
    toggle.type = 'button';
    bar.append(status, track, toggle);
    const body = el('div', 'routility-modal-body routility-ts-body');
    const foot = el('div', 'routility-ts-foot');
    foot.append(el('span', 'text-caption-medium content-muted', lt('Only your own trades, saved on this device. They load slowly so Roblox doesn’t limit you, and only while the Trades page is open.')));
    const wipe = el('button', 'routility-ts-wipe text-caption-medium', lt('Delete saved trades'));
    wipe.type = 'button';
    foot.append(wipe);
    modal.append(head, field, bar, body, foot);
    back.append(modal);
    document.body.append(back);
    document.documentElement.classList.add('routility-modal-open');
    let live = true;
    let limit = PAGE;
    let map = null;
    let drawn = '';
    let round = 0;

    const shut = () => {
      live = false;
      paint = null;
      clearTimeout(timer);
      back.remove();
      document.documentElement.classList.remove('routility-modal-open');
      document.removeEventListener('keydown', onKey, true);
      if (before && before.isConnected) before.focus({ preventScroll: true });
    };
    const onKey = (e) => {
      if (e.key !== 'Escape' || document.querySelector('.routility-confirm-modal')) return;
      e.preventDefault();
      e.stopPropagation();
      if (input.value) {
        input.value = '';
        limit = PAGE;
        draw();
      } else shut();
    };
    document.addEventListener('keydown', onKey, true);
    x.addEventListener('click', shut);
    back.addEventListener('mousedown', (e) => { if (e.target === back) shut(); });

    function progress(s) {
      const all = [...s.trades.values()];
      const known = all.filter(t => t.give || t.gone).length;
      const complete = s.meta.done && known === all.length;
      const n = formatNumber(all.length);
      if (job && job.state === 'slow') status.textContent = lt('Roblox asked to slow down. Carrying on in a moment.');
      else if (elsewhere) status.textContent = lt('Another tab is loading your trades.');
      else if (complete) status.textContent = ltn(all.length, '{n} trade saved', '{n} trades saved', { n });
      else if (!s.meta.done) status.textContent = lt('Finding your trades, {n} so far', { n });
      else status.textContent = lt('{done} of {n} trades loaded', { done: formatNumber(known), n });
      track.hidden = complete || !s.meta.done;
      fill.style.width = (all.length ? known / all.length * 100 : 0) + '%';
      toggle.hidden = complete;
      toggle.textContent = job ? lt('Pause') : lt('Continue');
    }

    async function draw() {
      const turn = ++round;
      const s = await load();
      const text = input.value;
      const hit = await matcher(text);
      if (!live || turn !== round) return;
      if (!s) {
        body.replaceChildren(el('p', 'text-body-medium content-muted', lt('Log in to see your trades.')));
        return;
      }
      progress(s);
      const found = search(s, hit, text);
      const shown = found.slice(0, limit);
      const oldest = !hit && found.length ? found[found.length - 1] : null;
      const sig = JSON.stringify([text, found.length, s.meta.done, !!map, shown.map(t => t.id + (t.give ? 1 : t.gone ? 2 : 0)), oldest && oldest.id + !!oldest.give]);
      if (sig === drawn) return;
      drawn = sig;
      const parts = [];
      const heading = (words) => parts.push(el('h3', 'text-label-medium content-muted routility-ts-label', words));
      const group = (list, first) => {
        const ul = el('ul', 'routility-ts-list');
        ul.append(...list.map(t => card(t, hit, map, first)));
        parts.push(ul);
      };
      if (oldest) {
        heading(s.meta.done ? lt('Your very first trade') : lt('Oldest trade found so far'));
        group([oldest], true);
      }
      if (hit) heading(ltn(found.length, '{n} trade with "{query}"', '{n} trades with "{query}"', { n: formatNumber(found.length), query: text.trim() }));
      else if (found.length > 1) heading(lt('Latest trades'));
      const rest = shown.filter(t => t !== oldest);
      if (rest.length) group(rest);
      else if (!found.length) {
        const words = !hit ? (job ? lt('Loading your trades…') : lt('No completed trades yet.')) : s.meta.done && [...s.trades.values()].every(t => t.give || t.gone) ? lt('Nothing matched. UAIDs only work for copies you still own.') : lt('Nothing yet. Some of your trades haven’t loaded.');
        parts.push(el('p', 'text-body-medium content-muted routility-ts-none', words));
      }
      if (found.length > limit) {
        const more = el('button', 'btn-control-md routility-ts-more', lt('Show More'));
        more.type = 'button';
        more.addEventListener('click', () => { limit += PAGE; draw(); });
        parts.push(more);
      }
      const top = body.scrollTop;
      body.replaceChildren(...parts);
      body.scrollTop = top;
      drop(faces, [...body.querySelectorAll('[data-user]')].map(n => n.dataset.user), 'getHeadshots', body, 'user');
      drop(thumbs, [...body.querySelectorAll('[data-thumb-key]')].map(n => n.dataset.thumbKey), 'getAssetThumbs', body, 'thumb-key');
    }

    let timer = 0;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        limit = PAGE;
        body.scrollTop = 0;
        draw();
      }, 200);
    });
    toggle.addEventListener('click', async () => {
      const s = await load();
      if (!s) return;
      s.meta.paused = !!job;
      if (job) stop();
      else start();
      write(s, []);
      draw();
    });
    wipe.addEventListener('click', async () => {
      const yes = await window.RoUtilityUI.confirmDialog({
        title: lt('Delete saved trades?'),
        text: lt('This only removes them from this device. Your trades on Roblox stay the same, and you can load them again.'),
        confirm: lt('Delete'),
        cancel: lt('Keep'),
      });
      if (!yes) return;
      await forget();
      shut();
    });
    paint = () => draw();
    input.focus();
    window.RoUtilityTrades.catalogMap().then((m) => { map = m; if (live) draw(); });
    load().then((s) => {
      if (!live || !s) return draw();
      if (!s.meta.paused) start();
      draw();
    });
  }

  chrome.storage.local.get('routilitySettings', (st) => { on = (st.routilitySettings || {}).oldTradeSearch !== false; });

  window.RoUtilityTradeSearch = { open, resume, stop };
})();

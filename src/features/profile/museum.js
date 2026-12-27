(function () {
  'use strict';

  const { el, formatNumber, formatUSD, request, valueTag, shows, collectibles, catalogFor, itemModel } = window.RoUtilityUI;
  const { lt, ltn, LT } = window.RoUtilityI18n;
  const W = window.RoUtilityWindow;
  const showing = shows('Profile');
  const HASH = 'museum';
  const KEY = 'routilityMuseum';
  const MAX = 9;
  let settings = {};

  const me = () => document.querySelector('meta[name="user-data"]')?.dataset.userid || '';
  const worth = (i) => i.value || i.rap || 0;

  async function ownedSince(userId, item) {
    if (!item.type || item.bundle) return '';
    let cursor = '';
    for (let page = 0; page < 5; page++) {
      const r = await fetch(`https://inventory.roblox.com/v2/users/${userId}/inventory/${item.type}?limit=100&sortOrder=Desc${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`, { credentials: 'include' });
      if (!r.ok) return '';
      const d = await r.json();
      const hit = (d.data || []).find(x => String(x.assetId) === item.id && (item.serial == null || x.serialNumber == null || Number(x.serialNumber) === Number(item.serial)));
      if (hit) return hit.updated || hit.created || '';
      cursor = d.nextPageCursor || '';
      if (!cursor) return '';
    }
    return '';
  }

  function savedPick(userId) {
    if (userId !== me()) return Promise.resolve(null);
    return new Promise(done => chrome.storage.local.get(KEY, st => done(st[KEY] && Array.isArray(st[KEY][userId]) ? st[KEY][userId] : null)));
  }

  function savePick(userId, ids) {
    chrome.storage.local.get(KEY, (st) => {
      const all = st[KEY] && typeof st[KEY] === 'object' ? st[KEY] : {};
      if (ids) all[userId] = ids;
      else delete all[userId];
      chrome.storage.local.set({ [KEY]: all });
    });
  }

  async function load(userId) {
    const [inv, list, tags] = await Promise.all([collectibles(userId, { pages: 20 }), request({ type: 'calcItems' }, r => Array.isArray(r)), Promise.race([request({ type: 'playerTags', id: userId }).catch(() => null), new Promise(done => setTimeout(done, 5000))])]);
    if (inv.status !== 'ok') return { status: inv.status };
    const find = catalogFor(Array.isArray(list) ? list : []);
    const seen = new Set();
    const items = [];
    for (const a of inv.items) {
      const c = find(a);
      const id = c ? String(c.id) : a.targetId;
      if (seen.has(id)) continue;
      seen.add(id);
      items.push({ id, name: (c && c.name) || a.name, value: c ? c.value : 0, rap: (c && c.rap) || a.rap, usd: c ? c.usd : 0, thumb: c ? c.thumb : '', type: c ? c.type : 0, serial: a.serial, onHold: !!a.onHold, tags: (tags && (tags[id] || tags[a.targetId])) || [], bundle: a.bundle ? a.targetId : '', rare: !!(c && c.rare), ultra: !!(c && c.ultra), projected: !!(c && c.projected), hoarded: !!(c && c.hoarded), hoardShare: c ? c.hoardShare : 0, status: c ? c.status : '', status_label: c ? c.status_label : '' });
    }
    items.sort((a, b) => worth(b) - worth(a));
    return { status: 'ok', items };
  }

  function choose(items, ids) {
    const by = new Map(items.map(i => [i.id, i]));
    const picked = [...new Set(ids || [])].map(x => by.get(x)).filter(Boolean).slice(0, MAX);
    return picked.length ? picked : items.slice(0, MAX);
  }

  function note(win, title, text) {
    const box = el('div', 'routility-dream-note');
    box.append(el('h3', 'text-title-large content-emphasis margin-none', title), el('p', 'text-body-medium content-muted margin-none', text));
    win.sub.textContent = '';
    win.body.replaceChildren(box);
  }

  const marks = (item) => settings.itemTags === false ? [] : window.RoUtilityUI.tagIcons(item, item.onHold);

  function tradeTags(item) {
    if (settings.itemTags === false) return [];
    const seen = new Set();
    return item.tags.filter((t) => {
      const text = window.RoUtilityUI.tradeTagText(t.tag, t.ask);
      return text && !seen.has(text) && seen.add(text);
    });
  }

  const markPics = (item) => marks(item).map(n => n.querySelector('img').src);

  function details(userId, item, hide) {
    const card = el('div', 'routility-mu-card');
    const close = el('button', 'routility-modal-icon');
    close.type = 'button';
    close.setAttribute('aria-label', lt('Close'));
    close.appendChild(el('span', 'icon icon-regular-x'));
    close.addEventListener('click', hide);
    const head = el('div', 'routility-mu-card-head');
    const name = el('div', 'routility-mu-name');
    name.append(el('span', 'text-title-medium', item.name), ...marks(item), ...tradeTags(item).map(t => window.RoUtilityUI.tradeTag(t.tag, t.ask)));
    head.append(name, close);
    card.appendChild(head);
    const row = (label, value) => {
      const line = el('div', 'routility-mu-line text-body-medium');
      line.append(el('span', 'routility-mu-dim', label), value);
      card.appendChild(line);
      return line;
    };
    if (showing.value && worth(item)) {
      const v = el('span', 'routility-tm-num routility-mu-value');
      v.append(el('span', 'routility-val-icon'), document.createTextNode(formatNumber(worth(item))));
      row(lt('Value'), v);
    }
    if (showing.usd && item.usd) row(lt('Price'), el('span', 'routility-mu-price', '~' + formatUSD(item.usd)));
    if (showing.rap && item.rap) {
      const rap = el('span', 'routility-tm-num');
      rap.append(el('span', 'icon-robux-16x16'), document.createTextNode(formatNumber(item.rap)));
      row(lt('RAP'), rap);
    }
    if (item.serial) row(lt('Serial'), window.RoUtilityUI.serialTag(item.serial, item.name));
    const when = el('span', null, '');
    const line = row(lt('Owned since'), when);
    line.hidden = true;
    ownedSince(userId, item).then((iso) => {
      const d = new Date(iso);
      if (!iso || !Number.isFinite(d.getTime())) return;
      when.textContent = d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
      line.hidden = false;
    }).catch(() => {});
    const go = el('a', 'routility-mu-link text-label-medium', lt('View Item'));
    go.href = item.bundle ? `https://www.roblox.com/bundles/${item.bundle}` : `https://www.roblox.com/catalog/${item.id}`;
    go.target = '_blank';
    go.rel = 'noopener';
    card.appendChild(go);
    return card;
  }

  function editor(items, current, done) {
    const box = el('div', 'routility-mu-edit');
    const picked = current.map(i => i.id);
    const count = el('span', 'text-body-medium content-muted');
    const grid = el('div', 'routility-dream-grid');
    const bar = el('div', 'routility-mu-editbar');
    const buttons = el('div', 'routility-col-actions');
    const paint = () => {
      count.textContent = lt('{n} of {total} picked. The first one goes in the middle', { n: formatNumber(picked.length), total: formatNumber(MAX) });
      for (const t of grid.children) {
        const n = picked.indexOf(t.dataset.id);
        t.setAttribute('aria-pressed', String(n >= 0));
        t.querySelector('.routility-mu-order').textContent = n >= 0 ? formatNumber(n + 1) : '';
      }
    };
    for (const item of items.slice(0, 200)) {
      const t = el('button', 'routility-dream-tile routility-mu-tile');
      t.type = 'button';
      t.dataset.id = item.id;
      const pic = el('span', 'routility-dream-thumb');
      if (item.thumb) {
        const img = el('img');
        img.alt = '';
        img.loading = 'lazy';
        img.src = item.thumb;
        pic.appendChild(img);
      }
      pic.appendChild(el('span', 'routility-mu-order text-label-small'));
      const cap = el('span', 'routility-dream-cap');
      cap.appendChild(el('span', 'text-label-medium content-emphasis text-overflow', item.name));
      if (showing.value) cap.appendChild(valueTag(worth(item), { className: 'text-body-small content-muted', tip: false }));
      if (showing.usd && item.usd) cap.appendChild(el('span', 'text-body-small content-muted', formatUSD(item.usd)));
      t.append(pic, cap);
      t.addEventListener('click', () => {
        const n = picked.indexOf(item.id);
        if (n >= 0) picked.splice(n, 1);
        else if (picked.length < MAX) picked.push(item.id);
        paint();
      });
      grid.appendChild(t);
    }
    buttons.append(W.button(lt('Use Top Items'), () => done(null)), W.button(lt('Cancel'), () => done(undefined)), W.button(lt('Save'), () => done(picked.length ? picked.slice() : null), true));
    bar.append(count, buttons);
    box.append(bar, grid);
    paint();
    return box;
  }

  async function open(arg) {
    const userId = W.userId();
    if (!userId) return;
    const win = W.open(lt('Museum'), lt('Loading'), 'routility-mu-modal');
    W.setHash(HASH + (arg ? '=' + arg : ''));
    win.body.appendChild(el('div', 'routility-dream-wait routility-mu-wait'));
    let room = null;
    const inRoom = (on) => document.documentElement.classList.toggle('routility-museum-open', on);
    win.onClose = () => { if (room) room.close(); room = null; inRoom(false); };
    const [data, name, saved, lib] = await Promise.all([load(userId), W.displayName(), savedPick(userId), import(chrome.runtime.getURL('src/preview/museum.js')).catch(() => null)]);
    if (!win.open) return;
    const title = name ? lt('{name}’s Museum', { name }) : lt('Museum');
    win.title.textContent = title;
    if (data.status === 'private') return note(win, lt('This inventory is private'), lt('Their limiteds can’t be shown.'));
    if (data.status !== 'ok' || !lib) return note(win, lt('Couldn’t open the museum'), lt('Try again in a moment.'));
    if (!data.items.length) return note(win, lt('Nothing to show yet'), lt('This player doesn’t own any limiteds.'));
    const linked = arg ? arg.split('.').filter(x => /^\d+$/.test(x)) : null;
    let shown = choose(data.items, linked || saved);
    const linkHash = () => HASH + '=' + shown.map(i => i.id).join('.');

    const shotBtn = W.button(lt('Screenshot'), async () => {
      if (!room) return;
      const blob = await room.shot();
      if (!blob) return;
      let ok = true;
      try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); } catch { ok = false; }
      shotBtn.label.textContent = ok ? lt('Copied') : lt('Couldn’t copy');
      setTimeout(() => { shotBtn.label.textContent = lt('Screenshot'); }, 1600);
    });
    const link = W.button(lt('Copy Link'), () => W.copyLink(link, linkHash()));
    const edit = W.button(lt('Edit Room'), () => {
      if (room) room.close();
      room = null;
      inRoom(false);
      win.actions.hidden = true;
      win.body.replaceChildren(editor(data.items, shown, (ids) => {
        if (ids !== undefined) {
          savePick(userId, ids);
          shown = choose(data.items, ids);
        }
        win.actions.hidden = false;
        build();
      }));
    });
    if (userId === me()) win.actions.appendChild(edit);
    win.actions.append(shotBtn, link);

    function build() {
      win.sub.textContent = ltn(data.items.length, '{n} different limited', '{n} different limiteds', { n: formatNumber(data.items.length) });
      const stage = el('div', 'routility-mu-stage');
      const help = el('div', 'routility-mu-help text-body-small', lt('Drag to look around, WASD to walk, click an item for details'));
      const wait = el('div', 'routility-mu-loading text-body-small', lt('Loading the items'));
      stage.append(help, wait);
      win.body.replaceChildren(stage);
      inRoom(true);
      let card = null;
      const hide = () => { if (card) card.remove(); card = null; };
      try {
        room = lib.openRoom({
          host: stage,
          title,
          items: shown.map(i => ({ ...i, marks: markPics(i), tag: tradeTags(i).map(t => ({ kind: t.tag, text: window.RoUtilityUI.tradeTagText(t.tag, t.ask) }))[0], lines: [showing.value && worth(i) ? { label: lt('Value'), text: formatNumber(worth(i)), robux: true } : null, showing.usd && i.usd ? { label: lt('Price'), text: '~' + formatUSD(i.usd) } : null].filter(Boolean) })),
          load: itemModel,
          onReady: () => wait.remove(),
          onPick: (n) => {
            hide();
            if (n < 0 || !shown[n]) return;
            card = details(userId, shown[n], hide);
            stage.appendChild(card);
          },
        });
      } catch {
        inRoom(false);
        note(win, lt('Couldn’t open the museum'), lt('Your browser can’t show 3D right now.'));
      }
    }

    win.onKey = (e) => {
      if (!room || e.ctrlKey || e.metaKey || e.altKey) return;
      const key = /^Key[WASD]$/.test(e.code) ? e.code.slice(3).toLowerCase() : e.key.toLowerCase();
      if (room.key(key, e.type === 'keydown')) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const release = () => { if (room) room.release(); };
    window.addEventListener('blur', release);
    const shut = win.onClose;
    win.onClose = () => { window.removeEventListener('blur', release); shut(); };
    build();
  }

  const entry = { hash: HASH, icon: 'routility-sb-nav-icon', label: LT('Museum'), on: () => settings.museum !== false, open };

  if (!W.userId()) return;
  chrome.storage.local.get('routilitySettings', (st) => {
    settings = st.routilitySettings || {};
    W.add(entry);
    W.fromHash(entry);
  });
  chrome.storage.onChanged.addListener((c, area) => {
    if (area !== 'local' || !c.routilitySettings) return;
    settings = c.routilitySettings.newValue || {};
    W.place();
  });
})();

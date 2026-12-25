(function () {
  'use strict';

  const { el, formatNumber, shortValue, formatUSD, request, valueTag, shows, collectibles, catalogFor } = window.RoUtilityUI;
  const { lt, ltn, LT } = window.RoUtilityI18n;
  const W = window.RoUtilityWindow;
  const showing = shows('Profile');
  const HASH = 'time-machine';
  const WEEK = 7 * 86400;
  const SVG = 'http://www.w3.org/2000/svg';
  let settings = {};

  const metric = () => (showing.value ? 'value' : showing.usd ? 'usd' : 'rap');
  const longDate = (day) => new Date(day + 'T12:00:00').toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  const monthName = (day) => new Date(day + 'T12:00:00').toLocaleDateString(undefined, { month: 'short' });

  function amount(kind, n) {
    if (kind === 'usd') return el('span', 'routility-tm-num', formatUSD(n));
    if (kind === 'value') return valueTag(n, { className: 'routility-tm-num', tip: false });
    const box = el('span', 'routility-tm-num');
    box.append(el('span', 'icon-robux-16x16'), document.createTextNode(formatNumber(n)));
    return box;
  }

  function node(name, attrs) {
    const n = document.createElementNS(SVG, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  function chart(days, kind) {
    const svg = node('svg', { viewBox: '0 0 1000 200', preserveAspectRatio: 'none', class: 'routility-tm-chart', 'aria-hidden': 'true' });
    const top = Math.max(1, ...days.map(d => d[kind]));
    const low = Math.min(...days.map(d => d[kind]));
    const base = Math.max(0, low - (top - low) * 0.25);
    const x = i => (days.length > 1 ? i / (days.length - 1) * 1000 : 500);
    const y = d => 190 - (d[kind] - base) / Math.max(1, top - base) * 175;
    const line = days.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(d).toFixed(1)}`).join('');
    const mark = node('line', { y1: 0, y2: 200, class: 'routility-tm-mark' });
    svg.append(node('path', { d: `${line}L1000 200L0 200Z`, class: 'routility-tm-area' }), node('path', { d: line, class: 'routility-tm-line' }), mark);
    return { svg, move: i => { mark.setAttribute('x1', x(i)); mark.setAttribute('x2', x(i)); } };
  }

  function months(days) {
    const row = el('div', 'routility-tm-months text-body-small content-muted');
    let last = '';
    let edge = -10;
    days.forEach((d, i) => {
      const m = d.date.slice(0, 7);
      if (m === last) return;
      last = m;
      const at = i / Math.max(1, days.length - 1) * 100;
      if (at > 96 || at - edge < 4) return;
      edge = at;
      const label = el('span', null, monthName(d.date));
      label.style.left = at + '%';
      row.appendChild(label);
    });
    return row;
  }

  function compare(now, then) {
    const old = new Map(then.items.map(i => [i.id, i.amount]));
    const cur = new Map(now.items.map(i => [i.id, i.amount]));
    return {
      fresh: new Set(now.items.filter(i => i.amount > (old.get(i.id) || 0)).map(i => i.id)),
      gone: then.items.filter(i => i.amount > (cur.get(i.id) || 0)).map(i => ({ ...i, amount: i.amount - (cur.get(i.id) || 0) })),
    };
  }

  async function open(date) {
    const id = W.userId();
    if (!id) return;
    const kind = metric();
    const win = W.open(lt('Time Machine'), lt('Loading'), 'routility-tm-modal');
    W.setHash(HASH + (date ? '=' + date : ''));
    win.body.appendChild(el('div', 'routility-dream-wait routility-dream-wait-tall'));
    const [days, list, name] = await Promise.all([request({ type: 'playerDays', id }, r => Array.isArray(r)), request({ type: 'calcItems' }, r => Array.isArray(r)), W.displayName()]);
    if (!win.open) return;
    if (name) win.title.textContent = lt('{name}’s Time Machine', { name });
    if (!Array.isArray(days) || !days.length) {
      win.sub.textContent = '';
      const note = el('div', 'routility-dream-note');
      note.append(el('h3', 'text-title-large content-emphasis margin-none', days ? lt('No history yet') : lt('Couldn’t load their history')), el('p', 'text-body-medium content-muted margin-none', days ? lt('RoUtility hasn’t saved this player’s limiteds, or their inventory is private.') : lt('Try again in a moment.')));
      return win.body.replaceChildren(note);
    }
    win.sub.textContent = lt('What they owned on any day since {date}', { date: longDate(days[0].date) });
    const thumbs = new Map((Array.isArray(list) ? list : []).map(i => [String(i.id), i.thumb]));
    const saved = new Map();
    const day = (d) => {
      if (!saved.has(d.ts)) {
        saved.set(d.ts, request({ type: 'playerDay', id, ts: d.ts }, r => r !== undefined).then((r) => {
          if (!r) saved.delete(d.ts);
          return r;
        }));
      }
      return saved.get(d.ts);
    };
    let current = null;
    let at = days.length - 1;
    if (/^\d{4}-\d\d-\d\d$/.test(date)) {
      const hit = days.findIndex(d => d.date >= date);
      if (hit >= 0) at = hit;
    }
    const graph = chart(days, kind);
    const range = el('input', 'routility-tm-range');
    range.type = 'range';
    range.min = '0';
    range.max = String(days.length - 1);
    range.value = String(at);
    range.setAttribute('aria-label', lt('Date'));
    const top = el('div', 'routility-tm-top');
    const plot = el('div', 'routility-tm-plot');
    plot.append(graph.svg, range);
    const shelf = el('div', 'routility-tm-shelf');
    win.body.replaceChildren(top, plot, months(days), shelf);
    const link = W.button(lt('Copy Link'), () => W.copyLink(link, HASH + '=' + days[at].date));
    win.actions.appendChild(link);
    let timer = 0;
    let job = null;

    function headline() {
      const d = days[at];
      const left = el('div', 'routility-tm-day');
      left.append(el('span', 'text-heading-small content-emphasis', longDate(d.date)), el('span', 'text-body-medium content-muted', at === days.length - 1 ? lt('Latest day') : current ? change(current[kind] - d[kind]) : ''));
      const stats = el('div', 'routility-tm-stats');
      for (const [key, label] of [['value', LT('Value')], ['rap', LT('RAP')], ['usd', LT('Price')]]) {
        if (!showing[key]) continue;
        const box = el('div', 'routility-tm-stat');
        box.append(el('span', 'text-body-small content-muted', lt(label)), amount(key, d[key]));
        stats.appendChild(box);
      }
      top.replaceChildren(left, stats);
      graph.move(at);
      range.setAttribute('aria-valuetext', longDate(d.date));
    }

    function change(n) {
      const text = kind === 'usd' ? formatUSD(Math.abs(n)) : shortValue(Math.abs(n));
      return n === 0 ? lt('Same as now') : n > 0 ? lt('Up {n} since then', { n: text }) : lt('Down {n} since then', { n: text });
    }

    function tile(item, badge) {
      const a = el('a', 'routility-dream-tile routility-tm-tile');
      a.href = `https://www.roblox.com/catalog/${encodeURIComponent(item.id)}`;
      a.target = '_blank';
      a.rel = 'noopener';
      const pic = el('span', 'routility-dream-thumb');
      const src = thumbs.get(item.id);
      if (src) {
        const img = el('img');
        img.alt = '';
        img.loading = 'lazy';
        img.src = src;
        pic.appendChild(img);
      }
      if (badge) pic.appendChild(el('span', 'routility-tm-badge text-label-small' + (badge === 'new' ? '' : ' routility-tm-gone'), badge === 'new' ? lt('New') : lt('Gone')));
      if (item.amount > 1) pic.appendChild(el('span', 'routility-tm-count text-label-small', 'x' + formatNumber(item.amount)));
      const cap = el('span', 'routility-dream-cap');
      const worth = kind === 'value' ? item.value || item.rap : item[kind];
      cap.append(el('span', 'text-label-medium content-emphasis text-overflow', item.name));
      if (worth > 0) cap.appendChild(amount(kind, worth));
      if (kind !== 'usd' && showing.usd && item.usd > 0) cap.appendChild(el('span', 'text-body-small content-muted', formatUSD(item.usd)));
      a.append(pic, cap);
      return a;
    }

    async function items() {
      const mine = job = {};
      const d = days[at];
      let prev = null;
      for (let i = at - 1; i >= 0 && !prev; i--) if (days[i].ts <= d.ts - WEEK) prev = days[i];
      shelf.classList.add('routility-tm-busy');
      const [now, then] = await Promise.all([day(d), prev ? day(prev) : null]);
      if (job !== mine || !win.open) return;
      shelf.classList.remove('routility-tm-busy');
      if (!now) return shelf.replaceChildren(el('p', 'text-body-medium content-muted', lt('Couldn’t load this day. Try again in a moment.')));
      const diff = then && !then.partial && !now.partial ? compare(now, then) : { fresh: new Set(), gone: [] };
      const missing = [...now.items, ...diff.gone].map(i => i.id).filter(x => !thumbs.get(x)).slice(0, 100);
      if (missing.length) {
        const map = await request({ type: 'getAssetThumbs', ids: missing });
        if (job !== mine || !win.open) return;
        for (const x of missing) if (map && map[x]) thumbs.set(x, map[x]);
      }
      const order = (a, b) => (kind === 'value' ? (b.value || b.rap) - (a.value || a.rap) : b[kind] - a[kind]);
      const parts = [];
      if (diff.fresh.size || diff.gone.length) {
        const week = el('div', 'routility-dream-grid');
        now.items.filter(i => diff.fresh.has(i.id)).sort(order).slice(0, 12).forEach(i => week.appendChild(tile(i, 'new')));
        diff.gone.sort(order).slice(0, 12).forEach(i => week.appendChild(tile(i, 'gone')));
        parts.push(el('h3', 'text-title-medium content-emphasis margin-none', lt('Changed that week')), week);
      }
      const count = now.items.reduce((n, i) => n + i.amount, 0);
      const grid = el('div', 'routility-dream-grid');
      const sorted = now.items.slice().sort(order);
      let shown = 0;
      const more = W.button(lt('Show More'), () => fill());
      const fill = () => {
        sorted.slice(shown, shown + 48).forEach(i => grid.appendChild(tile(i, '')));
        shown += 48;
        more.hidden = shown >= sorted.length;
      };
      fill();
      parts.push(el('h3', 'text-title-medium content-emphasis margin-none', ltn(count, '{n} limited that day', '{n} limiteds that day', { n: formatNumber(count) })));
      if (now.partial) parts.push(el('p', 'text-body-small content-muted margin-none', lt('Some of that day’s items weren’t saved.')));
      parts.push(grid, more);
      shelf.replaceChildren(...parts);
    }

    range.addEventListener('input', () => {
      at = Number(range.value);
      headline();
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!win.open) return;
        W.setHash(HASH + '=' + days[at].date);
        items();
      }, 220);
    });
    win.onClose = () => { clearTimeout(timer); job = null; };
    headline();
    items();
    collectibles(id).then((inv) => {
      if (!win.open || inv.status !== 'ok' || !Array.isArray(list)) return;
      const find = catalogFor(list);
      current = { value: 0, rap: 0, usd: 0 };
      for (const a of inv.items) {
        const it = find(a) || {};
        const rap = Number(it.rap || a.rap) || 0;
        current.rap += rap;
        current.value += Number(it.value) || rap;
        current.usd += Number(it.usd) || 0;
      }
      headline();
    });
  }

  const entry = { hash: HASH, icon: 'routility-fh-nav-icon', label: LT('Time Machine'), on: () => settings.timeMachine !== false, open };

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

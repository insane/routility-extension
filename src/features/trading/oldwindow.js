(function () {
  'use strict';

  const { el, formatNumber, formatCash, request, shows, serialText, afterTax } = window.RoUtilityUI;
  const { lt } = window.RoUtilityI18n;
  const showing = shows('Trades');
  const SLOTS = 5;
  let on = false;
  let win = null;

  const file = (name) => chrome.runtime.getURL('assets/icons/' + name);

  function picture(src, className) {
    const img = el('img', className);
    img.alt = '';
    img.src = src;
    return img;
  }

  function close() {
    if (!win) return;
    const { back, before, onKey } = win;
    win = null;
    document.removeEventListener('keydown', onKey, true);
    back.remove();
    document.documentElement.classList.remove('routility-modal-open');
    if (before && before.isConnected) before.focus({ preventScroll: true });
  }

  function detailRow(label, value) {
    const row = el('span', 'routility-otw-info');
    row.append(el('span', 'routility-otw-label', label), value);
    return row;
  }

  function itemBox(item) {
    const box = el('div', 'routility-otw-item');
    if (!item) return box;
    const inner = el('div', 'routility-otw-inner');
    const name = el('a', 'routility-otw-name', item.name);
    name.href = item.thumbKey[0] === 'b' ? `https://www.roblox.com/bundles/${item.thumbKey.slice(1)}` : `https://www.roblox.com/catalog/${item.thumbKey}`;
    name.target = '_blank';
    name.rel = 'noopener';
    const thumb = el('span', 'routility-otw-thumb');
    thumb.dataset.thumbKey = item.thumbKey;
    inner.append(name, thumb);
    inner.append(detailRow(lt('RAP'), el('b', null, formatNumber(item.rap))));
    if (showing.value) inner.append(detailRow(lt('Value'), el('b', null, formatNumber(item.worth))));
    if (showing.usd && item.usd > 0) inner.append(detailRow(lt('Price'), el('b', null, formatCash(item.usd))));
    if (item.serial) {
      const serial = el('b');
      serial.append(serialText('#' + formatNumber(item.serial), item.name));
      inner.append(detailRow(lt('Serial'), serial));
    }
    box.append(inner);
    return box;
  }

  function robuxBox(robux) {
    const box = el('div', 'routility-otw-item routility-otw-robux');
    box.append(picture(file('classic/trade-robux.png'), 'routility-otw-rs'), el('b', null, formatNumber(robux)));
    box.append(el('span', 'routility-otw-fee', lt('{n} after tax', { n: formatNumber(afterTax(robux)) })));
    return box;
  }

  function side(title, offer) {
    const box = el('section', 'routility-otw-side');
    const head = el('div', 'routility-otw-head');
    const total = el('span', 'routility-otw-total');
    total.append(el('span', null, lt('Value') + ':'), picture(file('classic/trade-robux.png'), 'routility-otw-rs'), el('b', null, formatNumber(offer.rap)));
    if (showing.value) total.append(picture(file('logo.png'), 'routility-otw-logo'), el('b', 'routility-otw-worth', formatNumber(offer.worth)));
    if (showing.usd) total.append(el('b', 'routility-otw-usd', formatCash(offer.usd) + (offer.missing ? '+' : '')));
    head.append(el('h3', null, title), total);
    const grid = el('div', 'routility-otw-grid');
    const boxes = offer.items.map(itemBox);
    if (offer.robux > 0) boxes.push(robuxBox(offer.robux));
    while (boxes.length < SLOTS) boxes.push(itemBox(null));
    grid.append(...boxes);
    box.append(head, grid);
    return box;
  }

  function difference({ mine, theirs }) {
    const { pill, pillIcon, worthPill, markUnsure } = window.RoUtilityTrades;
    const line = el('div', 'routility-trade-diffs routility-otw-diff');
    const tip = (key, format, k) => lt(key, { give: format(mine[k]), get: format(theirs[k]) });
    line.append(pill(pillIcon('robux'), mine.rap, theirs.rap, formatNumber, tip('RAP: {give} vs {get}', formatNumber, 'rap')));
    if (showing.value) line.append(worthPill(mine.worth, theirs.worth, tip('Value: {give} vs {get}', formatNumber, 'worth')));
    if (showing.usd) line.append(markUnsure(pill(pillIcon('usd'), mine.usd, theirs.usd, formatCash, tip('Price: {give} vs {get}', formatCash, 'usd')), Number(mine.missing || 0) + Number(theirs.missing || 0)));
    return line;
  }

  function sentence(info) {
    const key = {
      Open: lt('Trade with {name} has been opened.'),
      Completed: lt('Trade with {name} was completed.'),
      Declined: lt('Trade with {name} was declined.'),
      Expired: lt('Trade with {name} has expired.'),
      Countered: lt('Trade with {name} was countered.'),
    }[info.status] || lt('Trade with {name} is no longer open.');
    const p = el('p', 'routility-otw-with');
    const user = info.theirs.user;
    for (const part of key.split(/(\{name\})/)) {
      if (part !== '{name}') { p.append(part); continue; }
      const a = el('a', null, user.displayName || user.name || '');
      a.href = `https://www.roblox.com/users/${user.id}/profile`;
      a.target = '_blank';
      a.rel = 'noopener';
      p.append(a);
    }
    return p;
  }

  async function warnings(mine, id, right) {
    const lost = await window.RoUtilityTrades.ownership(id);
    if (!lost || win !== mine) return;
    [lost.mine, lost.theirs].forEach((list, i) => {
      const keys = new Set(list.map(m => (m.bundle ? 'b' : '') + m.assetId));
      right.querySelectorAll('.routility-otw-side')[i].querySelectorAll('.routility-otw-item').forEach((box) => {
        if (!keys.has(box.querySelector('[data-thumb-key]')?.dataset.thumbKey)) return;
        box.classList.add('routility-otw-gone');
        const note = el('span', 'routility-otw-lost', lt('Not owned'));
        note.setAttribute('role', 'alert');
        box.querySelector('.routility-otw-inner').append(note);
      });
    });
  }

  const nativeButtons = () => [...document.querySelectorAll('.trades-list-detail .trade-buttons > button')].filter(b => !b.className.includes('routility'));

  async function actions(mine, id, foot) {
    for (let i = 0; i < 40 && win === mine; i++) {
      if (await window.RoUtilityTrades.selectedTradeId() === id && nativeButtons().length) break;
      await new Promise(r => setTimeout(r, 250));
    }
    if (win !== mine || await window.RoUtilityTrades.selectedTradeId() !== id || win !== mine) return;
    const list = nativeButtons();
    foot.replaceChildren(...list.map((native, i) => {
      const b = el('button', i === list.length - 1 ? 'routility-otw-gray' : 'routility-otw-blue', native.textContent.trim());
      b.type = 'button';
      b.disabled = native.disabled;
      b.addEventListener('click', async () => {
        const same = await window.RoUtilityTrades.selectedTradeId() === id;
        close();
        if (same && native.isConnected && !native.disabled) native.click();
      });
      return b;
    }));
  }

  async function pictures(mine, box, user) {
    const spots = [...box.querySelectorAll('[data-thumb-key]')];
    if (spots.length) {
      request({ type: 'getAssetThumbs', ids: [...new Set(spots.map(n => n.dataset.thumbKey))] }).then((thumbs) => {
        if (win !== mine || !thumbs) return;
        for (const n of spots) if (thumbs[n.dataset.thumbKey]) n.replaceChildren(picture(thumbs[n.dataset.thumbKey]));
      });
    }
    try {
      const r = await fetch(`https://thumbnails.roblox.com/v1/users/avatar-bust?userIds=${user.id}&size=150x150&format=Png`);
      const src = ((await r.json()).data || [])[0]?.imageUrl;
      if (win === mine && src) box.querySelector('.routility-otw-avatar').replaceChildren(picture(src));
    } catch {}
  }

  async function open(id, before) {
    close();
    const back = el('div', 'routility-modal-backdrop routility-injected routility-otw-back');
    const box = el('div', 'routility-otw');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.dataset.state = 'open';
    const title = el('h2', 'routility-otw-title', lt('Trade Request'));
    box.setAttribute('aria-label', title.textContent);
    const x = el('button', 'routility-otw-x');
    x.type = 'button';
    x.setAttribute('aria-label', lt('Close'));
    x.addEventListener('click', close);
    const body = el('div', 'routility-otw-body');
    body.append(el('p', 'routility-otw-wait', lt('Loading…')));
    box.append(title, x, body);
    back.append(box);
    back.addEventListener('mousedown', (e) => { if (e.target === back) close(); });
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        return close();
      }
      if (e.key !== 'Tab') return;
      const stops = [...box.querySelectorAll('a[href], button:not(:disabled)')];
      const at = stops.indexOf(document.activeElement);
      const end = e.shiftKey ? 0 : stops.length - 1;
      if (at !== -1 && at !== end) return;
      e.preventDefault();
      stops[e.shiftKey ? stops.length - 1 : 0].focus();
    };
    const mine = { back, before, onKey };
    win = mine;
    document.addEventListener('keydown', onKey, true);
    document.documentElement.classList.add('routility-modal-open');
    document.body.append(back);
    x.focus({ preventScroll: true });
    const info = await window.RoUtilityTrades.tradeInfo(id);
    if (win !== mine) return;
    if (!info) {
      body.replaceChildren(el('p', 'routility-otw-wait', lt('Couldn’t load this trade. Try again in a moment.')));
      return;
    }
    const left = el('div', 'routility-otw-left');
    left.append(el('span', 'routility-otw-avatar'), sentence(info));
    const until = new Date(info.expiration).getTime() - Date.now();
    if (info.status === 'Open' && until > 0) left.append(el('p', 'routility-otw-ends' + (until < 864e5 ? ' routility-otw-soon' : ''), lt('Expires {time}.', { time: window.RoUtilityTrades.relative(-until) })));
    const right = el('div', 'routility-otw-right');
    const done = info.status === 'Completed';
    const mid = el('div', 'routility-otw-mid');
    mid.append(el('span'));
    right.append(side(done ? lt('Items you gave') : lt('Items you will give'), info.mine), mid, side(done ? lt('Items you received') : lt('Items you will receive'), info.theirs), difference(info));
    const foot = el('div', 'routility-otw-foot');
    body.replaceChildren(left, right, foot);
    pictures(mine, box, info.theirs.user);
    if (info.status === 'Open') {
      warnings(mine, id, right);
      return actions(mine, id, foot);
    }
    const shut = el('button', 'routility-otw-gray', lt('Close'));
    shut.type = 'button';
    shut.addEventListener('click', close);
    foot.append(shut);
  }

  document.addEventListener('click', (e) => {
    if (!on || !e.isTrusted || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const row = e.target.closest?.('.trade-row');
    if (!row || e.target.closest('a, button')) return;
    const trade = window.RoUtilityTrades.rowTrade(row);
    if (trade) open(trade.id, e.detail ? null : row);
  });

  document.addEventListener('keydown', (e) => {
    if (!on || win || !e.isTrusted || e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
    if (!e.target.matches?.('.trade-row')) return;
    const trade = window.RoUtilityTrades.rowTrade(e.target);
    if (!trade) return;
    e.preventDefault();
    open(trade.id, e.target);
  });

  const apply = (s) => {
    on = s.classicSite === true && s.classicSite2020 !== true && s.oldTradeWindow === true;
    document.documentElement.classList.toggle('routility-old-trades', on);
    if (!on) close();
  };
  chrome.storage.local.get('routilitySettings', (st) => apply(st.routilitySettings || {}));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.routilitySettings) apply(changes.routilitySettings.newValue || {});
  });

  window.RoUtilityOldTrade = { close };
})();

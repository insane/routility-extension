(function () {
  'use strict';

  const { el, pageTitle, formatUSD, formatNumber, request, cashTile, itemValue, valueTag, shows, serialTag, afterTax, taxNote } = window.RoUtilityUI;
  const showing = shows('Ads');
  const { lt, ltn, LT } = window.RoUtilityI18n;
  const PATH = /^\/trade-ads\/?$/i;
  const MASS_PATH = /^\/mass-send\/?$/i;
  const SITE = 'https://routility.io';
  const STATE_LAYER = 'absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)] group-disabled/interactable:bg-none';
  const CHIP_ON = ['bg-inverse-surface-0', 'content-inverse-emphasis'];
  const CHIP_OFF = ['bg-shift-300', 'content-action-utility'];
  const TAG_NAME = { any: LT('Any'), demand: LT('Demand'), lowballs: LT('Lowballs'), rares: LT('Rares'), serials: LT('Special Serials'), rap: 'RAP', wishlist: LT('Wishlist'), robux: 'Robux', upgrade: LT('Upgrade'), downgrade: LT('Downgrade'), adds: LT('Adds'), projecteds: LT('Projecteds') };
  const TAG_TIP = { any: LT('Open to any offer'), demand: LT('Wants items with demand'), lowballs: LT('Takes offers below value, often for demand items'), rares: LT('Wants rare items'), serials: LT('Wants items with special serial numbers'), rap: LT('Wants RAP items (unvalued limiteds that trade at RAP)'), wishlist: LT('Wants items from their wishlist'), robux: LT('Wants Robux'), upgrade: LT('Wants fewer, bigger items'), downgrade: LT('Wants more, smaller items'), adds: LT('Wants adds on top'), projecteds: LT('Open to projected items') };
  const VIEWS = [['browse', LT('Browse')], ['favs', LT('Favorites')], ['post', LT('Post an Ad')], ['mine', LT('My Ads')]];
  const TIERS = [['all', LT('All')], ['top', LT('Top')], ['mid', LT('Mid')], ['low', LT('Low')]];
  const SORTS = [['newest', LT('Newest')], ['value-desc', LT('Highest Value')], ['value-asc', LT('Lowest Value')], ['usd-desc', LT('Highest Price')], ['usd-asc', LT('Lowest Price')], ['rap-desc', LT('Highest RAP')], ['rap-asc', LT('Lowest RAP')]];
  const TAGS = ['any', 'demand', 'lowballs', 'rares', 'serials', 'rap', 'wishlist', 'robux', 'upgrade', 'downgrade', 'adds', 'projecteds'];
  const DEMANDS = [['very_high_demand', LT('Very High')], ['high_demand', LT('High')], ['normal_demand', LT('Normal')], ['low_demand', LT('Low')], ['very_low_demand', LT('Very Low')]];
  const OFFERS = [['rares', LT('Rares')], ['particles', LT('Particles')], ['serials', LT('Special Serials')]];
  const WORDS = { 8: '8-Bit', bit: '', of: 'of', the: 'the', a: 'a', sfoth: 'SFOTH' };
  const FAVS_KEY = 'routilityAdFavorites';
  const FAVS_MAX = 200;
  const REASONS = [LT('Scam / bait trade'), LT('Fake items (doesn’t own)'), LT('Spam / advertising'), LT('Offensive content'), LT('Other')];

  let settings = {};
  let s = null;
  let favorites = [];

  function takeFavs(list) {
    favorites = (Array.isArray(list) ? list : []).filter(f => f && /^\d{1,20}$/.test(f.id)).slice(0, FAVS_MAX).map(f => ({ id: f.id, name: String(f.name || ''), face: String(f.face || '') }));
    if (!s || JSON.stringify(s.favs) === JSON.stringify(favorites)) return;
    s.favs = favorites;
    syncFavs();
  }

  function layer() {
    const d = el('div', STATE_LAYER);
    d.setAttribute('aria-hidden', 'true');
    return d;
  }

  function fbutton(label, variant, onClick, size) {
    const btn = el('button', 'foundation-web-button relative clip group/interactable focus-visible:outline-focus disabled:outline-none cursor-pointer flex items-center justify-center stroke-none padding-y-none select-none radius-medium text-label-medium padding-x-medium ' + (size || 'height-1000') + ' ' + (variant || 'bg-action-standard content-action-standard'));
    btn.type = 'button';
    btn.appendChild(layer());
    const text = el('span', 'padding-y-xsmall text-truncate-end text-no-wrap', label);
    btn.appendChild(text);
    btn.label = text;
    if (onClick) btn.addEventListener('click', onClick);
    return btn;
  }

  function linkButton(label, href, variant) {
    const a = el('a', 'foundation-web-button relative clip group/interactable cursor-pointer flex items-center justify-center stroke-none select-none radius-medium text-label-medium height-1000 padding-x-medium routility-ads-linkbtn ' + (variant || 'bg-action-emphasis content-action-emphasis'));
    a.href = href;
    if (/^https:\/\/routility\.io/.test(href)) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
    a.append(layer(), el('span', 'text-no-wrap', label));
    return a;
  }

  function finput(placeholder, opts = {}) {
    const field = el('div', 'foundation-web-input flex items-center width-full relative clip group/interactable stroke-standard bg-none height-1000 radius-medium padding-x-medium gap-x-small stroke-contrast-alpha focus-within:stroke-system-emphasis');
    const l = layer();
    l.classList.add('pointer-events-none');
    field.appendChild(l);
    const input = el('input', 'width-full min-width-0 padding-none bg-none stroke-none outline-none content-emphasis placeholder:content-muted [appearance:none] text-body-medium placeholder:text-body-medium');
    input.type = 'text';
    input.placeholder = placeholder;
    input.setAttribute('aria-label', placeholder);
    input.autocomplete = 'off';
    input.spellcheck = false;
    if (opts.max) input.maxLength = opts.max;
    if (opts.inputmode) input.inputMode = opts.inputmode;
    field.appendChild(input);
    field.input = input;
    return field;
  }

  function modalShell(title, extraClass) {
    const backdrop = el('div', 'routility-modal-backdrop routility-injected routility-cm-backdrop routility-ads-backdrop');
    const modal = el('div', 'routility-modal routility-cm-modal routility-ads-modal' + (extraClass ? ' ' + extraClass : ''));
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    const head = el('div', 'routility-modal-head');
    const closeBtn = el('button', 'routility-modal-icon routility-modal-close');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', lt('Close'));
    closeBtn.appendChild(el('span', 'icon icon-regular-x'));
    head.append(el('h2', 'routility-modal-title', title), closeBtn);
    const body = el('div', 'routility-modal-body routility-cm-body routility-ads-form');
    const foot = el('div', 'routility-cm-foot');
    modal.append(head, body, foot);
    backdrop.appendChild(modal);
    document.querySelector('.routility-ads-backdrop')?.remove();
    document.body.appendChild(backdrop);
    document.documentElement.classList.add('routility-modal-open');
    const opener = document.activeElement;
    const shut = () => {
      backdrop.remove();
      document.documentElement.classList.remove('routility-modal-open');
      document.removeEventListener('keydown', onKey, true);
      if (opener && opener !== document.body && opener.isConnected) opener.focus({ preventScroll: true });
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); shut(); return; }
      if (e.key !== 'Tab') return;
      const stops = [...modal.querySelectorAll('button, a[href], input')].filter(n => !n.disabled && n.offsetParent !== null);
      if (!stops.length) return;
      const first = stops[0];
      const last = stops[stops.length - 1];
      const at = document.activeElement;
      if (e.shiftKey ? at === first || !modal.contains(at) : at === last || !modal.contains(at)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    closeBtn.addEventListener('click', shut);
    backdrop.addEventListener('mousedown', (e) => { if (e.target === backdrop) shut(); });
    if (!document.hidden) modal.classList.add('routility-reveal');
    closeBtn.focus({ preventScroll: true });
    return { backdrop, modal, body, foot, shut };
  }

  function chip(label, on, onClick, count) {
    const b = el('button', 'foundation-web-button relative clip group/interactable focus-visible:outline-focus cursor-pointer flex items-center justify-center gap-xsmall stroke-none select-none radius-circle text-label-medium height-800 padding-x-medium routility-ads-chip');
    b.type = 'button';
    b.appendChild(layer());
    b.appendChild(el('span', 'text-no-wrap', label));
    if (count != null) b.appendChild(el('span', 'text-no-wrap routility-ads-chip-count', formatNumber(count)));
    b.classList.add(...(on ? CHIP_ON : CHIP_OFF));
    b.setAttribute('aria-pressed', String(on));
    b.addEventListener('click', onClick);
    return b;
  }

  function ago(ms) {
    const sec = Math.max(0, (Date.now() - ms) / 1000);
    if (sec < 60) return lt('just now');
    if (sec < 3600) return ltn(Math.floor(sec / 60), '{n}m ago', '{n}m ago');
    if (sec < 86400) return ltn(Math.floor(sec / 3600), '{n}h ago', '{n}h ago');
    return ltn(Math.floor(sec / 86400), '{n}d ago', '{n}d ago');
  }

  function myId() {
    return document.querySelector('meta[name="user-data"]')?.dataset.userid || '';
  }

  function usd(v) {
    return window.RoUtilityUI.formatCash(v);
  }

  function siteImg(src) {
    if (!src) return '';
    let u;
    try { u = new URL(src, SITE); } catch { return ''; }
    if (u.origin === SITE && u.pathname === '/api/imgproxy.png') {
      try {
        const inner = new URL(u.searchParams.get('url') || '');
        if (inner.protocol === 'https:' && /(^|\.)rbxcdn\.com$/.test(inner.hostname)) return inner.href;
      } catch {}
    }
    return u.protocol === 'https:' ? u.href : '';
  }

  function thumbImg(src, size) {
    src = siteImg(src);
    const box = el('span', 'thumbnail-2d-container routility-ads-thumb');
    box.style.width = box.style.height = size + 'px';
    if (src) {
      const img = el('img', 'routility-fade');
      img.alt = '';
      img.addEventListener('load', () => img.classList.add('routility-loaded'), { once: true });
      img.src = src;
      box.appendChild(img);
    }
    return box;
  }

  function shortUsd(v) {
    const { symbol } = window.RoUtilityUI.cash();
    const n = window.RoUtilityUI.toCash(v);
    if (n >= 1000) return symbol + compact(n);
    return symbol + (Number.isInteger(n) ? formatNumber(n) : n.toFixed(2));
  }

  function priceLabel(x) {
    const v = Number(x.usd);
    const box = el('span', 'routility-ads-item-value text-label-small');
    if (v > 0) box.textContent = shortUsd(v);
    else box.append(robuxIcon(), el('span', null, compact(Number(x.rap) || 0)));
    return box;
  }

  function adValue(x) {
    return s && s.byId ? itemValue(s.byId.get(String(x.asset_id || ''))) : 0;
  }

  function totals(usdTotal, rapTotal, valueTotal) {
    const line = el('span', 'routility-ads-total text-label-medium');
    if (showing.rap) {
      const part = el('span', 'routility-ads-total-part');
      part.append(robuxIcon(), el('span', 'content-emphasis', compact(rapTotal)));
      line.append(part);
    }
    if (showing.value && valueTotal > 0) line.append(valueTag(valueTotal, { short: true, className: 'routility-ads-total-part routility-ads-total-val content-emphasis', tip: false }));
    if (showing.usd) {
      const part = el('span', 'routility-ads-total-part');
      part.append(window.RoUtilityUI.usdIcon('routility-ads-usd-ic'), el('span', 'content-emphasis routility-ads-total-usd', usd(usdTotal)));
      line.append(part);
    }
    return line;
  }

  function isItem(x) {
    return !!x && typeof x === 'object' && x.type !== 'tag' && x.type !== 'text' && /^\d+$/.test(String(x.asset_id || ''));
  }

  function askedValue(x) {
    return x && typeof x === 'object' && String(x.asset_id || '').startsWith('value-') ? Number(x.value) || 0 : 0;
  }

  function askTile(value) {
    const box = el('span', 'thumbnail-2d-container routility-ads-ask');
    box.append(valueTag(value, { className: 'routility-ads-ask-amt', tip: false }), el('span', 'routility-ads-ask-word', lt('Value')));
    box.querySelector('.routility-val > span').textContent = value >= 1e6 ? String(Math.floor(value / 1e4) / 100) + 'M' : value >= 1e3 ? String(Math.floor(value / 100) / 10) + 'K' : formatNumber(value);
    box.dataset.rtTip = lt('Asks for {value} in value', { value: formatNumber(value) });
    return box;
  }

  function takeLimits(d) {
    if (!s || !d || typeof d !== 'object' || !('next_post_at' in d || 'daily_limit' in d)) return;
    s.limits = { posted: Number(d.posted_24h) || 0, daily: Number(d.daily_limit) || 0, next: Number(d.next_post_at) || 0 };
    clearInterval(s.limitTimer);
    paintLimits();
    if (waitLeft() > 0) s.limitTimer = setInterval(() => { paintLimits(); if (waitLeft() <= 0) clearInterval(s.limitTimer); }, 1000);
  }

  function waitLeft() {
    return s && s.limits && s.limits.next ? Math.max(0, Math.ceil(s.limits.next - Date.now() / 1000)) : 0;
  }

  function countdown(sec) {
    const h = Math.floor(sec / 3600);
    const two = n => String(n).padStart(2, '0');
    return (h ? h + ':' + two(Math.floor(sec / 60) % 60) : Math.floor(sec / 60)) + ':' + two(sec % 60);
  }

  function limitText() {
    if (!s.limits) return '';
    const parts = [];
    if (s.limits.daily > 0) parts.push(lt('{count} of {max} posts used in the last 24 hours', { count: formatNumber(s.limits.posted), max: formatNumber(s.limits.daily) }));
    if (waitLeft() > 0) parts.push(lt('Next post in {time}', { time: countdown(waitLeft()) }));
    return parts.join(', ');
  }

  function paintLimits() {
    const text = limitText();
    for (const n of s.root.querySelectorAll('.routility-ads-limits')) {
      if (n.textContent !== text) n.textContent = text;
      n.hidden = !text;
    }
    const waiting = waitLeft() > 0;
    for (const b of s.root.querySelectorAll('.routility-ads-repost')) b.disabled = waiting || !!b.busy;
    if (s.post && s.waiting !== waiting) s.post.refresh();
    s.waiting = waiting;
  }

  function handleOf(ad) {
    if (ad.show_as === 'discord' && ad.discord_username) return String(ad.discord_username);
    return String(ad.roblox_username || '');
  }

  function pill(text, extra) {
    return el('span', 'routility-ads-pill text-label-small bg-shift-300 content-emphasis' + (extra ? ' ' + extra : ''), text);
  }

  function entry(x) {
    if (!x || typeof x !== 'object') return null;
    if (x.type === 'tag') {
      const tag = String(x.tag || '');
      if (!Object.hasOwn(TAG_NAME, tag)) return tag ? pill(tag.replace(/[_-]+/g, ' '), 'routility-ads-tag') : null;
      const tile = el('span', 'thumbnail-2d-container routility-ads-tagtile');
      tile.dataset.rtTip = lt(TAG_NAME[tag]) + ', ' + lt(TAG_TIP[tag]);
      tile.setAttribute('role', 'img');
      tile.setAttribute('aria-label', lt(TAG_NAME[tag]));
      const img = el('img', 'routility-fade');
      img.alt = '';
      img.addEventListener('load', () => img.classList.add('routility-loaded'), { once: true });
      img.src = chrome.runtime.getURL(`assets/icons/tags/tag-${tag}.webp`);
      tile.appendChild(img);
      return tile;
    }
    if (x.type === 'text') return pill('“' + String(x.text || '').slice(0, 120) + '”', 'routility-ads-tag routility-ads-text');
    const id = String(x.asset_id || '');
    if (!id) return null;
    if (id.startsWith('usd-')) return cashItem('usd', Number(x.usd) || 0);
    if (id.startsWith('robux-')) return cashItem('robux', Number(x.robux) || 0);
    if (id.startsWith('value-')) return askedValue(x) > 0 ? askTile(askedValue(x)) : null;
    if (!/^\d+$/.test(id)) return pill(String(x.name || id).slice(0, 60), 'routility-ads-tag');
    const a = el('a', 'routility-ads-item');
    a.href = `https://www.roblox.com/catalog/${encodeURIComponent(id)}`;
    window.RoUtilityUI.itemTip(a, { name: x.name || lt('Item'), serial: x.serial, value: adValue(x) || 0, usd: Number(x.usd) || 0, rap: Number(x.rap) || 0 });
    const pic = thumbImg(x.thumb || '', 84);
    if (Number.isInteger(x.serial) && x.serial >= 0) pic.appendChild(serialTag(x.serial, x.name, 'routility-ads-serial text-label-small'));
    a.appendChild(pic);
    a.appendChild(priceLabel(x));
    return a;
  }

  function cashItem(kind, amount) {
    const box = el('span', 'routility-ads-item routility-ads-cash');
    const thumb = el('span', 'thumbnail-2d-container routility-ads-thumb');
    thumb.appendChild(cashTile(kind, amount));
    box.appendChild(thumb);
    return box;
  }

  function side(title, list, robux, usdTotal, rapTotal) {
    const box = el('div', 'routility-ads-side');
    const label = el('div', 'routility-ads-side-label');
    label.appendChild(el('span', 'text-label-medium content-muted routility-ads-side-title', title));
    if ((list || []).some(isItem) && (usdTotal > 0 || rapTotal > 0)) label.appendChild(totals(usdTotal || 0, rapTotal || 0, (list || []).filter(isItem).reduce((n, x) => n + (adValue(x) || (robux > 0 ? Number(x.rap) || 0 : 0)), 0) + (list || []).reduce((n, x) => n + askedValue(x), 0) + afterTax(robux)));
    box.appendChild(label);
    const row = el('div', 'routility-ads-items');
    for (const x of list || []) {
      const n = entry(x);
      if (n) row.appendChild(n);
    }
    if (robux > 0 && !(list || []).some(x => x && String(x.asset_id || '').startsWith('robux-'))) row.appendChild(cashItem('robux', robux));
    box.appendChild(row);
    return box;
  }

  function seriesName(id) {
    const name = id.split('_').map(w => WORDS[w] ?? w.charAt(0).toUpperCase() + w.slice(1)).filter(Boolean).join(' ');
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  function filtered() {
    return s.tier !== 'all' || !!s.q || s.own || Object.values(s.pick).some(x => x.size);
  }

  function clearFilters() {
    s.tier = 'all';
    s.q = '';
    s.own = false;
    for (const x of Object.values(s.pick)) x.clear();
    clearTimeout(s.pickTimer);
    if (s.search) s.search.input.value = '';
    s.page = 0;
    paintToolbar();
    load();
  }

  function pickMenu(title, kinds, sections) {
    const count = () => kinds.reduce((n, k) => n + s.pick[k].size, 0);
    const item = (kind, value, label, n) => ({
      label,
      count: n,
      on: () => s.pick[kind].has(value),
      toggle: () => {
        if (!s.pick[kind].delete(value)) s.pick[kind].add(value);
        wrap.refresh();
        s.page = 0;
        clearTimeout(s.pickTimer);
        s.pickTimer = setTimeout(load, 300);
      },
    });
    const wrap = menuButton(() => title + (count() ? ': ' + formatNumber(count()) : ''), () => sections(item), () => (count() ? { label: lt('Clear'), run: () => {
      for (const k of kinds) s.pick[k].clear();
      s.page = 0;
      paintToolbar();
      load();
    } } : null), true);
    const refresh = wrap.refresh;
    wrap.refresh = () => {
      refresh();
      wrap.btn.classList.remove(...CHIP_ON, ...CHIP_OFF);
      wrap.btn.classList.add(...(count() ? CHIP_ON : CHIP_OFF));
    };
    wrap.classList.add('routility-ads-filter');
    return wrap;
  }

  function seriesItems(kind, side, item) {
    const have = (s.menu && s.menu.series && s.menu.series[side]) || {};
    const ids = [...new Set([...Object.keys(have), ...s.pick[kind]])].filter(id => /^[a-z0-9_]{1,40}$/.test(id));
    return ids.sort((a, b) => (have[b] || 0) - (have[a] || 0)).map(id => item(kind, id, seriesName(id), have[id] || 0));
  }

  function buildPicks() {
    const n = (side, key) => (s.menu && s.menu[side] && Number.isFinite(Number(s.menu[side][key])) ? Number(s.menu[side][key]) : null);
    const offer = pickMenu(lt('Offering'), ['offerAny', 'offerSeries'], item => [
      { title: lt('Demand'), multi: true, items: DEMANDS.map(([k, label]) => item('offerAny', k, lt(label), n('offer', k))) },
      { title: lt('Items'), multi: true, items: OFFERS.map(([k, label]) => item('offerAny', k, lt(label), n('offer', k))) },
      { title: lt('Series'), multi: true, empty: lt('Nothing here right now'), items: seriesItems('offerSeries', 'offer', item) },
    ]);
    const want = pickMenu(lt('Looking For'), ['wantAny', 'wantTags', 'wantSeries'], item => [
      { title: lt('Demand'), multi: true, items: DEMANDS.map(([k, label]) => item('wantAny', k, lt(label), n('want', k))) },
      { title: lt('Tags'), multi: true, items: [...TAGS.map(k => item('wantTags', k, lt(TAG_NAME[k]))), item('wantTags', 'value', lt('Asks for value'))] },
      { title: lt('Series'), multi: true, empty: lt('Nothing here right now'), items: seriesItems('wantSeries', 'want', item) },
    ]);
    want.classList.add('routility-ads-filter-want');
    return [offer, want];
  }

  function saveFavs() {
    chrome.storage.local.set({ [FAVS_KEY]: s.favs });
  }

  function isFav(id) {
    return s.favs.some(f => f.id === id);
  }

  function toggleFav(who) {
    if (isFav(who.id)) s.favs = s.favs.filter(f => f.id !== who.id);
    else {
      if (s.favs.length >= FAVS_MAX) return notice(lt('You can have up to {n} favorites.', { n: formatNumber(FAVS_MAX) }), 'alert');
      s.favs = [who, ...s.favs];
    }
    saveFavs();
    syncFavs();
  }

  function syncFavs() {
    for (const b of s.root.querySelectorAll('.routility-ads-star')) b.paint();
    paintFavs();
  }

  function starButton(who) {
    const b = el('button', 'foundation-web-icon-button relative clip group/interactable focus-visible:outline-focus cursor-pointer flex items-center justify-center padding-none stroke-none select-none size-1000 radius-medium bg-action-standard content-action-standard routility-ads-more routility-ads-star');
    b.type = 'button';
    const icon = el('span', 'icon size-500');
    b.append(layer(), icon);
    b.paint = () => {
      const on = isFav(who.id);
      icon.className = 'icon size-500 ' + (on ? 'icon-filled-star' : 'icon-regular-star');
      b.classList.toggle('routility-ads-star-on', on);
      b.setAttribute('aria-pressed', String(on));
      const label = on ? lt('Remove from Favorites') : lt('Add to Favorites');
      b.setAttribute('aria-label', label);
      b.dataset.rtTip = label;
    };
    b.addEventListener('click', () => toggleFav(who));
    b.paint();
    return b;
  }

  function paintFavs() {
    const box = s.root.querySelector('.routility-ads-favs');
    if (!box) return;
    box.hidden = s.view !== 'favs' || !s.favs.length;
    if (box.hidden) return box.replaceChildren();
    box.replaceChildren(...s.favs.map((f) => {
      const row = el('span', 'routility-ads-fav bg-shift-200 radius-circle');
      const a = el('a', 'routility-ads-fav-who');
      a.href = `https://www.roblox.com/users/${encodeURIComponent(f.id)}/profile`;
      const face = thumbImg(f.face, 24);
      face.classList.add('routility-ads-face');
      a.append(face, el('span', 'text-label-medium content-emphasis text-truncate-end', f.name));
      const x = el('button', 'relative clip group/interactable focus-visible:outline-focus cursor-pointer stroke-none bg-none radius-circle content-muted routility-ads-fav-x');
      x.type = 'button';
      x.setAttribute('aria-label', lt('Remove from Favorites') + ', ' + f.name);
      x.dataset.rtTip = lt('Remove from Favorites');
      x.append(layer(), el('span', 'icon icon-regular-x size-400'));
      x.addEventListener('click', () => { toggleFav(f); s.page = 0; load(); });
      row.append(a, x);
      return row;
    }));
  }

  function noFavs() {
    return empty(lt('No favorites yet'), lt('Press the star on an ad to add who posted it. Their ads show up here.'), fbutton(lt('Browse'), 'bg-action-emphasis content-action-emphasis', () => go('browse')));
  }

  function adCard(ad) {
    const robloxId = String(ad.roblox_id || '');
    const mine = (robloxId && robloxId === myId()) || s.view === 'mine';
    const card = el('article', 'routility-ads-card bg-surface-100 radius-large');
    const head = el('div', 'routility-ads-head');
    const who = el('a', 'routility-ads-who');
    if (robloxId) who.href = `https://www.roblox.com/users/${encodeURIComponent(robloxId)}/profile`;
    const face = thumbImg(ad.poster_avatar || '', 40);
    face.classList.add('routility-ads-face');
    if (/^\d+$/.test(robloxId) && face.firstChild) face.firstChild.dataset.rtFace = robloxId;
    const names = el('span', 'routility-ads-names');
    const created = Number(ad.created_at) * 1000;
    const handle = handleOf(ad);
    const sub = el('span', 'routility-ads-byline text-body-small content-muted');
    if (handle) sub.appendChild(el('span', 'text-truncate-end', '@' + handle));
    if (created) sub.appendChild(el('span', 'text-no-wrap', s.view === 'mine' ? lt('posted {time}', { time: ago(created) }) : ago(created)));
    names.append(el('span', 'text-title-medium content-emphasis text-truncate-end', ad.poster_name || ad.roblox_username || lt('Trader')), sub);
    who.append(face, names);
    const acts = el('div', 'routility-ads-acts');
    if (mine) {
      if (ad.showing === false) {
        const edit = fbutton(lt('Edit'), 'bg-action-standard content-action-standard', () => editAd(ad));
        const again = fbutton(lt('Repost'), 'bg-action-emphasis content-action-emphasis', () => {
          if (again.disabled) return;
          again.busy = again.disabled = true;
          again.label.textContent = lt('Reposting');
          repostAd(ad).finally(() => { if (again.isConnected) { again.busy = false; again.label.textContent = lt('Repost'); again.disabled = waitLeft() > 0; } });
        });
        again.classList.add('routility-ads-repost');
        again.disabled = waitLeft() > 0;
        acts.append(again, edit);
      }
      const del = fbutton(lt('Delete'), 'bg-action-standard content-action-standard', () => {
        if (del.disabled) return;
        if (!del.armed) {
          del.armed = true;
          del.label.textContent = lt('Confirm Delete');
          del.timer = setTimeout(() => { del.armed = false; del.label.textContent = lt('Delete'); }, 4000);
          return;
        }
        clearTimeout(del.timer);
        del.disabled = true;
        del.label.textContent = lt('Deleting');
        removeAd(ad, card).finally(() => { if (del.isConnected) { del.disabled = false; del.armed = false; del.label.textContent = lt('Delete'); } });
      });
      acts.appendChild(del);
    } else {
      if (robloxId) acts.appendChild(linkButton(lt('Send Trade'), `https://www.roblox.com/users/${encodeURIComponent(robloxId)}/trade`));
      if (/^\d+$/.test(robloxId)) acts.appendChild(starButton({ id: robloxId, name: String(ad.roblox_username || ad.poster_name || lt('Trader')).slice(0, 60), face: siteImg(ad.poster_avatar || '') }));
      const more = el('button', 'foundation-web-icon-button relative clip group/interactable focus-visible:outline-focus cursor-pointer flex items-center justify-center padding-none stroke-none select-none size-1000 radius-medium bg-action-standard content-action-standard routility-ads-more');
      more.type = 'button';
      more.setAttribute('aria-label', lt('More'));
      more.setAttribute('aria-haspopup', 'menu');
      more.setAttribute('aria-expanded', 'false');
      more.append(layer(), el('span', 'icon icon-filled-three-dots-horizontal size-500'));
      more.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); openAdMenu(more, ad, card); });
      acts.appendChild(more);
    }
    head.append(who, acts);
    card.appendChild(head);
    const body = el('div', 'routility-ads-body');
    body.appendChild(side(lt('Offering'), ad.offering, Number(ad.offering_robux) || 0, Number(ad.offering_usd) || 0, Number(ad.offering_rap) || 0));
    const swap = el('span', 'routility-ads-swap bg-shift-200 content-muted');
    swap.setAttribute('aria-hidden', 'true');
    swap.appendChild(el('span', 'icon routility-calc-icon routility-calc-icon-swap'));
    body.appendChild(swap);
    body.appendChild(side(lt('Looking For'), ad.looking_for, Number(ad.looking_robux) || 0, Number(ad.looking_usd) || 0, Number(ad.looking_rap) || 0));
    card.appendChild(body);
    if (ad.note) card.appendChild(el('p', 'routility-ads-note text-body-medium content-default', String(ad.note)));
    return card;
  }

  let adMenu = null;

  function closeAdMenu() {
    if (!adMenu) return;
    const m = adMenu;
    adMenu = null;
    document.removeEventListener('mousedown', m.outside, true);
    document.removeEventListener('keydown', m.key, true);
    m.untrack?.();
    m.pop.remove();
    m.btn.setAttribute('aria-expanded', 'false');
  }

  function openAdMenu(btn, ad, card) {
    if (adMenu && adMenu.btn === btn) return closeAdMenu();
    closeAdMenu();
    const pop = el('div', 'foundation-web-portal-zindex routility-injected routility-ads-menu');
    const menu = el('div', 'foundation-web-menu bg-surface-100 stroke-standard stroke-default shadow-transient-high radius-large');
    menu.setAttribute('role', 'menu');
    const group = el('div', 'padding-small');
    group.setAttribute('role', 'group');
    const item = el('button', 'relative clip group/interactable focus-visible:outline-focus foundation-web-menu-item flex items-center content-default cursor-pointer stroke-none bg-none text-align-x-left width-full text-body-medium padding-x-medium padding-y-small gap-x-medium radius-medium');
    item.type = 'button';
    item.setAttribute('role', 'menuitem');
    item.append(layer(), el('span', 'grow-0 shrink-0 basis-auto icon icon-regular-person size-[var(--icon-size-medium)]'), el('span', 'foundation-web-menu-item-title text-no-wrap content-emphasis', lt('Contact')));
    item.addEventListener('click', (e) => { e.preventDefault(); closeAdMenu(); btn.focus({ preventScroll: true }); openContact(ad, card); });
    group.appendChild(item);
    menu.appendChild(group);
    pop.appendChild(menu);
    document.body.appendChild(pop);
    const place = () => {
      const r = btn.getBoundingClientRect();
      pop.style.left = Math.round(Math.max(8, Math.min(document.documentElement.clientWidth - pop.offsetWidth - 8, r.right - pop.offsetWidth))) + 'px';
      pop.style.top = window.RoUtilityUI.dropTop(r, pop);
    };
    place();
    btn.setAttribute('aria-expanded', 'true');
    const outside = (e) => { if (!pop.contains(e.target) && !btn.contains(e.target)) closeAdMenu(); };
    const key = (e) => { if (e.key === 'Escape') { closeAdMenu(); btn.focus({ preventScroll: true }); } };
    document.addEventListener('mousedown', outside, true);
    document.addEventListener('keydown', key, true);
    adMenu = { pop, btn, outside, key };
    adMenu.untrack = window.RoUtilityUI.trackPopover(pop, btn, place, closeAdMenu);
    item.focus({ preventScroll: true });
  }

  function copyRow(label, value) {
    const row = el('div', 'routility-ads-contact-row radius-medium');
    const text = el('div', 'routility-ads-contact-text');
    text.append(el('span', 'text-body-small content-muted', label), el('span', 'text-title-medium content-emphasis text-truncate-end', value));
    const copy = fbutton(lt('Copy'), 'bg-action-standard content-action-standard', async () => {
      try {
        await navigator.clipboard.writeText(value);
        copy.label.textContent = lt('Copied');
      } catch {
        copy.label.textContent = lt('Couldn’t copy');
      }
      clearTimeout(copy.timer);
      copy.timer = setTimeout(() => { copy.label.textContent = lt('Copy'); }, 1500);
    }, 'height-800');
    row.append(text, copy);
    return row;
  }

  function openContact(ad, card) {
    const name = ad.poster_name || ad.roblox_username || lt('Trader');
    const m = modalShell(lt('Trade with {name}', { name }), 'routility-ads-contact-modal');
    const robloxId = String(ad.roblox_id || '');
    if (ad.discord_username) m.body.appendChild(copyRow('Discord', '@' + ad.discord_username));
    if (ad.roblox_username) m.body.appendChild(copyRow('Roblox', String(ad.roblox_username)));
    if (robloxId) {
      const send = linkButton(lt('Send Trade'), `https://www.roblox.com/users/${encodeURIComponent(robloxId)}/trade`);
      send.classList.add('routility-ads-contact-btn');
      m.body.appendChild(send);
    }
    if (/^\d{5,22}$/.test(String(ad.discord_user_id || ''))) {
      const dm = linkButton(lt('Message on Discord'), `https://discord.com/users/${ad.discord_user_id}`, 'bg-action-standard content-action-standard');
      dm.target = '_blank';
      dm.rel = 'noopener';
      dm.classList.add('routility-ads-contact-btn');
      m.body.appendChild(dm);
    }
    m.foot.classList.add('routility-ads-contact-foot');
    if (robloxId) {
      const inv = el('a', 'text-body-medium content-default routility-ads-contact-link', lt('See inventory'));
      inv.href = `https://www.roblox.com/users/${encodeURIComponent(robloxId)}/inventory`;
      m.foot.appendChild(inv);
    } else m.foot.appendChild(el('span'));
    const rep = el('button', 'text-body-medium content-muted routility-ads-contact-report', lt('Report this ad'));
    rep.type = 'button';
    rep.addEventListener('click', () => { m.shut(); openReport(ad, card); });
    m.foot.appendChild(rep);
  }

  function skeletonCard() {
    const card = el('div', 'routility-ads-card routility-ads-card-sk bg-surface-100 radius-large');
    const head = el('div', 'routility-ads-head');
    head.append(el('span', 'routility-sk routility-sk-circle routility-ads-sk-face'), el('span', 'routility-sk routility-ads-sk-line'), el('span', 'routility-sk routility-ads-sk-btn'), el('span', 'routility-sk routility-ads-sk-btn'));
    const body = el('div', 'routility-ads-body');
    const side = (n) => {
      const box = el('div', 'routility-ads-side');
      const row = el('div', 'routility-ads-items');
      for (let j = 0; j < n; j++) row.appendChild(el('span', 'routility-sk routility-ads-sk-item'));
      box.append(el('span', 'routility-sk routility-ads-sk-label'), row);
      return box;
    };
    body.append(side(3), el('span', 'routility-sk routility-sk-circle routility-ads-sk-swap'), side(2));
    card.append(head, body);
    return card;
  }

  function notice(text, kind) {
    const box = s && s.root.querySelector('.routility-ads-notice');
    if (!box) return;
    clearTimeout(s.noticeTimer);
    box.textContent = text || '';
    box.hidden = !text;
    box.className = 'routility-ads-notice text-body-medium radius-medium' + (kind ? ' routility-ads-notice-' + kind : '');
    if (kind === 'success') s.noticeTimer = setTimeout(() => notice(''), 5000);
  }

  function writeError(res, fallback) {
    if (res && res.data && res.data.code === 'discord_required') return lt('Link your Discord on routility.io to add USD to an ad.');
    if (res && res.data && res.data.error) return String(res.data.error);
    if (res && res.status === 401) return lt('Sign in on routility.io');
    return res && res.status === 429 ? lt('You’ve posted a lot of ads. Try again later.') : fallback;
  }

  async function repostAd(ad) {
    const res = await request({ type: 'tradeAdsWrite', action: 'repost', id: String(ad.id) }, () => true);
    if (!s) return;
    takeLimits(res && res.data);
    if (res && res.status >= 200 && res.status < 300 && !(res.data && res.data.ok === false)) {
      notice(lt('Your ad is showing again.'), 'success');
      if (s.view === 'mine') await load();
      return;
    }
    notice(writeError(res, lt('Couldn’t repost your ad. Try again.')), 'alert');
  }

  function editAd(ad) {
    go('post');
    s.post.edit(ad);
    window.scrollTo(0, 0);
  }

  async function removeAd(ad, card) {
    const res = await request({ type: 'tradeAdsWrite', action: 'delete', id: String(ad.id) }, () => true);
    if (res && res.status >= 200 && res.status < 300) {
      if (card.isConnected) {
        card.remove();
        if (s.view === 'mine') {
          s.mine = (s.mine || []).filter(x => x !== ad);
          s.total = s.mine.filter(x => x.showing !== false).length;
          paintMine();
        } else s.total = Math.max(0, (s.total || 0) - 1);
        paintCount();
      }
      return notice(lt('Your ad was deleted.'), 'success');
    }
    notice((res && res.data && res.data.error) || lt('Couldn’t delete that ad. Try again.'), 'alert');
  }

  function empty(title, sub, action) {
    const box = el('div', 'routility-ads-empty bg-surface-100 radius-large');
    box.append(el('div', 'text-title-large content-emphasis', title), el('div', 'text-body-medium content-muted', sub));
    if (action) box.appendChild(action);
    return box;
  }

  function paintMine() {
    const list = s.root.querySelector('.routility-ads-list');
    if (!s.mine.length) return list.replaceChildren(noAds());
    const older = s.mine.filter(x => x.showing === false);
    list.replaceChildren(...s.mine.filter(x => x.showing !== false).map(adCard));
    if (!older.length) return;
    const head = el('div', 'routility-ads-older');
    head.append(el('h2', 'text-heading-small content-emphasis margin-none', lt('Older')), el('span', 'text-body-medium content-muted', lt('These are over 7 days old, so nobody sees them in Browse. Repost one to show it again.')));
    list.append(head, ...older.map(adCard));
  }

  function noAds() {
    return empty(lt('No active trade ads'), lt('You haven’t posted anything yet. Ads show for 7 days, then you can repost them.'), fbutton(lt('Post a Trade Ad'), 'bg-action-emphasis content-action-emphasis', () => go('post')));
  }

  async function load() {
    const job = (s.job || 0) + 1;
    s.job = job;
    const list = s.root.querySelector('.routility-ads-list');
    const pagerBox = s.root.querySelector('.routility-ads-pager');
    pagerBox.textContent = '';
    s.total = null;
    s.signIn = false;
    paintCount();
    paintFavs();
    clearTimeout(s.pickTimer);
    if (s.view === 'favs' && !s.favs.length) return list.replaceChildren(noFavs());
    list.replaceChildren(skeletonCard(), skeletonCard(), skeletonCard(), skeletonCard());
    const res = await request({ type: 'tradeAdsList', params: { mine: s.view === 'mine', page: s.page, tier: s.tier, sort: s.sort, q: s.q, own: s.own, players: s.view === 'favs' ? s.favs.map(f => f.id) : [], ...Object.fromEntries(Object.entries(s.pick).map(([k, v]) => [k, [...v]])) } }, r => r && r.status !== 0);
    if (!s || s.job !== job) return;
    if (s.view === 'mine' && res && (res.status === 401 || res.status === 403)) {
      s.signIn = true;
      return list.replaceChildren(empty(lt('Sign in on routility.io'), lt('Your ads are tied to your routility.io account. Sign in there, then come back.'), linkButton(lt('Open routility.io'), SITE + '/trade-ads/mine')));
    }
    if (s.own && res && (res.status === 401 || res.status === 403)) {
      s.signIn = true;
      return list.replaceChildren(empty(lt('Sign in on routility.io'), lt('To find ads that want your items, sign in there, then come back.'), linkButton(lt('Open routility.io'), SITE + '/trade-ads')));
    }
    if (!res || res.status !== 200 || !res.data || !Array.isArray(res.data.ads)) return list.replaceChildren(empty(lt('Couldn’t load trade ads'), lt('Refresh the page to try again.')));
    const ads = res.data.ads;
    if (res.data.counts && typeof res.data.counts === 'object') {
      s.counts = s.view === 'favs' ? null : res.data.counts;
      s.menu = { offer: res.data.offer_counts, want: res.data.want_counts, series: res.data.series_counts };
      paintToolbar();
    }
    if (s.view === 'mine') {
      s.mine = ads;
      s.total = ads.filter(x => x.showing !== false).length;
      paintCount();
      paintMine();
      return takeLimits(res.data);
    }
    s.total = Number(res.data.total) || ads.length;
    paintCount();
    if (!ads.length) return list.replaceChildren(empty(lt('No trade ads found'), filtered() ? lt('Try another search or fewer filters.') : s.view === 'favs' ? lt('None of your favorites have an ad up right now.') : lt('Be the first to post one.')));
    list.replaceChildren(...ads.map(adCard));
    if (s.page === 0) s.pageSize = ads.length;
    const total = Number(res.data.total) || 0;
    const pages = s.pageSize ? Math.max(1, Math.ceil(total / s.pageSize)) : 1;
    if (pages > 1) {
      const ul = el('ul', 'pager');
      const go = (d) => { s.page += d; load(); window.scrollTo(0, 0); };
      ul.appendChild(window.RoUtilityFriends.pagerButton('prev', s.page <= 0, () => go(-1)));
      const cur = el('li', 'pager-cur');
      cur.appendChild(el('span', null, formatNumber(s.page + 1)));
      ul.appendChild(cur);
      ul.appendChild(window.RoUtilityFriends.pagerButton('next', s.page >= pages - 1, () => go(1)));
      pagerBox.appendChild(ul);
    }
  }

  function routilityMe() {
    return request({ type: 'routilityMe' }, r => r && r.status !== 0).then(r => (r && r.user) || null);
  }

  async function myCollectibles() {
    const inv = await window.RoUtilityUI.collectibles(myId(), { pages: 20 });
    if (inv.status === 'private') return { hidden: true, items: [] };
    if (inv.status !== 'ok') return { hidden: false, items: [], failed: true };
    await s?.itemsJob;
    const lookup = window.RoUtilityUI.catalogFor(s ? s.items : []);
    const out = [];
    for (const x of inv.items) {
      const item = x.bundle ? lookup(x) : null;
      if (x.bundle && !item) continue;
      out.push({ uaid: x.key, assetId: item ? String(item.id) : x.targetId, name: (item && item.name) || x.name, serial: x.serial || null, onHold: x.onHold });
    }
    return { hidden: false, items: out, failed: !inv.complete && !out.length };
  }

  function itemInfo(assetId, fallbackName) {
    return s.byId.get(String(assetId)) || { id: String(assetId), name: fallbackName || lt('Item {id}', { id: assetId }), usd: 0, rap: 0, thumb: '' };
  }

  function compact(n) {
    const v = Number(n) || 0;
    if (v >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
    if (v >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    return String(Math.round(v));
  }

  function tagImg(tag) {
    const img = el('img', 'routility-fade');
    img.alt = lt(TAG_NAME[tag]);
    img.addEventListener('load', () => img.classList.add('routility-loaded'), { once: true });
    img.src = chrome.runtime.getURL(`assets/icons/tags/tag-${tag}.webp`);
    return img;
  }

  function robuxIcon() {
    return el('span', 'icon-robux-16x16 routility-ads-rbx');
  }

  function entryUsd(e) {
    if (e.kind === 'item') return itemInfo(e.assetId).usd || 0;
    if (e.kind === 'usd') return e.amount;
    if (e.kind === 'robux') return e.amount * window.RoUtilityUI.robuxRate(settings);
    return 0;
  }

  function itemCard(it, opts) {
    const card = el('div', 'list-item item-card routility-calc-card routility-ads-card' + (opts.picked ? ' routility-ads-card-on' : ''));
    const b = el('button', 'item-card-container relative clip group/interactable cursor-pointer routility-calc-card-btn');
    b.type = 'button';
    b.disabled = !!opts.disabled;
    b.setAttribute('aria-pressed', String(!!opts.picked));
    const thumbBox = el('div', 'item-card-thumb-container');
    const thumb = el('span', 'thumbnail-2d-container item-card-thumb');
    if (it.thumb) {
      const img = el('img', 'routility-fade');
      img.alt = '';
      img.loading = 'lazy';
      img.addEventListener('load', () => img.classList.add('routility-loaded'), { once: true });
      img.src = it.thumb;
      thumb.appendChild(img);
    }
    thumbBox.appendChild(thumb);
    if (opts.onHold || window.RoUtilityUI.hasTags(it)) {
      const tags = el('span', 'routility-calc-tags');
      tags.append(...window.RoUtilityUI.tagIcons(it, opts.onHold));
      thumbBox.appendChild(tags);
    }
    if (opts.serial) thumbBox.appendChild(serialTag(opts.serial, it.name, 'routility-calc-serial text-label-small'));
    const cap = el('div', 'item-card-caption');
    cap.appendChild(el('div', 'item-card-name text-overflow', it.name));
    const rap = el('div', 'text-overflow item-card-price routility-calc-price');
    rap.append(el('span', 'icon-robux-16x16'), el('span', 'text-robux-tile', formatNumber(it.rap || 0)));
    cap.appendChild(rap);
    if (showing.value) {
      const worth = el('div', 'text-overflow item-card-price routility-calc-price');
      worth.appendChild(valueTag(itemValue(it) || it.rap || 0, { textClass: 'text-robux-tile', tip: false }));
      worth.dataset.rtTip = itemValue(it) ? lt('Value: {value}', { value: formatNumber(itemValue(it)) }) : lt('Not valued yet, so this is its RAP');
      cap.appendChild(worth);
    }
    const price = el('div', 'text-overflow item-card-price routility-calc-price');
    price.append(window.RoUtilityUI.usdIcon('routility-logo'), el('span', 'text-robux-tile', it.usd ? usd(it.usd) : lt('No price')));
    cap.appendChild(price);
    b.append(thumbBox, cap);
    if (opts.onHold) {
      b.dataset.rtTip = lt('On hold, can’t be traded yet');
      card.dataset.hold = '1';
    }
    card.dataset.key = opts.key || '';
    b.addEventListener('click', opts.onClick);
    card.appendChild(b);
    let qty = null;
    let minus = null;
    card.setCount = (count, lock) => {
      if (count > 1) {
        if (!qty) {
          qty = el('span', 'routility-ads-qty text-label-small');
          thumbBox.appendChild(qty);
        }
        qty.textContent = '×' + count;
      } else if (qty) {
        qty.remove();
        qty = null;
      }
      if (!opts.onMinus) return;
      if (count > 0) {
        if (!minus) {
          minus = el('button', 'routility-ads-minus');
          minus.type = 'button';
          minus.textContent = '−';
          minus.setAttribute('aria-label', lt('Remove one'));
          minus.dataset.rtTip = lt('Remove one');
          minus.addEventListener('click', (e) => {
            e.stopPropagation();
            opts.onMinus();
          });
          card.appendChild(minus);
        }
        minus.disabled = !!lock;
      } else if (minus) {
        const held = document.activeElement === minus;
        minus.remove();
        minus = null;
        if (held) b.focus({ preventScroll: true });
      }
    };
    card.setCount(opts.count || 0, opts.lockMinus);
    return card;
  }

  function syncCards(grid, isOn, full, busy) {
    for (const card of grid.querySelectorAll('.routility-ads-card')) {
      const on = isOn(card.dataset.key);
      card.classList.toggle('routility-ads-card-on', on);
      const b = card.querySelector('button');
      b.setAttribute('aria-pressed', String(on));
      b.disabled = !!busy || card.dataset.hold === '1' || (!on && full);
    }
  }

  function syncCounts(grid, countOf, full, busy) {
    for (const card of grid.querySelectorAll('.routility-ads-card')) {
      const count = countOf(card.dataset.key);
      card.classList.toggle('routility-ads-card-on', count > 0);
      const b = card.querySelector('button');
      b.setAttribute('aria-pressed', String(count > 0));
      b.disabled = !!busy || full;
      card.setCount(count, busy);
    }
  }

  function itemsNote(retry) {
    const box = el('div', 'routility-ads-grid-note routility-ads-grid-retry text-body-small content-muted');
    box.append(el('span', null, lt('Couldn’t load your items right now.')), fbutton(lt('Try Again'), 'bg-action-standard content-action-standard', retry, 'height-800'));
    return box;
  }

  function skTile() {
    const t = el('div', 'routility-ads-sk-card');
    t.setAttribute('aria-hidden', 'true');
    t.append(el('span', 'routility-sk routility-ads-sk-thumb'), el('span', 'routility-sk routility-ads-sk-line routility-ads-sk-name'), el('span', 'routility-sk routility-ads-sk-line routility-ads-sk-rap'));
    if (showing.value) t.appendChild(el('span', 'routility-sk routility-ads-sk-line routility-ads-sk-val'));
    t.appendChild(el('span', 'routility-sk routility-ads-sk-line routility-ads-sk-usd'));
    return t;
  }

  function slotView(e, onRemove, opts = {}) {
    const b = el('button', 'routility-ads-slot relative clip group/interactable cursor-pointer' + (e ? ' routility-ads-slot-full' : ''));
    b.type = 'button';
    b.appendChild(layer());
    if (!e) {
      b.appendChild(el('span', 'routility-ads-slot-plus', '+'));
      b.setAttribute('aria-label', lt('Empty slot'));
      return b;
    }
    b.dataset.rtTip = lt('Click to remove');
    if (e.kind === 'item') {
      const it = itemInfo(e.assetId);
      if (it.thumb) {
        const img = el('img', 'routility-fade');
        img.alt = it.name;
        img.addEventListener('load', () => img.classList.add('routility-loaded'), { once: true });
        img.src = it.thumb;
        b.appendChild(img);
      }
      if (opts.cap !== false) b.appendChild(el('span', 'routility-ads-slot-cap text-label-small', it.usd ? usd(it.usd) : compact(it.rap)));
    } else if (e.kind === 'tag') {
      b.classList.add('routility-ads-slot-tag');
      b.appendChild(tagImg(e.tag));
    } else if (e.kind === 'usd' || e.kind === 'robux') {
      b.appendChild(cashTile(e.kind, e.amount));
    } else if (e.kind === 'value') {
      b.appendChild(askTile(e.amount));
    }
    b.addEventListener('click', onRemove);
    return b;
  }

  const CASH = new Set(['usd', 'robux']);
  const goods = (list) => list.filter(e => !CASH.has(e.kind));

  function fillSlots(box, list, onRemove, onEmpty, opts) {
    const items = goods(list);
    const cash = list.filter(e => CASH.has(e.kind));
    const views = Array.from({ length: 4 }, (_, i) => {
      const e = items[i];
      const b = slotView(e, () => onRemove(e), opts);
      if (!e) b.addEventListener('click', () => onEmpty('item', b));
      return b;
    });
    const cashViews = opts && opts.noCash ? [] : cash.length ? cash.map(e => slotView(e, () => onRemove(e), opts)) : [slotView(null, () => {}, opts)];
    cashViews.forEach((b) => {
      b.classList.add('routility-ads-slot-cash');
      if (!b.classList.contains('routility-ads-slot-full')) {
        b.querySelector('.routility-ads-slot-plus')?.remove();
        b.appendChild(robuxIcon());
        b.setAttribute('aria-label', lt('Robux slot'));
        b.dataset.rtTip = lt('Robux go here, so all 4 slots stay free for items');
        b.addEventListener('click', () => onEmpty('cash', b));
      }
    });
    box.style.gridTemplateColumns = `repeat(${4 + cashViews.length}, minmax(0, 1fr))`;
    box.replaceChildren(...views, ...cashViews);
    return items.length;
  }

  function buildPost() {
    const st = { off: [], look: [], unit: { off: 'usd', look: 'usd' }, note: '', showAs: 'roblox', mine: null, user: undefined, sending: false, edit: null };
    const root = el('div', 'routility-ads-post');
    const form = el('div', 'routility-ads-form-grid');
    const sides = {};

    const makeSide = (key, title) => {
      const panel = el('section', 'routility-ads-panel bg-surface-100 radius-large');
      const head = el('div', 'routility-ads-panel-head');
      const count = el('span', 'text-body-small content-muted');
      head.append(el('h2', 'text-heading-small content-emphasis margin-none', title), count);
      const slots = el('div', 'routility-ads-slots');
      const amountRow = el('div', 'routility-ads-amount');
      const unit = el('div', 'routility-ads-unit radius-circle bg-shift-200');
      const money = window.RoUtilityUI.cash();
      const uUsd = el('button', 'routility-ads-unit-btn radius-circle', money.symbol);
      uUsd.type = 'button';
      uUsd.setAttribute('aria-label', money.code);
      const uRbx = el('button', 'routility-ads-unit-btn radius-circle');
      uRbx.type = 'button';
      uRbx.setAttribute('aria-label', 'Robux');
      uRbx.appendChild(robuxIcon());
      unit.append(uUsd, uRbx);
      let uVal = null;
      if (key === 'look') {
        uVal = el('button', 'routility-ads-unit-btn radius-circle');
        uVal.type = 'button';
        uVal.setAttribute('aria-label', lt('Value'));
        uVal.dataset.rtTip = lt('Ask for an amount of value');
        const logo = el('img', 'routility-val-logo');
        logo.src = chrome.runtime.getURL('assets/icons/logo.png');
        logo.alt = '';
        uVal.appendChild(logo);
        unit.appendChild(uVal);
      }
      const amount = finput(lt('{currency} amount', { currency: money.code }), { inputmode: 'decimal', max: 12 });
      const add = fbutton(lt('Add {currency}', { currency: money.code }), 'bg-action-standard content-action-standard');
      amountRow.append(unit, amount, add);
      const tags = key === 'look' ? el('div', 'routility-ads-tagpick') : null;
      const search = finput(key === 'off' ? lt('Search your inventory') : lt('Search all limiteds'));
      const grid = el('div', 'routility-ads-grid');
      panel.append(head, slots, amountRow);
      if (tags) panel.appendChild(tags);
      panel.append(search, grid);
      const side = { key, panel, count, slots, uUsd, uRbx, amount, add, tags, search, grid };
      const setUnit = (u) => {
        st.unit[key] = u;
        uUsd.classList.toggle('routility-ads-unit-on', u === 'usd');
        uRbx.classList.toggle('routility-ads-unit-on', u === 'robux');
        if (uVal) uVal.classList.toggle('routility-ads-unit-on', u === 'value');
        amount.input.value = '';
        amount.input.inputMode = u === 'value' ? 'text' : 'decimal';
        amount.input.placeholder = u === 'usd' ? lt('{currency} amount', { currency: money.code }) : u === 'value' ? lt('Value amount, like 570K') : lt('Robux amount');
        amount.input.setAttribute('aria-label', amount.input.placeholder);
        add.label.textContent = u === 'usd' ? lt('Add {currency}', { currency: money.code }) : u === 'value' ? lt('Add Value') : lt('Add Robux');
      };
      uUsd.addEventListener('click', () => setUnit('usd'));
      uRbx.addEventListener('click', () => setUnit('robux'));
      if (uVal) uVal.addEventListener('click', () => setUnit('value'));
      setUnit('usd');
      amount.input.addEventListener('input', () => {
        amount.input.value = amount.input.value.replace(st.unit[key] === 'value' ? /[^\d.,kmb]/gi : /[^\d.,]/g, '');
      });
      const addAmount = () => {
        const u = st.unit[key];
        if (u === 'value') {
          const typed = amount.input.value.trim();
          const big = /^([\d.,]+)\s*([kmb])$/i.exec(typed);
          const value = Math.round(big ? window.RoUtilityUI.parseAmount(big[1]) * { k: 1e3, m: 1e6, b: 1e9 }[big[2].toLowerCase()] : window.RoUtilityUI.parseAmount(typed, true));
          if (!(value > 0)) return;
          if (value >= 1e9) return hint(lt('That’s too much value for one ad.'), true);
          const asked = st.look.find(e => e.kind === 'value');
          if (!asked && goods(st.look).length >= 4) return hint(lt('Looking For is full. Remove something to ask for value.'), true);
          if (asked) asked.amount = value;
          else st.look.push({ kind: 'value', amount: value });
          amount.input.value = '';
          return picks();
        }
        const v = u === 'usd' ? Math.round(window.RoUtilityUI.fromCash(window.RoUtilityUI.parseAmount(amount.input.value)) * 100) / 100 : window.RoUtilityUI.parseAmount(amount.input.value, true);
        if (!(v > 0)) return;
        if (u === 'usd' && st.user && !st.user.discord) return hint(lt('Link your Discord on routility.io to add USD to an ad.'), true);
        const list = st[key];
        const same = list.find(e => e.kind === u);
        if (same) same.amount = u === 'usd' ? Math.round((same.amount + v) * 100) / 100 : same.amount + v;
        else list.push({ kind: u, amount: v });
        amount.input.value = '';
        picks();
      };
      add.addEventListener('click', addAmount);
      amount.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addAmount(); });
      let typing = 0;
      search.input.addEventListener('input', () => {
        clearTimeout(typing);
        typing = setTimeout(() => paintGrid(side), 120);
      });
      sides[key] = side;
      return panel;
    };

    form.append(makeSide('off', lt('Offering')), makeSide('look', lt('Looking For')));
    const notePanel = el('section', 'routility-ads-panel routility-ads-note-panel bg-surface-100 radius-large');
    const noteHead = el('div', 'routility-ads-panel-head');
    const noteCount = el('span', 'text-body-small content-muted', lt('optional, {count}/{max}', { count: 0, max: 400 }));
    noteHead.append(el('h2', 'text-heading-small content-emphasis margin-none', lt('Note')), noteCount);
    const note = el('textarea', 'routility-ads-textarea text-body-medium radius-medium');
    note.maxLength = 400;
    note.rows = 3;
    note.placeholder = lt('Adds, what you’re really after, anything else. Keep it short.');
    note.setAttribute('aria-label', lt('Note'));
    note.addEventListener('input', () => { st.note = note.value; noteCount.textContent = lt('optional, {count}/{max}', { count: note.value.length, max: 400 }); });
    const postAs = el('div', 'routility-ads-post-as');
    postAs.hidden = true;
    const footRow = el('div', 'routility-ads-post-foot');
    const post = fbutton(lt('Post Trade Ad'), 'bg-action-emphasis content-action-emphasis');
    const hintEl = el('span', 'text-body-small content-muted', lt('Ads show for 7 days, then you can repost them from My Ads. Use a middleman if you feel unsafe.'));
    const limits = el('span', 'text-body-small content-muted routility-ads-limits');
    limits.hidden = true;
    const stopEdit = fbutton(lt('Cancel'), 'bg-action-standard content-action-standard', () => { root.edit(null); go('mine'); });
    stopEdit.hidden = true;
    footRow.append(post, stopEdit, hintEl, limits);
    notePanel.append(noteHead, note, postAs, footRow);
    root.append(form, notePanel);

    const DEFAULT_HINT = hintEl.textContent;
    function hint(text, alert) {
      hintEl.textContent = text || (st.edit ? lt('You’re editing an older ad. Reposting it counts as a post.') : DEFAULT_HINT);
      hintEl.classList.toggle('routility-ads-hint-alert', !!alert);
    }

    function pct() {
      if (st.look.some(e => e.kind === 'value')) return null;
      const give = st.off.reduce((t, e) => t + entryUsd(e), 0);
      const ask = st.look.reduce((t, e) => t + entryUsd(e), 0);
      return give > 0 && ask > 0 ? Math.round(give / ask * 100) : null;
    }

    function paintSlots(side) {
      const list = st[side.key];
      const n = fillSlots(side.slots, list, (e) => { st[side.key] = list.filter(x => x !== e); picks(); }, (kind) => (kind === 'cash' ? side.amount.input : side.search.input).focus());
      side.count.textContent = lt('{count} of {max}', { count: n, max: 4 });
    }

    function paintTags() {
      const side = sides.look;
      side.tags.replaceChildren(...TAGS.map(tag => {
        const on = st.look.some(e => e.kind === 'tag' && e.tag === tag);
        const b = el('button', 'thumbnail-2d-container routility-ads-tagbtn relative clip group/interactable cursor-pointer' + (on ? ' routility-ads-tile-on' : ''));
        b.type = 'button';
        b.dataset.rtTip = lt(TAG_NAME[tag]) + ', ' + lt(TAG_TIP[tag]);
        b.setAttribute('aria-pressed', String(on));
        b.append(layer(), tagImg(tag));
        b.disabled = !on && goods(st.look).length >= 4;
        b.addEventListener('click', () => {
          if (on) st.look = st.look.filter(e => !(e.kind === 'tag' && e.tag === tag));
          else if (goods(st.look).length < 4) st.look.push({ kind: 'tag', tag });
          picks();
        });
        return b;
      }));
    }

    function paintGrid(side) {
      const q = side.search.input.value.trim().toLowerCase();
      const words = q ? q.split(/\s+/) : [];
      const match = (name, extra) => words.every(w => (name + ' ' + (extra || '')).toLowerCase().includes(w));
      const full = goods(st[side.key]).length >= 4;
      if (side.key === 'off') {
        if (st.mine === null) return side.grid.replaceChildren(...Array.from({ length: 12 }, skTile));
        if (st.mine.failed) return side.grid.replaceChildren(itemsNote(loadMine));
        if (st.mine.hidden) return side.grid.replaceChildren(el('div', 'routility-ads-grid-note text-body-small content-muted', lt('Your inventory is private, so your limiteds can’t be listed. Make it visible to everyone in Roblox privacy settings.')));
        const list = st.mine.items.map(x => ({ x, it: itemInfo(x.assetId, x.name) })).filter(({ it }) => match(it.name, it.acr)).sort((a, b) => (b.it.usd || 0) - (a.it.usd || 0));
        if (!list.length) return side.grid.replaceChildren(el('div', 'routility-ads-grid-note text-body-small content-muted', st.mine.items.length ? lt('No limiteds match that.') : lt('You don’t have any limiteds to offer.')));
        return side.grid.replaceChildren(...list.slice(0, 120).map(({ x, it }) => {
          const on = st.off.some(e => e.uaid === x.uaid);
          return itemCard(it, { key: x.uaid, picked: on, serial: x.serial, onHold: x.onHold, disabled: x.onHold || (!on && full), onClick: () => {
            if (st.off.some(e => e.uaid === x.uaid)) st.off = st.off.filter(e => e.uaid !== x.uaid);
            else if (goods(st.off).length < 4) st.off.push({ kind: 'item', assetId: x.assetId, uaid: x.uaid });
            picks();
          } });
        }));
      }
      if (!s.items.length) return side.grid.replaceChildren(...(s.itemsFailed ? [el('div', 'routility-ads-grid-note text-body-small content-muted', lt('Couldn’t load the item list. Refresh the page to try again.'))] : Array.from({ length: 12 }, skTile)));
      const list = s.items.filter(i => match(i.name, (i.acr || '') + ' ' + i.id)).sort((a, b) => (b.usd || 0) - (a.usd || 0));
      if (!list.length) return side.grid.replaceChildren(el('div', 'routility-ads-grid-note text-body-small content-muted', lt('No limiteds match that.')));
      side.grid.replaceChildren(...list.slice(0, 120).map(it => {
        const id = String(it.id);
        const count = st.look.filter(e => e.kind === 'item' && e.assetId === id).length;
        return itemCard(it, { key: id, picked: count > 0, count, disabled: full, onClick: () => {
          if (goods(st.look).length < 4) st.look.push({ kind: 'item', assetId: id });
          picks();
        }, onMinus: () => {
          const at = st.look.findIndex(e => e.kind === 'item' && e.assetId === id);
          if (at >= 0) st.look.splice(at, 1);
          picks();
        } });
      }));
    }

    function paintPostAs() {
      const on = !!(st.user && st.user.discord);
      postAs.hidden = !on;
      if (!on) {
        st.showAs = 'roblox';
        return;
      }
      const chips = el('div', 'routility-ads-chips');
      [['roblox', 'Roblox'], ['discord', 'Discord']].forEach(([key, label]) => chips.appendChild(chip(label, st.showAs === key, () => { st.showAs = key; paintPostAs(); })));
      postAs.replaceChildren(el('span', 'text-label-medium content-muted', lt('Post as')), chips);
    }

    function paintPost() {
      paintPostAs();
      const p = pct();
      if (st.user === undefined) {
        post.disabled = true;
        return;
      }
      if (!st.user) {
        post.disabled = false;
        post.label.textContent = lt('Sign In on routility.io');
        st.signHint = true;
        return hint(lt('Ads are posted with your routility.io account. Sign in there, then come back to this tab.'));
      }
      post.label.textContent = st.edit ? (st.sending ? lt('Reposting') : lt('Repost')) : st.sending ? lt('Posting') : lt('Post Trade Ad');
      stopEdit.hidden = !st.edit;
      if (st.signHint) {
        st.signHint = false;
        st.lastError = '';
        hint('');
      }
      const bad = p !== null && (p < 50 || p > 200);
      if (bad) hint(lt('Your offer is worth {pct}% of what you’re asking. It has to be between 50% and 200%.', { pct: p }), true);
      else if (hintEl.classList.contains('routility-ads-hint-alert') && !st.lastError) hint('');
      else if (!st.lastError && st.user.robloxId !== myId()) hint(lt('Posting as {name}, your routility.io account.', { name: st.user.name }));
      post.disabled = st.sending || !st.off.length || !st.look.length || bad || waitLeft() > 0;
    }

    function paint() {
      st.lastError = '';
      paintSlots(sides.off);
      paintSlots(sides.look);
      paintTags();
      paintGrid(sides.off);
      paintGrid(sides.look);
      paintPost();
    }

    function picks() {
      st.lastError = '';
      paintSlots(sides.off);
      paintSlots(sides.look);
      paintTags();
      syncCards(sides.off.grid, k => st.off.some(e => e.uaid === k), goods(st.off).length >= 4);
      syncCounts(sides.look.grid, id => st.look.filter(e => e.kind === 'item' && e.assetId === id).length, goods(st.look).length >= 4);
      paintPost();
    }

    post.addEventListener('click', async () => {
      if (st.user === null) return window.open(SITE + '/trade-ads/create', '_blank', 'noopener');
      if (post.disabled) return;
      st.sending = true;
      paintPost();
      const wire = (e) => {
        if (e.kind === 'item') return { asset_id: e.assetId };
        if (e.kind === 'tag') return { type: 'tag', tag: e.tag };
        if (e.kind === 'usd') return { asset_id: 'usd-1', usd: e.amount };
        if (e.kind === 'value') return { asset_id: 'value-1', value: e.amount };
        return { asset_id: 'robux-1', robux: e.amount };
      };
      const editing = st.edit;
      const res = await request({ type: 'tradeAdsWrite', action: editing ? 'repost' : 'create', id: editing ? String(editing.id) : '', body: { offering: st.off.map(wire), looking_for: st.look.map(wire), note: st.note, show_as: st.showAs } }, () => true);
      st.sending = false;
      takeLimits(res && res.data);
      if (res && res.status >= 200 && res.status < 300 && res.data && res.data.ok !== false) {
        st.edit = null;
        st.off = [];
        st.look = [];
        st.note = '';
        note.value = '';
        noteCount.textContent = lt('optional, {count}/{max}', { count: 0, max: 400 });
        paint();
        notice(editing ? lt('Your ad is showing again.') : lt('Your ad is up on Trade Ads and routility.io.'), 'success');
        return go('mine');
      }
      if (res && res.status === 401) st.user = null;
      const msg = writeError(res, editing ? lt('Couldn’t repost your ad. Try again.') : lt('Couldn’t post your ad. Try again.'));
      paintPost();
      st.lastError = msg;
      hint(msg, true);
    });

    function loadMine() {
      st.mine = null;
      paintGrid(sides.off);
      Promise.all([myCollectibles(), s.itemsJob]).then(([mine]) => {
        st.mine = mine;
        if (st.edit && !st.edit.placed) placeOffer();
        paint();
        if (st.missing) { st.lastError = st.missing; st.missing = ''; hint(st.lastError, true); }
      });
    }

    function placeOffer() {
      if (!st.mine || st.mine.failed || st.mine.hidden) return;
      st.edit.placed = true;
      const free = st.mine.items.filter(x => !x.onHold && !st.off.some(e => e.uaid === x.uaid));
      let lost = 0;
      for (const x of st.edit.offering) {
        const same = free.filter(m => String(m.assetId) === String(x.asset_id));
        const copy = same.find(m => x.serial != null && Number(m.serial) === Number(x.serial)) || same[0];
        if (!copy) { lost++; continue; }
        free.splice(free.indexOf(copy), 1);
        if (goods(st.off).length < 4) st.off.push({ kind: 'item', assetId: copy.assetId, uaid: copy.uaid });
      }
      if (lost) st.missing = lt('Items you no longer have or can’t trade yet were left out.');
    }

    const cashOf = (list, robux) => {
      const out = [];
      for (const x of list) {
        const id = String(x.asset_id || '');
        if (id.startsWith('usd-') && Number(x.usd) > 0) out.push({ kind: 'usd', amount: Number(x.usd) });
        if (id.startsWith('robux-') && Number(x.robux) > 0) out.push({ kind: 'robux', amount: Number(x.robux) });
      }
      if (robux > 0 && !out.some(e => e.kind === 'robux')) out.push({ kind: 'robux', amount: robux });
      return out;
    };

    root.edit = (ad) => {
      const offering = ad && Array.isArray(ad.offering) ? ad.offering : [];
      const wants = ad && Array.isArray(ad.looking_for) ? ad.looking_for : [];
      st.edit = ad ? { id: ad.id, offering: offering.filter(isItem), placed: false } : null;
      st.off = cashOf(offering, ad ? Number(ad.offering_robux) || 0 : 0);
      st.look = [];
      for (const x of wants) {
        if (st.look.length >= 4 || !x) break;
        if (x.type === 'tag') { if (TAGS.includes(x.tag)) st.look.push({ kind: 'tag', tag: x.tag }); }
        else if (askedValue(x) > 0) st.look.push({ kind: 'value', amount: askedValue(x) });
        else if (isItem(x)) st.look.push({ kind: 'item', assetId: String(x.asset_id) });
      }
      st.look.push(...cashOf(wants, ad ? Number(ad.looking_robux) || 0 : 0));
      st.note = ad ? String(ad.note || '').slice(0, 400) : '';
      note.value = st.note;
      noteCount.textContent = lt('optional, {count}/{max}', { count: st.note.length, max: 400 });
      st.showAs = ad && ad.show_as === 'discord' ? 'discord' : 'roblox';
      st.missing = '';
      if (st.edit) placeOffer();
      paint();
      hint('');
      if (st.missing) { st.lastError = st.missing; st.missing = ''; hint(st.lastError, true); }
    };

    root.refresh = () => paintPost();

    const recheck = () => routilityMe().then(u => {
      st.user = u;
      paintPost();
      if (u && !(s && s.limits)) request({ type: 'tradeAdsList', params: { mine: true } }, r => r && r.status !== 0).then(r => { if (s && r && r.status === 200) takeLimits(r.data); });
    });
    window.addEventListener('focus', () => { if (s && s.view === 'post' && !st.user) recheck(); });

    root.start = () => {
      if (root.started) return;
      root.started = true;
      paint();
      recheck();
      s.itemsJob.then(() => paintGrid(sides.look));
      loadMine();
    };
    return root;
  }

  const MASS_SOURCES = [['owners', LT('Item Owners')], ['ads', LT('Trade Ads')]];
  const MASS_ACTIVE = [['1', LT('1 Day')], ['3', LT('3 Days')], ['7', LT('7 Days')], ['30', LT('30 Days')], ['any', LT('Any Time')]];
  const MASS_COUNTS = [10, 25, 50, 100];
  const MASS_GAPS = [['4', LT('A few seconds')], ['15', LT('15 seconds')], ['30', LT('30 seconds')], ['60', LT('1 minute')], ['120', LT('2 minutes')]];
  const OWNED = [[0, ''], [1, LT('1 day')], [3, LT('3 days')], [7, LT('1 week')], [30, LT('1 month')], [90, LT('3 months')], [180, LT('6 months')], [365, LT('1 year')], [730, LT('2 years')], [1095, LT('3 years')], [1460, LT('4 years')], [1825, LT('5 years')], [Infinity, '']];
  const CIID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  let massCsrf = '';
  const DAILY = 100;
  const DAY = 864e5;
  const SENT_KEY = 'routilityMassSent';
  const TO_KEY = 'routilityMassSentTo';
  const BLOCK_KEY = 'routilityMassBlocked';
  const WEEK = 7 * DAY;
  const ADDS_KEY = 'routilityMassAdds';
  const RUNS_KEY = 'routilityMassRuns';
  const SETUPS_KEY = 'routilityMassSetups';
  const DEMAND_RANK = { 'Very Low': 0, Low: 1, Normal: 2, High: 3, 'Very High': 4 };
  const ADD_DEMAND = [['any', LT('Any demand')], ['Normal', LT('Normal demand or better')], ['High', LT('High demand or better')], ['Very High', LT('Very High demand')]];
  const ADD_NEVER = [['rap', LT('Unvalued (RAP) items')], ['face', LT('Faces')], ['gear', LT('Gear')], ['projected', LT('Projected')]];
  const MASS_SKIPS = [['pending', LT('People I already have a trade with')], ['recent', LT('People I mass sent to this week')], ['blocked', LT('People I couldn’t send to this week')], ['traded', LT('People I’ve traded with')], ['friends', LT('My friends')], ['fresh', LT('Accounts under 30 days old')]];

  function wait(ms) {
    return new Promise(res => setTimeout(res, ms));
  }

  function clock(ms) {
    return new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  function menuButton(text, sections, footer, columns) {
    const wrap = el('span', 'routility-mass-pick');
    const btn = el('button', 'foundation-web-button relative clip group/interactable focus-visible:outline-focus cursor-pointer flex items-center gap-xsmall stroke-none select-none radius-circle text-label-medium height-800 padding-x-medium bg-shift-300 content-emphasis routility-mass-pick-btn');
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'menu');
    btn.setAttribute('aria-expanded', 'false');
    const label = el('span', null, text());
    btn.append(layer(), label, el('span', 'icon routility-calc-icon routility-calc-icon-chevron routility-ads-sort-caret'));
    let menu = null;
    const outside = (e) => { if (!wrap.contains(e.target)) close(); };
    const keys = (e) => { if (e.key === 'Escape') { close(); btn.focus(); } };
    const close = () => {
      if (!menu) return;
      if (menu.unpin) menu.unpin();
      menu.remove();
      menu = null;
      btn.setAttribute('aria-expanded', 'false');
      document.removeEventListener('mousedown', outside, true);
      document.removeEventListener('keydown', keys, true);
    };
    const item = (role, on, labelText) => {
      const it = el('button', 'relative clip group/interactable focus-visible:outline-focus foundation-web-menu-item flex items-center gap-x-medium content-default cursor-pointer stroke-none bg-none text-align-x-left width-full text-body-medium padding-x-medium padding-y-small radius-medium routility-mass-pick-item');
      it.type = 'button';
      it.setAttribute('role', role);
      it.setAttribute('aria-checked', String(on));
      const mark = el('span', role === 'menuitemcheckbox' ? 'routility-mass-pick-box' : 'routility-mass-pick-dot');
      mark.appendChild(el('span', 'icon icon-filled-check size-400'));
      it.append(layer(), mark, el('span', null, labelText));
      return it;
    };
    btn.addEventListener('click', () => {
      if (menu) return close();
      document.querySelectorAll('.routility-mass-pick-menu').forEach(m => m.dispatchEvent(new Event('routility-close')));
      menu = el('div', 'foundation-web-menu bg-surface-100 stroke-standard stroke-default shadow-transient-high radius-large padding-small routility-ads-sort-menu routility-mass-pick-menu');
      menu.setAttribute('role', 'menu');
      menu.addEventListener('routility-close', close);
      if (columns) menu.classList.add('routility-mass-pick-cols');
      (typeof sections === 'function' ? sections() : sections).forEach((sec, i) => {
        const host = columns && sec.title ? el('div', 'routility-mass-pick-col') : menu;
        if (host !== menu) menu.appendChild(host);
        if (i && !columns) menu.appendChild(el('div', 'routility-mass-pick-sep'));
        if (sec.title) host.appendChild(el('div', 'text-caption-medium content-muted routility-mass-pick-head', sec.title));
        if (sec.empty && !sec.items.length) host.appendChild(el('div', 'text-body-small content-muted routility-mass-pick-empty', sec.empty));
        for (const o of sec.items) {
          if (sec.plain) {
            const row = el('div', 'routility-mass-pick-row');
            const it = el('button', 'relative clip group/interactable focus-visible:outline-focus foundation-web-menu-item flex items-center content-default cursor-pointer stroke-none bg-none text-align-x-left width-full text-body-medium padding-x-medium padding-y-small radius-medium routility-mass-pick-item');
            it.type = 'button';
            it.setAttribute('role', 'menuitem');
            it.append(layer(), el('span', 'routility-mass-pick-name', o.label));
            it.addEventListener('click', () => { close(); o.run(); });
            row.appendChild(it);
            if (o.remove) {
              const x = el('button', 'relative clip group/interactable focus-visible:outline-focus cursor-pointer stroke-none bg-none radius-medium routility-mass-pick-remove');
              x.type = 'button';
              x.setAttribute('aria-label', o.removeLabel || lt('Remove'));
              x.dataset.rtTip = o.removeLabel || lt('Remove');
              x.append(layer(), el('span', 'icon icon-regular-x size-400'));
              x.addEventListener('click', () => { o.remove(); row.remove(); });
              row.appendChild(x);
            }
            host.appendChild(row);
            continue;
          }
          if (sec.multi) {
            const it = item('menuitemcheckbox', !!o.on(), o.label);
            if (o.count != null) it.appendChild(el('span', 'content-muted routility-mass-pick-count', formatNumber(o.count)));
            it.addEventListener('click', () => {
              o.toggle();
              it.setAttribute('aria-checked', String(!!o.on()));
              label.textContent = text();
            });
            host.appendChild(it);
          } else {
            const on = sec.current() === o.value;
            const it = item('menuitemradio', on, o.label);
            it.addEventListener('click', () => { close(); if (sec.current() !== o.value) sec.pick(o.value); });
            host.appendChild(it);
          }
        }
      });
      const foot = typeof footer === 'function' ? footer() : footer;
      if (foot) {
        menu.appendChild(el('div', 'routility-mass-pick-sep'));
        const f = el('button', 'relative clip group/interactable focus-visible:outline-focus foundation-web-menu-item flex items-center content-muted cursor-pointer stroke-none bg-none text-align-x-left width-full text-body-medium padding-x-medium padding-y-small radius-medium routility-mass-pick-item', foot.label);
        f.type = 'button';
        f.addEventListener('click', () => { close(); foot.run(); });
        menu.appendChild(f);
      }
      wrap.appendChild(menu);
      let clip = wrap.parentElement;
      while (clip && clip !== document.body && getComputedStyle(clip).overflowY === 'visible') clip = clip.parentElement;
      if (clip && clip !== document.body) {
        const box = clip.getBoundingClientRect();
        const m = menu.getBoundingClientRect();
        if (m.bottom > box.bottom || m.top < box.top) {
          const b = btn.getBoundingClientRect();
          const below = window.innerHeight - b.bottom - 12;
          const up = m.height > below && b.top > below;
          Object.assign(menu.style, { position: 'fixed', right: 'auto', zIndex: '1000', left: Math.max(8, Math.min(m.left, window.innerWidth - m.width - 8)) + 'px' });
          if (up) {
            menu.style.top = 'auto';
            menu.style.bottom = (window.innerHeight - b.top + 4) + 'px';
            menu.style.maxHeight = Math.max(160, b.top - 16) + 'px';
            menu.style.overflowY = 'auto';
          } else menu.style.top = (b.bottom + 4) + 'px';
          const moved = (e) => { if (menu && !menu.contains(e.target)) close(); };
          window.addEventListener('scroll', moved, true);
          menu.unpin = () => window.removeEventListener('scroll', moved, true);
        }
      }
      const room = window.innerHeight - menu.getBoundingClientRect().top - 12;
      if (menu.scrollHeight > room) {
        menu.style.maxHeight = Math.max(200, room) + 'px';
        menu.style.overflowY = 'auto';
      }
      btn.setAttribute('aria-expanded', 'true');
      document.addEventListener('mousedown', outside, true);
      document.addEventListener('keydown', keys, true);
      (menu.querySelector('[aria-checked="true"]') || menu.querySelector('button'))?.focus();
    });
    wrap.appendChild(btn);
    wrap.btn = btn;
    wrap.refresh = () => { label.textContent = text(); };
    return wrap;
  }

  function buildMass() {
    const st = { setups: [], cancel: 0, runAt: 0, off: [], look: [], source: 'owners', active: '7', max: 25, skip: { pending: true, recent: true, blocked: true, traded: false, friends: false, fresh: false }, mine: null, job: null, meta: null, allow: null, today: null, rangeFrom: '', rangeTo: '', rangeCount: '', owned: [2, OWNED.length - 1], adds: { demand: 'any', never: { projected: true }, count: 'any' }, review: false, gap: '15', skipWorth: '', skipAds: '', ownedCustom: false, backup: [], queue: [], ask: 0, fill: '' };
    try {
      const saved = JSON.parse(localStorage.getItem(ADDS_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        if (saved.demand === 'Amazing') saved.demand = 'Very High';
        if (ADD_DEMAND.some(([k]) => k === saved.demand)) st.adds.demand = saved.demand;
        for (const [k] of ADD_NEVER) if (saved.never && typeof saved.never[k] === 'boolean') st.adds.never[k] = saved.never[k];
        if (['any', 'up', 'down', '1', '2', '3', '4'].includes(String(saved.count))) st.adds.count = String(saved.count);
        st.review = saved.review === true;
        if (MASS_GAPS.some(([k]) => k === String(saved.gap))) st.gap = String(saved.gap);
        if (typeof saved.skipWorth === 'string') st.skipWorth = saved.skipWorth.slice(0, 14);
        if (/^\d{1,6}$/.test(String(saved.skipAds ?? ''))) st.skipAds = String(saved.skipAds);
        if (saved.fill === 'pct') st.fill = 'pct';
      }
    } catch {}
    const saveAdds = () => { try { localStorage.setItem(ADDS_KEY, JSON.stringify({ demand: st.adds.demand, never: st.adds.never, count: st.adds.count, review: st.review, gap: st.gap, skipWorth: st.skipWorth, skipAds: st.skipAds, fill: st.fill })); } catch {} };
    const addOk = (it) => {
      if (!it) return false;
      const a = st.adds;
      if (a.demand !== 'any' && !((DEMAND_RANK[it.demand] ?? -1) >= DEMAND_RANK[a.demand])) return false;
      if (a.never.rap && !(itemValue(it) > 0)) return false;
      if (a.never.face && Number(it.type) === 18) return false;
      if (a.never.gear && Number(it.type) === 19) return false;
      if (a.never.projected && it.projected) return false;
      return true;
    };
    const root = el('div', 'routility-ads-post routility-mass');
    const form = el('div', 'routility-ads-form-grid');
    const sides = {};

    const makeSide = (key, title) => {
      const panel = el('section', 'routility-ads-panel bg-surface-100 radius-large');
      const head = el('div', 'routility-ads-panel-head');
      const count = el('span', 'text-body-small content-muted');
      head.append(el('h2', 'text-heading-small content-emphasis margin-none', title), count);
      const total = el('span', 'routility-mass-total');
      head.appendChild(total);
      const slots = el('div', 'routility-ads-slots');
      const tax = el('div', 'routility-mass-tax-row');
      panel.append(head, slots, tax);
      const side = { key, panel, count, slots, total, tax };
      const search = finput(key === 'off' ? lt('Search your inventory') : lt('Search all limiteds'));
      const glass = el('span', 'grow-0 shrink-0 basis-auto icon icon-regular-magnifying-glass size-[var(--icon-size-medium)] content-muted');
      glass.setAttribute('aria-hidden', 'true');
      search.insertBefore(glass, search.input);
      const row = el('div', 'routility-mass-inputs');
      row.appendChild(search);
      panel.appendChild(row);
      if (key === 'look') {
        const mix = fbutton(lt('Shuffle'), 'bg-action-standard content-action-standard', () => shuffle());
        mix.classList.add('routility-mass-shuffle');
        mix.dataset.rtTip = lt('Fills the empty You Want boxes with random items so that side is worth this much more than your offer in USD and Value, favoring good demand. Items you picked stay and count toward it. Use a minus for a downgrade.');
        const pct = finput(lt('Upgrade'), { max: 3 });
        pct.classList.add('routility-mass-pct');
        pct.input.setAttribute('aria-label', lt('Upgrade %'));
        let saved = '';
        try { saved = localStorage.getItem('routilityShufflePct') || ''; } catch {}
        pct.input.value = /^-?\d{1,3}$/.test(saved) ? saved : '15';
        const plus = el('span', 'text-body-medium content-muted routility-mass-pct-sign', '+');
        plus.hidden = pct.input.value.startsWith('-');
        pct.insertBefore(plus, pct.input);
        pct.appendChild(el('span', 'text-body-medium content-muted routility-mass-pct-sign', '%'));
        pct.input.addEventListener('input', () => {
          pct.input.value = pct.input.value.replace(/[^\d-]/g, '').replace(/(?!^)-/g, '');
          plus.hidden = pct.input.value.startsWith('-');
          try { localStorage.setItem('routilityShufflePct', pct.input.value); } catch {}
          if (st.fill === 'pct' && !st.job) picks();
        });
        pct.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') shuffle(); });
        const ask = finput(lt('Ask Robux'), { inputmode: 'numeric', max: 13 });
        ask.classList.add('routility-mass-robux');
        ask.insertBefore(robuxIcon(), ask.input);
        ask.dataset.rtTip = lt('Robux each person adds to their side. Roblox takes 30% of it.');
        ask.input.addEventListener('input', () => {
          ask.input.value = ask.input.value.replace(/[^\d.,kKmM]/g, '').replace(/([kKmM]).+$/, '$1');
          if (st.job) return;
          const raw = ask.input.value.trim();
          const unit = /[kK]$/.test(raw) ? 1e3 : /[mM]$/.test(raw) ? 1e6 : 1;
          const v = unit > 1 ? Math.round(window.RoUtilityUI.parseAmount(raw.slice(0, -1)) * unit) : window.RoUtilityUI.parseAmount(raw, true);
          st.ask = v > 0 ? v : 0;
          picks();
        });
        ask.input.addEventListener('blur', () => { if (!st.job) picks(); });
        row.classList.add('routility-mass-inputs-look');
        row.append(ask, pct, mix);
        side.amount = ask;
        side.shuffle = mix;
        side.pct = pct;
      }
      if (key === 'off') {
        const amount = finput(lt('Add Robux'), { inputmode: 'numeric', max: 13 });
        amount.classList.add('routility-mass-robux');
        amount.insertBefore(robuxIcon(), amount.input);
        row.appendChild(amount);
        side.amount = amount;
        amount.input.addEventListener('input', () => {
          amount.input.value = amount.input.value.replace(/[^\d.,kKmM]/g, '').replace(/([kKmM]).+$/, '$1');
          if (st.job) return;
          const raw = amount.input.value.trim();
          const unit = /[kK]$/.test(raw) ? 1e3 : /[mM]$/.test(raw) ? 1e6 : 1;
          const v = unit > 1 ? Math.round(window.RoUtilityUI.parseAmount(raw.slice(0, -1)) * unit) : window.RoUtilityUI.parseAmount(raw, true);
          st.off = st.off.filter(e => e.kind !== 'robux');
          if (v > 0) st.off.push({ kind: 'robux', amount: v });
          picks();
        });
        amount.input.addEventListener('blur', () => { if (!st.job) picks(); });
      }
      const grid = el('div', 'routility-ads-grid');
      panel.appendChild(grid);
      side.search = search;
      side.grid = grid;
      let typing = 0;
      search.input.addEventListener('input', () => {
        clearTimeout(typing);
        typing = setTimeout(() => paintGrid(side), 120);
      });
      sides[key] = side;
      return panel;
    };

    form.append(makeSide('off', lt('You Offer')), makeSide('look', lt('You Want')));
    const midBtn = el('button', 'routility-mass-mid');
    midBtn.type = 'button';
    midBtn.setAttribute('aria-label', lt('Add to Queue'));
    midBtn.dataset.rtTip = lt('Add to Queue');
    midBtn.appendChild(el('span', 'icon icon-regular-plus-large'));
    form.classList.add('routility-mass-form');
    form.appendChild(midBtn);
    const placeMid = () => { const sl = sides.off.slots; midBtn.style.top = (sl.offsetTop + sl.offsetHeight / 2) + 'px'; };
    new ResizeObserver(placeMid).observe(sides.off.slots);
    const sendPanel = el('section', 'routility-ads-panel routility-ads-note-panel routility-mass-panel bg-surface-100 radius-large');
    const sendHead = el('div', 'routility-ads-panel-head');
    const reach = el('span', 'text-body-small content-muted');
    sendHead.append(el('h2', 'text-heading-small content-emphasis margin-none', lt('Send To')), reach);
    const opts = el('div', 'routility-mass-opts');
    const footRow = el('div', 'routility-ads-post-foot');
    const start = fbutton(lt('Start Sending'), 'bg-action-emphasis content-action-emphasis');
    const hintEl = el('span', 'text-body-small content-muted');
    const cont = fbutton(lt('Continue'), 'bg-action-emphasis content-action-emphasis');
    cont.hidden = true;
    cont.dataset.rtTip = lt('Picks up where it stopped, skipping everyone it already sent to');
    const test = fbutton(lt('Test Run'), 'bg-action-standard content-action-standard');
    test.dataset.rtTip = lt('Goes through everything, but doesn’t send any trades');
    const savedPick = menuButton(() => lt('Saved setups'), () => [{ plain: true, empty: lt('Nothing saved yet'), items: st.setups.map(x => ({ label: x.name, run: () => loadSetup(x), remove: () => removeSetup(x), removeLabel: lt('Delete') })) }], () => ({ label: lt('Save this setup'), run: saveSetup }));
    savedPick.classList.add('routility-mass-saved');
    const queueBtn = fbutton(lt('Add to Queue'), 'bg-action-standard content-action-standard');
    queueBtn.dataset.rtTip = lt('Saves this offer to the queue at the top so you can set up another. Start Sending runs them one after another.');
    footRow.append(cont, start, queueBtn, test, savedPick, hintEl);
    const queueBox = el('section', 'routility-ads-panel routility-mass-queue bg-surface-100 radius-large');
    queueBox.hidden = true;
    const results = el('div', 'routility-mass-results');
    results.hidden = true;
    const progress = el('div', 'routility-mass-progress');
    progress.hidden = true;
    const status = el('div', 'text-body-medium content-default routility-mass-status');
    status.setAttribute('role', 'status');
    const bar = el('div', 'routility-clean-bar');
    const fill = el('span');
    bar.appendChild(fill);
    const list = el('ul', 'routility-clean-list routility-mass-list');
    progress.append(status, bar, list);
    const rangeFields = el('div', 'routility-mass-rangefields');
    const rangeField = (label, prop, placeholder, opts2) => {
      const wrap = el('label', 'routility-mass-field');
      wrap.appendChild(el('span', 'text-caption-medium content-muted', label));
      const f = finput(placeholder, { inputmode: 'numeric', max: opts2.max });
      f.classList.add('routility-mass-range', opts2.cls);
      if (opts2.logo) {
        const logo = el('img', 'routility-val-logo routility-mass-range-logo');
        logo.alt = '';
        logo.src = chrome.runtime.getURL('assets/icons/logo.png');
        f.insertBefore(logo, f.input);
      }
      f.input.addEventListener('input', () => {
        f.input.value = f.input.value.replace(opts2.logo ? /[^\d.,kmbKMB]/g : /[^\d]/g, '');
        st[prop] = f.input.value.trim();
        paintSlots(sides.look);
        paintStart();
      });
      wrap.appendChild(f);
      rangeFields.appendChild(wrap);
      return f;
    };
    const rFrom = rangeField(lt('From'), 'rangeFrom', lt('e.g. {n}', { n: '25k' }), { max: 14, logo: true, cls: 'routility-mass-range-val' });
    const rTo = rangeField(lt('To'), 'rangeTo', lt('e.g. {n}', { n: '35k' }), { max: 14, logo: true, cls: 'routility-mass-range-val' });
    const rCount = rangeField(lt('How many'), 'rangeCount', lt('Any'), { max: 1, logo: false, cls: 'routility-mass-range-count' });
    sendPanel.append(sendHead, opts, footRow, results, progress);
    root.append(queueBox, form, sendPanel);

    function queueThumbs(list) {
      const row = el('span', 'routility-mass-q-items');
      for (const e of list) {
        if (e.kind === 'robux') {
          const cash = el('span', 'routility-mass-q-cash text-label-small content-emphasis');
          cash.append(el('span', 'icon-robux-16x16'), el('span', null, compact(e.amount)));
          row.appendChild(cash);
          continue;
        }
        const it = itemInfo(e.assetId);
        const box = el('span', 'routility-mass-q-thumb');
        box.dataset.rtTip = it.name;
        if (it.thumb) {
          const img = el('img', 'routility-fade');
          img.alt = it.name;
          img.addEventListener('load', () => img.classList.add('routility-loaded'), { once: true });
          img.src = it.thumb;
          box.appendChild(img);
        }
        row.appendChild(box);
      }
      return row;
    }

    function queueText(q) {
      const counts = { sent: formatNumber(q.sent || 0), skipped: formatNumber(q.skipped || 0) };
      if (q.state === 'waiting') return lt('Waiting');
      if (q.state === 'running') return q.job ? lt('Sent {sent}, skipped {skipped}', { sent: formatNumber(q.job.sent), skipped: formatNumber(q.job.skipped) }) : lt('Starting');
      if (q.state === 'canceled') return lt('Canceled, sent {sent}', counts);
      if (q.state === 'failed') return q.reason;
      return lt('Done, sent {sent}, skipped {skipped}', counts);
    }

    function queuePill(kind, give, get, format, title) {
      const diff = get - give;
      const tone = Math.abs(diff) < 0.005 ? null : diff < 0 ? 'overpay' : 'win';
      const sign = diff < 0 ? '-' : diff > 0 ? '+' : '';
      const ratio = give > 0 ? Math.round(Math.abs(diff / give * 100)) : null;
      const pct = ratio === null ? '' : ratio > 999 ? ' (>999%)' : ` (${ratio}%)`;
      const node = el('span', 'routility-row-pill' + (kind === 'logo' ? ' routility-row-pill-worth' : '') + (tone ? ' routility-pill-' + tone : ''));
      node.dataset.rtTip = title;
      const icon = el('span', 'routility-pill-ic ' + (kind === 'logo' ? 'routility-pill-ic-logo' : 'routility-usd-ic'));
      icon.setAttribute('aria-hidden', 'true');
      if (kind === 'logo' && sign) node.append(el('span', null, sign), icon, el('span', null, format(Math.abs(diff)) + pct));
      else node.append(icon, el('span', null, sign + format(Math.abs(diff)) + pct));
      return node;
    }

    function queueBar(q, card) {
      const fillEl = card && card.querySelector('.routility-mass-q-bar > span');
      if (fillEl && q.job) fillEl.style.width = Math.min(100, q.job.sent / (q.job.cap || st.max) * 100) + '%';
    }

    function paintQueue() {
      queueBox.hidden = !st.queue.length;
      if (!st.queue.length) return queueBox.replaceChildren();
      const head = el('div', 'routility-ads-panel-head');
      head.append(el('h2', 'text-heading-small content-emphasis margin-none', lt('Queue')), el('span', 'text-body-small content-muted', ltn(st.queue.length, '{n} mass send', '{n} mass sends', { n: formatNumber(st.queue.length) })));
      const rows = el('div', 'routility-mass-q-list');
      for (const q of st.queue) {
        const card = el('div', 'routility-mass-q-card routility-mass-q-' + q.state);
        const worthOf = (list) => list.reduce((n, e) => n + (e.kind === 'robux' ? afterTax(e.amount) : e.kind === 'item' ? (itemValue(itemInfo(e.assetId)) || itemInfo(e.assetId).rap || 0) : 0), 0);
        const cashOf = (list) => list.reduce((n, e) => n + entryUsd(e), 0);
        const give = worthOf(q.snap.off);
        const getList = q.snap.ask > 0 ? [...q.snap.look, { kind: 'robux', amount: q.snap.ask }] : q.snap.look;
        const get = q.range && !q.adds ? (q.snap.ask > 0 ? afterTax(q.snap.ask) : 0) : worthOf(getList);
        const giveUsd = cashOf(q.snap.off);
        const getUsd = q.range && !q.adds ? (q.snap.ask > 0 ? cashOf([{ kind: 'robux', amount: q.snap.ask }]) : 0) : cashOf(getList);
        const cashTag = (v) => el('span', 'routility-mass-q-usd', window.RoUtilityUI.shortUSD(v));
        const side = (label, list, worth, cash, extra) => {
          const row = el('div', 'routility-mass-q-side');
          const top = el('span', 'routility-mass-q-label text-caption-medium content-muted');
          top.appendChild(el('span', 'routility-mass-q-name', label));
          if (worth > 0) top.appendChild(valueTag(worth, { textClass: 'content-default', tip: false, short: true }));
          if (cash > 0) top.appendChild(cashTag(cash));
          const items = queueThumbs(list);
          if (extra) items.appendChild(extra);
          row.append(top, items);
          return row;
        };
        const swap = el('div', 'routility-mass-q-swap');
        swap.append(side(lt('You Give'), q.snap.off, give, giveUsd), side(lt('You Get'), getList, get, getUsd, q.range ? el('span', 'text-label-small content-default routility-mass-q-range', q.range) : null));
        const foot = el('div', 'routility-mass-q-foot');
        const info = el('span', 'text-caption-medium routility-mass-q-status', queueText(q));
        foot.appendChild(info);
        if (q.state === 'running') {
          const bar = el('span', 'routility-mass-q-bar');
          bar.appendChild(el('span'));
          foot.appendChild(bar);
        }
        const pills = el('span', 'routility-row-pills routility-mass-q-pills');
        if (!q.adds && give > 0 && get > 0) pills.appendChild(queuePill('logo', give, get, formatNumber, lt('Value: {give} vs {get}', { give: formatNumber(give), get: formatNumber(get) })));
        if (!q.adds && giveUsd > 0 && getUsd > 0) pills.appendChild(queuePill('usd', giveUsd, getUsd, window.RoUtilityUI.formatCash, lt('Price: {give} vs {get}', { give: window.RoUtilityUI.formatCash(giveUsd), get: window.RoUtilityUI.formatCash(getUsd) })));
        if (pills.children.length) foot.appendChild(pills);
        const x = el('button', 'routility-mass-q-x');
        x.type = 'button';
        x.setAttribute('aria-label', q.state === 'running' ? lt('Cancel') : lt('Remove'));
        x.dataset.rtTip = q.state === 'running' ? lt('Cancel this one') : lt('Remove');
        x.appendChild(el('span', 'icon icon-regular-x size-[var(--icon-size-medium)]'));
        x.addEventListener('click', () => {
          if (q.state === 'running') {
            q.canceled = true;
            if (q.job) { q.job.stop = true; if (q.job.wake) q.job.wake(); }
            paintStart();
          } else st.queue = st.queue.filter(y => y !== q);
          paintQueue();
        });
        card.append(x, swap, foot);
        rows.appendChild(card);
        queueBar(q, card);
      }
      queueBox.replaceChildren(head, rows);
    }

    function addToQueue() {
      if (st.job || !st.ready) return false;
      const r = range();
      const snap = snapshot();
      if (st.queue.some(q => q.state === 'waiting' && JSON.stringify(q.snap) === JSON.stringify(snap))) return false;
      const adds = !!pctFill();
      st.ran = '';
      st.queue.push({ snap, state: 'waiting', adds, range: r && typeof r === 'object' ? lt('{from} to {to}', { from: st.rangeFrom, to: st.rangeTo }) : adds ? lt('Adds to {pct}', { pct: pctText() }) : '' });
      st.off = [];
      st.look = [];
      st.ask = 0;
      st.rangeFrom = '';
      st.rangeTo = '';
      st.rangeCount = '';
      for (const f of [rFrom, rTo, rCount]) f.input.value = '';
      picks();
      paintQueue();
      return true;
    }

    async function runQueue() {
      st.queueStop = false;
      for (const q of st.queue) {
        if (q.state !== 'waiting' || !st.queue.includes(q)) continue;
        if (st.queueStop) break;
        q.state = 'running';
        const gone = loadSetup(q.snap, true);
        st.ran = JSON.stringify(snapshot());
        const p = run(false, null, gone);
        const job = st.lastJob;
        q.job = st.job;
        paintQueue();
        await p;
        q.sent = job.sent;
        q.skipped = job.skipped;
        q.reason = job.reason || '';
        q.state = q.canceled ? 'canceled' : job.halt && !job.sent && !st.resume ? 'waiting' : job.reason ? 'failed' : 'done';
        q.job = null;
        paintQueue();
        if (job.halt) break;
      }
      st.queueStop = false;
      paintStart();
    }

    const queueIt = () => {
      if (addToQueue()) hint(lt('Added to the queue. Set up another offer, or press Start Sending.'));
    };
    queueBtn.addEventListener('click', queueIt);
    midBtn.addEventListener('click', queueIt);

    function hint(text, alert) {
      const why = st.blocked && text !== st.blocked.text ? st.blocked : null;
      hintEl.textContent = why ? why.text + (text ? ' ' + text : '') : text || defaultHint();
      hintEl.classList.toggle('routility-ads-hint-alert', !!(alert || (why && why.alert)));
    }

    function block(text, alert) {
      st.blocked = { text, alert: !!alert };
      hint(text, alert);
    }

    const DEMAND_WEIGHT = { 'Very High': 6, High: 4, Normal: 2, Low: 0.5 };

    function upPct() {
      const v = Number(sides.look.pct && sides.look.pct.input.value);
      return Number.isFinite(v) ? Math.max(-90, Math.min(300, v)) / 100 : 0;
    }

    function pctText() {
      const p = Math.round(upPct() * 100);
      return (p >= 0 ? '+' : '') + p + '%';
    }

    function goalBand(goal, pad) {
      return [goal >= 1 ? Math.max(1, goal - pad) : goal - pad, goal < 1 ? Math.min(1, goal + pad) : goal + pad];
    }

    function addSizes(have) {
      const mine = st.off.filter(e => e.kind === 'item').length;
      const want = st.adds.count;
      const totals = want === 'up' ? [1, 2, 3].filter(k => k < mine).concat(mine <= 1 ? [1] : []) : want === 'down' ? [2, 3, 4].filter(k => k > mine).concat(mine >= 4 ? [4] : []) : /^[1-4]$/.test(String(want)) ? [Number(want)] : [1, 2, 3, 4];
      return [...new Set(totals.map(n => n - have))].filter(n => n >= 1 && n <= 4 - have).sort((a, b) => a - b);
    }

    function shuffle() {
      if (st.job || !s.items.length) return;
      const rate = window.RoUtilityUI.robuxRate(settings);
      const valOf = it => itemValue(it) || it.rap || 0;
      const usdOf = it => Number(it.usd) || 0;
      const offVal = st.off.reduce((t, e) => t + (e.kind === 'robux' ? afterTax(e.amount) : e.kind === 'item' ? valOf(itemInfo(e.assetId)) : 0), 0);
      const offUsd = st.off.reduce((t, e) => t + (e.kind === 'robux' ? e.amount * rate : e.kind === 'item' ? usdOf(itemInfo(e.assetId)) : 0), 0);
      if (!(offVal > 0) && !(offUsd > 0)) return hint(lt('Pick what you’re offering first, then Shuffle finds an upgrade for it.'), true);
      const keep = st.look.filter(e => !e.add);
      if (keep.length >= 4) return hint(lt('All 4 You Want boxes have items you picked. Remove one so Shuffle has room for adds.'), true);
      const keepVal = keep.reduce((t, e) => t + valOf(itemInfo(e.assetId)), 0);
      const keepUsd = keep.reduce((t, e) => t + usdOf(itemInfo(e.assetId)), 0);
      const byUsd = offUsd > 0;
      const offer = byUsd ? offUsd : offVal;
      const worthOf = byUsd ? usdOf : valOf;
      const base = byUsd ? keepUsd : keepVal;
      const goal = 1 + upPct();
      if (keep.length && base > offer * goalBand(goal, 0.12)[1]) return hint(lt('The items you want already add up to more than your offer {pct}. Raise the % or remove an item.', { pct: pctText() }), true);
      const sizes = addSizes(keep.length);
      if (!sizes.length) return hint(lt('Your Shuffle picks setting for how many items leaves no room for adds. Change it or remove an item from You Want.'), true);
      const mine = new Set(st.off.filter(e => e.kind === 'item').map(e => e.assetId));
      const current = new Set(st.look.filter(e => e.add).map(e => e.assetId));
      const pool = s.items.filter(it => !it.projected && it.demand !== 'Very Low' && !mine.has(String(it.id)) && worthOf(it) > 0 && addOk(it));
      const weight = (it) => (DEMAND_WEIGHT[it.demand] || (itemValue(it) ? 1 : 1.5)) * (current.has(String(it.id)) ? 0.3 : 1);
      const draw = (list) => {
        let roll = Math.random() * list.reduce((t, it) => t + weight(it), 0);
        for (const it of list) { roll -= weight(it); if (roll <= 0) return it; }
        return list[list.length - 1];
      };
      const combo = (n, lo, hi) => {
        const got = [];
        let sum = base;
        for (let i = 0; i < n; i++) {
          const left = n - i;
          const min = left === 1 ? offer * lo - sum : (offer * lo - sum) / left * 0.5;
          const max = left === 1 ? offer * hi - sum : (offer * hi - sum) / left * 1.4;
          const list = pool.filter(it => { const w = worthOf(it); return w >= min && w <= max && got.filter(g => g === it).length < 2; });
          if (!list.length) return null;
          const it = draw(list);
          got.push(it);
          sum += worthOf(it);
        }
        if (sum < offer * lo || sum > offer * hi) return null;
        return got;
      };
      const lead = keep.map(e => e.assetId);
      const now = st.look.map(e => e.assetId).sort().join(',');
      const found = new Map();
      for (let tries = 0; tries < 1500 && found.size < 40; tries++) {
        const n = sizes[Math.floor(Math.random() * sizes.length)];
        const [lo, hi] = goalBand(goal, tries < 900 ? 0.05 : 0.12);
        const got = combo(n, lo, hi);
        if (!got) continue;
        const key = lead.concat(got.map(it => String(it.id))).sort().join(',');
        if (key === now || found.has(key)) continue;
        const u = offUsd > 0 ? (keepUsd + got.reduce((t, it) => t + usdOf(it), 0)) / offUsd : goal;
        const v = offVal > 0 ? (keepVal + got.reduce((t, it) => t + valOf(it), 0)) / offVal : goal;
        if (goal >= 1 ? u < 1 || v < 1 : u > 1 || v > 1) continue;
        found.set(key, { got, miss: Math.abs(u - goal) + Math.abs(v - goal) });
      }
      const best = [...found.values()].sort((x, y) => x.miss - y.miss).slice(0, 5);
      const picked = best.length ? best[Math.floor(Math.random() * best.length)].got : null;
      if (!picked) return hint(keep.length ? lt('No adds found that bring this to {pct}. Try another % or different items.', { pct: pctText() }) : lt('No upgrades found for this offer. Try offering a bit more or less.'), true);
      st.look = keep.concat(picked.map(it => ({ kind: 'item', assetId: String(it.id), add: true })));
      st.rangeFrom = '';
      st.rangeTo = '';
      st.rangeCount = '';
      for (const f of [rFrom, rTo, rCount]) if (f && f.input) f.input.value = '';
      picks();
    }

    function pctFill() {
      if (st.fill !== 'pct' || st.look.length >= 4) return null;
      const valOf = it => itemValue(it) || it.rap || 0;
      const offer = st.off.reduce((t, e) => t + (e.kind === 'robux' ? afterTax(e.amount) : e.kind === 'item' ? valOf(itemInfo(e.assetId)) : 0), 0);
      if (!(offer > 0)) return null;
      const [lo, hi] = goalBand(1 + upPct(), 0.05);
      const fixed = st.look.reduce((t, e) => t + (e.kind === 'item' ? valOf(itemInfo(e.assetId)) : 0), 0) + afterTax(st.ask);
      return { lo: offer * lo - fixed, hi: offer * hi - fixed, sizes: addSizes(st.look.length), pct: true };
    }

    function fillTarget() {
      const r = range();
      return r && typeof r === 'object' ? r : pctFill();
    }

    function defaultHint() {
      return lt('Each person gets their own trade. RoUtility checks their inventory right before sending and skips anyone who no longer has the item. Keep this tab open while it sends.');
    }

    function choose(options, current, onChange) {
      return menuButton(() => (options.find(o => o.value === current) || options[0]).label, [{ items: options, current: () => current, pick: onChange }]);
    }

    function ownedText([a, b] = st.owned) {
      const top = OWNED.length - 1;
      if (!a && b === top) return lt('Any length');
      if (b === top) return lt('{time} or more', { time: lt(OWNED[a][1]) });
      if (!a) return lt('Up to {time}', { time: lt(OWNED[b][1]) });
      return lt('{from} to {to}', { from: lt(OWNED[a][1]), to: lt(OWNED[b][1]) });
    }

    function ownedPick() {
      const top = OWNED.length - 1;
      const least = [0, 2, 4, 7].map(i => [i, top]);
      const most = [4, 7].map(i => [0, i]);
      const key = pair => pair.join('-');
      if (![...least, ...most].some(pair => pair[0] === st.owned[0] && pair[1] === st.owned[1])) st.ownedCustom = true;
      const now = () => (st.ownedCustom ? 'custom' : key(st.owned));
      const set = (v) => {
        if (v === 'custom') st.ownedCustom = true;
        else { st.owned = v.split('-').map(Number); st.ownedCustom = false; }
        paintOpts();
      };
      return menuButton(() => (st.ownedCustom ? lt('Custom') : ownedText()), [
        { title: lt('Owned at least'), items: least.map(pair => ({ value: key(pair), label: ownedText(pair) })), current: now, pick: set },
        { title: lt('Owned at most'), items: most.map(pair => ({ value: key(pair), label: ownedText(pair) })), current: now, pick: set },
        { items: [{ value: 'custom', label: lt('Custom') }], current: now, pick: set },
      ]);
    }

    function ownedSlider() {
      const top = OWNED.length - 1;
      const custom = el('div', 'routility-mass-owned-custom');
      const value = el('span', 'text-body-medium content-default routility-mass-owned-val');
      const track = el('div', 'routility-mass-owned-track');
      const ends = el('div', 'routility-mass-owned-ends text-caption-medium content-muted');
      ends.append(el('span', null, lt('0 days')), el('span', null, lt('5+ years')));
      const make = (i, name) => {
        const input = el('input', 'routility-mass-owned-input');
        input.type = 'range';
        input.min = '0';
        input.max = String(top);
        input.step = '1';
        input.value = String(st.owned[i]);
        input.disabled = !!st.job;
        input.setAttribute('aria-label', name);
        input.addEventListener('input', () => {
          let v = Number(input.value);
          v = i ? Math.max(v, st.owned[0] + 1) : Math.min(v, st.owned[1] - 1);
          input.value = String(v);
          st.owned[i] = v;
          paint();
        });
        return input;
      };
      const lo = make(0, lt('Owned at least'));
      const hi = make(1, lt('Owned at most'));
      const paint = () => {
        track.style.setProperty('--rt-lo', (st.owned[0] / top * 100) + '%');
        track.style.setProperty('--rt-hi', (st.owned[1] / top * 100) + '%');
        lo.style.zIndex = st.owned[0] >= top - 1 ? '3' : '';
        value.textContent = ownedText();
      };
      track.addEventListener('pointerdown', (e) => {
        if (st.job || e.target !== track) return;
        const r = track.getBoundingClientRect();
        const v = Math.round(Math.max(0, Math.min(1, (e.clientX - r.left - 10) / (r.width - 20))) * top);
        const i = Math.abs(v - st.owned[0]) <= Math.abs(v - st.owned[1]) && v <= st.owned[1] - 1 ? 0 : 1;
        st.owned[i] = i ? Math.max(v, st.owned[0] + 1) : v;
        (i ? hi : lo).value = String(st.owned[i]);
        paint();
      });
      track.append(lo, hi);
      custom.append(value, track, ends);
      paint();
      return custom;
    }

    function ownedBounds() {
      const [a, b] = st.owned;
      const now = Date.now() / 1000;
      return { newest: a ? now - OWNED[a][0] * 86400 : Infinity, oldest: b < OWNED.length - 1 ? now - OWNED[b][0] * 86400 : 0 };
    }

    function paintOpts() {
      const busy = !!st.job;
      const field = (label, control) => {
        const f = el('div', 'routility-mass-f');
        f.append(el('span', 'text-caption-medium content-muted routility-mass-f-label', label), control);
        return f;
      };
      const reset = async () => {
        if (st.job) return;
        const { all } = await toStore();
        delete all[myId()];
        chrome.storage.local.set({ [TO_KEY]: all });
        st.skip.recent = false;
        st.skip.pending = false;
        st.resume = null;
        paintOpts();
        paintStart();
        hint(lt('Mass Send forgot who you sent to, so your next run can send them a new offer. Their earlier trades stay in your Outbound list.'));
      };
      const skipCount = () => MASS_SKIPS.filter(([k]) => st.skip[k]).length;
      const skipMenu = menuButton(() => (skipCount() ? ltn(skipCount(), '{n} group', '{n} groups', { n: formatNumber(skipCount()) }) : lt('None')), [
        { multi: true, items: MASS_SKIPS.map(([k, label]) => ({ label: lt(label), on: () => st.skip[k], toggle: () => { st.skip[k] = !st.skip[k]; } })) },
      ], { label: lt('Reset who I’ve sent to'), run: reset });
      const neverCount = () => ADD_NEVER.filter(([k]) => st.adds.never[k]).length + (st.adds.count !== 'any' ? 1 : 0);
      const shuffleMenu = menuButton(() => lt((ADD_DEMAND.find(([k]) => k === st.adds.demand) || ADD_DEMAND[0])[1]) + (neverCount() ? ' +' + neverCount() : ''), [
        { items: ADD_DEMAND.map(([k, label]) => ({ value: k, label: lt(label) })), current: () => st.adds.demand, pick: (v) => { st.adds.demand = v; saveAdds(); paintOpts(); } },
        { title: lt('How many items'), items: [{ value: 'any', label: lt('Any number') }, { value: 'up', label: lt('Upgrade') }, { value: 'down', label: lt('Downgrade') }].concat([1, 2, 3, 4].map(n => ({ value: String(n), label: ltn(n, '{n} item', '{n} items', { n: formatNumber(n) }) }))), current: () => st.adds.count, pick: (v) => { st.adds.count = v; saveAdds(); paintOpts(); } },
        { title: lt('Never add'), multi: true, items: ADD_NEVER.map(([k, label]) => ({ label: lt(label), on: () => !!st.adds.never[k], toggle: () => { st.adds.never[k] = !st.adds.never[k]; saveAdds(); } })) },
      ]);
      const line1 = el('div', 'routility-mass-line');
      const theirs = field(lt('Their items worth'), rangeFields);
      theirs.dataset.rtTip = lt('Fills empty You Want boxes with their own items worth this much. Leave blank to skip.');
      const addsField = field(lt('Ask for adds'), choose([{ value: '', label: lt('No') }, { value: 'pct', label: lt('To reach Upgrade %') }], st.fill, (v) => { st.fill = v; saveAdds(); picks(); }));
      addsField.dataset.rtTip = lt('Fills empty You Want boxes with items from each person’s inventory, so your whole ask lands around your Upgrade % over your offer. Items you picked count toward it.');
      line1.append(addsField, theirs, el('span', 'routility-mass-line-div'));
      line1.append(field(lt('Find people in'), choose(MASS_SOURCES.map(([k, label]) => ({ value: k, label: lt(label) })), st.source, (v) => { st.source = v; paintOpts(); })));
      if (st.source === 'owners') line1.append(field(lt('Online in the last'), choose(MASS_ACTIVE.map(([k, label]) => ({ value: k, label: lt(label) })), st.active, (v) => { st.active = v; paintOpts(); })));
      line1.append(field(lt('Send up to'), choose(MASS_COUNTS.map(n => ({ value: n, label: ltn(n, '{n} trade', '{n} trades', { n: formatNumber(n) }) })), st.max, (v) => { st.max = v; paintOpts(); })));
      const line2 = el('div', 'routility-mass-line');
      if (st.source === 'owners') line2.append(field(lt('Owned for'), ownedPick()));
      line2.append(field(lt('Skip'), skipMenu));
      const worth = finput(lt('Anyone'), { max: 14 });
      worth.classList.add('routility-mass-range-val');
      const worthLogo = el('img', 'routility-val-logo routility-mass-range-logo');
      worthLogo.alt = '';
      worthLogo.src = chrome.runtime.getURL('assets/icons/logo.png');
      worth.insertBefore(worthLogo, worth.input);
      worth.input.value = st.skipWorth;
      worth.input.addEventListener('input', () => {
        worth.input.value = worth.input.value.replace(/[^\d.,kmbKMB]/g, '');
        st.skipWorth = worth.input.value.trim();
        saveAdds();
      });
      const worthField = field(lt('Skip people worth over'), worth);
      worthField.dataset.rtTip = lt('Skips anyone whose inventory is worth more than this Value on routility.io.');
      const most = finput(lt('Any number'), { inputmode: 'numeric', max: 6 });
      most.classList.add('routility-mass-range-val');
      most.input.value = st.skipAds;
      most.appendChild(el('span', 'text-body-medium content-muted routility-mass-pct-sign', lt('ads')));
      most.input.addEventListener('input', () => {
        most.input.value = most.input.value.replace(/\D/g, '');
        st.skipAds = most.input.value;
        saveAdds();
      });
      const mostField = field(lt('Skip people with over'), most);
      mostField.dataset.rtTip = lt('Skips anyone with more trade ads than this on routility.io. Ads posted with Discord aren’t counted.');
      line2.append(worthField, mostField, field(lt('Shuffle picks'), shuffleMenu));
      line2.append(field(lt('Before sending'), choose([{ value: 'send', label: lt('Send right away') }, { value: 'review', label: lt('Let me review each trade') }], st.review ? 'review' : 'send', (v) => { st.review = v === 'review'; saveAdds(); paintOpts(); })));
      const gap = field(lt('Time between trades'), choose(MASS_GAPS.map(([k, label]) => ({ value: k, label: lt(label) })), st.gap, (v) => { st.gap = v; saveAdds(); paintOpts(); }));
      gap.dataset.rtTip = lt('Sending slower makes Roblox less likely to flag your account for automated activity.');
      line2.append(gap);
      const codes = finput(st.backup.length ? ltn(st.backup.length, '{n} code left', '{n} codes left', { n: formatNumber(st.backup.length) }) : lt('Paste codes'), { max: 400 });
      codes.input.autocomplete = 'one-time-code';
      codes.input.name = 'routility-backup-codes';
      codes.input.setAttribute('data-lpignore', 'true');
      codes.input.setAttribute('data-1p-ignore', 'true');
      codes.input.setAttribute('data-form-type', 'other');
      codes.classList.add('routility-mass-backup');
      let byHand = false;
      for (const ev of ['keydown', 'paste', 'drop']) codes.input.addEventListener(ev, () => { byHand = true; });
      codes.input.addEventListener('change', () => {
        if (!byHand) { codes.input.value = ''; return; }
        byHand = false;
        const list = codes.input.value.split(/[\s,;]+/).map(x => x.replace(/[^a-z0-9-]/gi, '').replace(/^-+|-+$/g, '')).filter(x => x.replace(/-/g, '').length >= 6 && x.length <= 24);
        st.backup = [...new Set(list)].slice(0, 10);
        codes.input.value = '';
        codes.input.placeholder = st.backup.length ? ltn(st.backup.length, '{n} code left', '{n} codes left', { n: formatNumber(st.backup.length) }) : lt('Paste codes');
        codes.input.setAttribute('aria-label', codes.input.placeholder);
        hint(st.backup.length ? ltn(st.backup.length, 'Mass Send will use your {n} backup code when Roblox asks to check it’s you. It forgets it when you close this tab.', 'Mass Send will use your {n} backup codes when Roblox asks to check it’s you. It forgets them when you close this tab.', { n: formatNumber(st.backup.length) }) : lt('No backup codes found. Paste the codes from Roblox’s 2-Step settings.'), !st.backup.length);
      });
      const backup = field(lt('Backup codes'), codes);
      backup.dataset.rtTip = lt('Optional. Paste up to 10 of your Roblox 2-Step backup codes and Mass Send uses one each time Roblox asks, so it keeps sending without you. They’re never saved.');
      line2.append(backup);
      const rows = [line1, line2];
      if (st.source === 'owners' && st.ownedCustom) rows.push(ownedSlider());
      opts.replaceChildren(...rows);
      opts.querySelectorAll('button, input').forEach(b => { b.disabled = busy; });
      const full = st.look.length >= 4 || st.fill === 'pct';
      for (const f of [rFrom, rTo, rCount]) f.input.disabled = busy || full;
      rangeFields.classList.toggle('routility-mass-range-off', full);
      reach.textContent = st.source === 'owners' ? lt('People who own what you want, from RoUtility’s owner list') : lt('People whose ads on routility.io offer what you want');
    }

    function paintSlots(side) {
      const list = st[side.key];
      if (side.key === 'off') {
        const n = fillSlots(side.slots, list, (e) => { if (st.job) return; st.off = list.filter(x => x !== e); picks(); }, () => side.search.input.focus(), { cap: false, noCash: true });
        const robux = list.find(e => e.kind === 'robux');
        if (side.amount && document.activeElement !== side.amount.input) side.amount.input.value = robux ? formatNumber(robux.amount) : '';
        side.count.textContent = lt('{count} of {max}', { count: n, max: 4 });
      } else {
        if (side.amount && document.activeElement !== side.amount.input) side.amount.input.value = st.ask > 0 ? formatNumber(st.ask) : '';
        side.count.textContent = lt('{count} of {max}', { count: list.length, max: 4 });
        side.slots.style.gridTemplateColumns = '';
        side.slots.replaceChildren(...Array.from({ length: 4 }, (_, i) => {
          const e = list[i];
          const b = slotView(e, () => { if (st.job) return; st[side.key] = list.filter(x => x !== e); picks(); }, { cap: false });
          if (!e) b.addEventListener('click', () => side.search.input.focus());
          if (!e && fillTarget()) {
            b.classList.add('routility-mass-slot-range');
            b.appendChild(el('span', 'routility-mass-slot-note text-label-small content-muted', lt('Their items')));
          }
          return b;
        }));
      }
      if (side.key === 'look') {
        const full = list.length >= 4 || st.fill === 'pct';
        for (const f of [rFrom, rTo, rCount]) f.input.disabled = !!st.job || full;
        rangeFields.classList.toggle('routility-mass-range-off', full);
      }
      const items = list.filter(e => e.kind === 'item').map(e => itemInfo(e.assetId));
      const robux = side.key === 'look' ? st.ask || 0 : list.filter(e => e.kind === 'robux').reduce((n, e) => n + e.amount, 0);
      const usdSum = items.reduce((n, it) => n + (it.usd || 0), 0) + robux * window.RoUtilityUI.robuxRate(settings);
      const rapSum = items.reduce((n, it) => n + (it.rap || 0), 0);
      const valSum = items.reduce((n, it) => n + (itemValue(it) || it.rap || 0), 0) + afterTax(robux);
      const r = side.key === 'look' ? fillTarget() : null;
      let extra = null;
      if (r && r.hi > 0) {
        extra = el('span', 'text-label-medium content-muted routility-mass-range-sum');
        const logo = el('img', 'routility-val-logo routility-mass-range-logo');
        logo.alt = '';
        logo.src = chrome.runtime.getURL('assets/icons/logo.png');
        const lo = compact(Math.max(0, Math.round(r.lo)));
        const hi = compact(Math.round(r.hi));
        extra.append(document.createTextNode('+'), logo, document.createTextNode(lo + '–' + hi));
        extra.dataset.rtTip = lt('+ {from}–{to} from their items', { from: lo, to: hi });
      }
      side.total.replaceChildren(...(list.length ? [totals(usdSum, rapSum, valSum)] : []), ...(extra ? [extra] : []));
      side.tax.replaceChildren(...(robux > 0 ? [taxNote(robux)] : []));
    }

    function paintGrid(side) {
      const q = side.search.input.value.trim().toLowerCase();
      const words = q ? q.split(/\s+/) : [];
      const match = (name, extra) => words.every(w => (name + ' ' + (extra || '')).toLowerCase().includes(w));
      const full = goods(st[side.key]).length >= 4;
      if (side.key === 'off') {
        if (st.mine === null) return side.grid.replaceChildren(...Array.from({ length: 12 }, skTile));
        if (st.mine.failed) return side.grid.replaceChildren(itemsNote(loadMine));
        if (st.mine.hidden) return side.grid.replaceChildren(el('div', 'routility-ads-grid-note text-body-small content-muted', lt('Your inventory is private, so your limiteds can’t be listed. Make it visible to everyone in Roblox privacy settings.')));
        const list = st.mine.items.map(x => ({ x, it: itemInfo(x.assetId, x.name) })).filter(({ it }) => match(it.name, it.acr)).sort((a, b) => (b.it.usd || 0) - (a.it.usd || 0));
        if (!list.length) return side.grid.replaceChildren(el('div', 'routility-ads-grid-note text-body-small content-muted', st.mine.items.length ? lt('No limiteds match that.') : lt('You don’t have any limiteds to offer.')));
        return side.grid.replaceChildren(...list.slice(0, 120).map(({ x, it }) => {
          const on = st.off.some(e => e.uaid === x.uaid);
          return itemCard(it, { key: x.uaid, picked: on, serial: x.serial, onHold: x.onHold, disabled: !!st.job || x.onHold || (!on && full), onClick: () => {
            if (st.off.some(e => e.uaid === x.uaid)) st.off = st.off.filter(e => e.uaid !== x.uaid);
            else if (goods(st.off).length < 4) st.off.push({ kind: 'item', assetId: x.assetId, uaid: x.uaid });
            picks();
          } });
        }));
      }
      if (!s.items.length) return side.grid.replaceChildren(...(s.itemsFailed ? [el('div', 'routility-ads-grid-note text-body-small content-muted', lt('Couldn’t load the item list. Refresh the page to try again.'))] : Array.from({ length: 12 }, skTile)));
      const list = s.items.filter(i => match(i.name, (i.acr || '') + ' ' + i.id)).sort((a, b) => (b.usd || 0) - (a.usd || 0));
      if (!list.length) return side.grid.replaceChildren(el('div', 'routility-ads-grid-note text-body-small content-muted', lt('No limiteds match that.')));
      side.grid.replaceChildren(...list.slice(0, 120).map(it => {
        const id = String(it.id);
        const count = st.look.filter(e => e.assetId === id).length;
        return itemCard(it, { key: id, picked: count > 0, count, disabled: !!st.job || full, lockMinus: !!st.job, onClick: () => {
          if (st.job) return;
          if (goods(st.look).length < 4) st.look.push({ kind: 'item', assetId: id });
          picks();
        }, onMinus: () => {
          if (st.job) return;
          const at = st.look.findIndex(e => e.assetId === id);
          if (at >= 0) st.look.splice(at, 1);
          picks();
        } });
      }));
    }

    function sideRap(list) {
      return list.reduce((t, e) => t + (e.kind === 'item' ? itemInfo(e.assetId).rap || 0 : 0), 0);
    }

    function range() {
      if (st.fill === 'pct' || st.look.length >= 4 || (!st.rangeFrom && !st.rangeTo)) return null;
      const parse = (v) => {
        let t = String(v || '').trim().toLowerCase();
        if (/^\d+,\d{1,2}[kmb]?$/.test(t)) t = t.replace(',', '.');
        const m = t.replace(/[,\s]/g, '').match(/^(\d+(?:\.\d+)?)([kmb])?$/);
        return m ? Math.round(Number(m[1]) * ({ k: 1e3, m: 1e6, b: 1e9 }[m[2]] || 1)) : NaN;
      };
      const a = parse(st.rangeFrom);
      const c = parse(st.rangeTo);
      if (!(a > 0) || !(c > 0)) return 'bad';
      const count = st.rangeCount ? Number(st.rangeCount) : 0;
      if (st.rangeCount && !(count >= 1 && count <= 4 - st.look.length)) return 'count';
      return { lo: Math.min(a, c), hi: Math.max(a, c), count };
    }

    function worthLimit() {
      const t = String(st.skipWorth || '').trim().toLowerCase();
      const unit = { k: 1e3, m: 1e6, b: 1e9 }[t.slice(-1)];
      return unit ? Math.round(window.RoUtilityUI.parseAmount(t.slice(0, -1)) * unit) : window.RoUtilityUI.parseAmount(t, true);
    }

    function limitSig() {
      return JSON.stringify([worthLimit(), st.skipAds, st.adds, !!st.skip.fresh]);
    }

    function runSig() {
      return JSON.stringify([st.off, st.look, st.ask, st.rangeFrom, st.rangeTo, st.rangeCount, st.source, st.active, st.max, st.fill, st.fill === 'pct' ? upPct() : 0]);
    }

    function paintTest() {
      queueMicrotask(() => {
        test.hidden = !!st.job;
        test.disabled = !st.ready;
        savedPick.btn.disabled = !!st.job;
        results.querySelectorAll('button').forEach(b => { b.disabled = !!st.job || !!st.cancelling; });
        const can = !!(st.resume && !st.job && st.resume.sig === runSig());
        cont.hidden = !can;
        cont.disabled = !st.ready;
        start.classList.toggle('bg-action-emphasis', !can || !!st.job);
        start.classList.toggle('content-action-emphasis', !can || !!st.job);
        start.classList.toggle('bg-action-standard', can && !st.job);
        start.classList.toggle('content-action-standard', can && !st.job);
      });
    }

    function paintStart() {
      paintStartBase();
      st.ready = !st.job && !start.disabled;
      queueBtn.disabled = !st.ready;
      midBtn.disabled = queueBtn.disabled;
      const waiting = st.queue.filter(q => q.state === 'waiting').length;
      if (st.job || !waiting || (st.allow && st.allow.canTrade === false)) return;
      start.disabled = false;
      st.blocked = null;
      if (!queueBtn.disabled) return;
      hint(ltn(waiting, '{n} mass send is waiting in the queue. Press Start Sending to run it.', '{n} mass sends are waiting in the queue. Press Start Sending to run them.', { n: formatNumber(waiting) }));
    }

    function paintStartBase() {
      paintTest();
      st.blocked = null;
      if (st.job) {
        start.label.textContent = st.job.stop ? lt('Stopping') : lt('Stop');
        start.disabled = st.job.stop;
        start.classList.remove('bg-action-emphasis', 'content-action-emphasis');
        start.classList.add('bg-system-alert', 'content-inverse-emphasis');
        return;
      }
      start.label.textContent = lt('Start Sending');
      start.classList.add('bg-action-emphasis', 'content-action-emphasis');
      start.classList.remove('bg-system-alert', 'content-inverse-emphasis');
      const items = st.off.filter(e => e.kind === 'item');
      const free = st.allow && st.allow.freeTradesAllowance;
      const limited = free && Number(free.limit) > 0 && Number(free.remaining) >= 0;
      const ranged = range();
      const filled = pctFill();
      const wantOk = st.look.length > 0 || (ranged && typeof ranged === 'object') || !!filled;
      start.disabled = !items.length || !wantOk;
      if (st.allow && st.allow.canTrade === false) {
        start.disabled = true;
        return block(lt('You can’t trade right now'), true);
      }
      if (limited && Number(free.remaining) === 0) {
        start.disabled = true;
        return block(lt('You’re out of free trades this month, so Roblox won’t send more. Roblox Plus gives unlimited trades.'), true);
      }
      const rangeMsg = ranged === 'bad' ? lt('Fill in both From and To, or leave both blank.') : ranged === 'count' ? ltn(4 - st.look.length, 'How many can be 1, since you have {n} empty box under You Want.', 'How many can be 1 to {n}, the empty boxes under You Want.', { n: 4 - st.look.length }) : '';
      if (rangeMsg) {
        start.disabled = true;
        return block(rangeMsg, true);
      }
      if (!items.length || !wantOk) return block(lt('Pick at least one of your items, and at least one item you want, a value range for their items, or Ask for adds. Roblox needs an item on each side of a trade.'));
      const fillMsg = !filled ? '' : filled.hi < 0 ? lt('The items you want already add up to more than your offer {pct}. Raise the % or remove an item.', { pct: pctText() }) : filled.lo > 0 && !filled.sizes.length ? lt('Your Shuffle picks setting for how many items leaves no room for adds. Change it or remove an item from You Want.') : '';
      if (fillMsg) {
        start.disabled = true;
        return block(fillMsg, true);
      }
      const give = sideRap(items) + (st.off.find(e => e.kind === 'robux')?.amount || 0);
      const get = sideRap(st.look) + (st.ask || 0);
      const ratio = Number(st.meta && st.meta.minValueRatio) || 0;
      if (!filled && ratio > 0 && give > 0 && get > 0 && (give < get * ratio || get < give * ratio)) return hint(lt('Roblox only sends trades where each side’s RAP is at least {pct}% of the other’s, so this offer would be refused.', { pct: Math.round(ratio * 100) }), true);
      if (st.today !== null && st.today >= DAILY) {
        start.disabled = true;
        return block(lt('You’ve sent about {max} trades in the last 24 hours, which is Roblox’s limit. Try again later.', { max: DAILY }), true);
      }
      paintLeft();
    }

    function paintLeft() {
      const free = st.allow && st.allow.freeTradesAllowance;
      const limited = free && Number(free.limit) > 0 && Number(free.remaining) >= 0;
      const notes = [];
      if (st.today !== null) notes.push(lt('{left} of {max} trades left today', { left: formatNumber(Math.max(0, DAILY - st.today)), max: DAILY }) + '.');
      if (limited) notes.push(lt('{left} of {limit} free trades left this month', { left: Number(free.remaining), limit: free.limit }) + '.');
      hint(notes.length ? notes.join(' ') + ' ' + defaultHint() : '');
    }

    function paint() {
      paintSlots(sides.off);
      paintSlots(sides.look);
      paintGrid(sides.off);
      paintGrid(sides.look);
      paintOpts();
      paintStart();
      root.classList.toggle('routility-mass-busy', !!st.job);
    }

    function picks() {
      paintSlots(sides.off);
      paintSlots(sides.look);
      syncCards(sides.off.grid, k => st.off.some(e => e.uaid === k), goods(st.off).length >= 4, st.job);
      syncCounts(sides.look.grid, id => st.look.filter(e => e.assetId === id).length, goods(st.look).length >= 4, st.job);
      paintOpts();
      paintStart();
      root.classList.toggle('routility-mass-busy', !!st.job);
    }

    const over = (job) => job.stop || job.limited;

    async function pace(job) {
      const turn = (job.turn || Promise.resolve()).then(async () => {
        const left = () => Math.max((job.lastCall || 0) + (job.pace || 1000), job.pausedUntil || 0) - Date.now();
        while (!over(job) && left() > 0) await wait(Math.min(250, left()));
        job.lastCall = Date.now();
      });
      job.turn = turn;
      await turn;
    }

    async function robloxGet(url, job) {
      for (let tries = 0; tries < 4 && !over(job); tries++) {
        await pace(job);
        if (over(job)) break;
        let r;
        try {
          r = await window.RoUtilityNet.nativeFetch(url, { credentials: 'include' });
        } catch {
          await wait(1500);
          continue;
        }
        if (r.status === 429) {
          if (!(await cooldown(job, Number(r.headers.get('retry-after'))))) break;
          tries--;
          continue;
        }
        job.limits = 0;
        if (r.status >= 500 && tries === 0) continue;
        return { status: r.status, body: r.ok ? await r.json().catch(() => null) : null };
      }
      return { status: 0, body: null };
    }

    async function cooldown(job, retryAfter) {
      job.limits = (job.limits || 0) + 1;
      job.limitedTimes = (job.limitedTimes || 0) + 1;
      job.pace = Math.min((job.pace || 1000) * 2, 8000);
      const secs = Math.max(retryAfter || 0, 60);
      if (job.limits > 1 || job.limitedTimes > 2 || secs > 300) {
        job.limited = true;
        return false;
      }
      const until = Date.now() + secs * 1000;
      job.pausedUntil = until;
      const was = statusText;
      setStatus(lt('Roblox asked to slow down. Sending resumes at {time}.', { time: clock(until) }));
      while (!over(job) && Date.now() < until) await wait(500);
      setStatus(was);
      return !over(job);
    }

    async function ourData(id, job) {
      for (let tries = 0; tries < 3 && !over(job); tries++) {
        const d = await request({ type: 'massCheck', id }, x => x !== undefined);
        if (d && !d.retryAfter) return d;
        if (!d) {
          await wait(1500);
          continue;
        }
        const until = Date.now() + Math.min(d.retryAfter, 120) * 1000;
        const was = statusText;
        setStatus(lt('RoUtility is busy. Checking resumes at {time}.', { time: clock(until) }));
        while (!over(job) && Date.now() < until) await wait(500);
        setStatus(was);
      }
      return null;
    }

    function bestAdds(fill, pool) {
      return fill.pct ? fill.sizes.reduce((b, n) => b || pick(pool, fill.lo, fill.hi, n, n), null) : pick(pool, fill.lo, fill.hi, 4 - st.look.length, fill.count);
    }

    function failsOurs(d) {
      if (d.private) return lt('Their inventory is private');
      const maxWorth = worthLimit();
      if (maxWorth > 0 && d.value > maxWorth) return lt('Worth {value}, over your limit', { value: compact(d.value) });
      if (!d.complete) return '';
      const need = new Map();
      for (const e of st.look) need.set(e.assetId, (need.get(e.assetId) || 0) + 1);
      const items = new Map(d.items.map(x => [x.id, x]));
      for (const [a, n] of need) {
        if (!/^\d+$/.test(a) || (s.byId.get(a) || {}).bundleId) continue;
        const x = items.get(a);
        if (!x || x.total < n) return lt('Doesn’t have {item} anymore', { item: itemInfo(a).name });
        if (x.free < n) return lt('{item} is on hold', { item: itemInfo(a).name });
      }
      const fill = fillTarget();
      if (!fill || (fill.pct && fill.lo <= 0 && st.look.length)) return '';
      const pool = [];
      for (const x of d.items) {
        const info = s.byId.get(x.id);
        const worth = info ? itemValue(info) || info.rap || 0 : 0;
        if (!(worth > 0) || !addOk(info)) continue;
        for (let k = Math.min(x.free - (need.get(x.id) || 0), 4); k > 0; k--) pool.push({ id: x.id, worth, name: info.name });
      }
      if (bestAdds(fill, pool)) return '';
      return st.fill === 'pct' ? lt('Nothing of theirs adds up to your Upgrade %') : lt('Nothing of theirs fits the range');
    }

    let statusText = '';
    function setStatus(text) {
      const job = st.job;
      if (text !== undefined) statusText = text;
      if (!job) return;
      const cap = job.cap || st.max;
      status.textContent = statusText || lt('Sent {sent} of {max}, skipped {skipped}', { sent: formatNumber(job.sent), max: formatNumber(cap), skipped: formatNumber(job.skipped) });
      fill.style.width = Math.min(100, job.sent / cap * 100) + '%';
      const q = st.queue.find(x => x.job === job);
      const card = q && queueBox.querySelectorAll('.routility-mass-q-card')[st.queue.indexOf(q)];
      if (card) {
        card.querySelector('.routility-mass-q-status').textContent = queueText(q);
        queueBar(q, card);
      }
    }

    function addRow(c) {
      const li = el('li', 'routility-clean-item routility-clean-working');
      const names = el('span', 'routility-clean-item-names');
      const link = el('a', 'text-label-medium content-emphasis text-truncate-end', c.name ? '@' + c.name : lt('User {id}', { id: c.id }));
      link.href = `https://www.roblox.com/users/${c.id}/profile`;
      link.target = '_blank';
      link.rel = 'noopener';
      names.appendChild(link);
      const info = el('span', 'text-caption-medium content-muted routility-clean-item-info', lt('Checking'));
      const face = el('span', 'routility-mass-face');
      const who = el('span', 'routility-mass-who');
      who.append(face, names);
      li.append(who, info);
      list.prepend(li);
      while (list.children.length > 200) list.lastChild.remove();
      const done = (kind, text) => {
        li.classList.remove('routility-clean-working');
        li.classList.add('routility-mass-' + kind);
        info.textContent = text;
      };
      done.face = () => {
        face.classList.add('routility-sk', 'routility-sk-circle');
        request({ type: 'getHeadshots', ids: [String(c.id)] }, r => r && typeof r === 'object').then(pics => {
          const src = pics && pics[String(c.id)];
          if (!src) return face.classList.remove('routility-sk', 'routility-sk-circle');
          const img = el('img', 'routility-fade');
          img.alt = '';
          img.addEventListener('load', () => { img.classList.add('routility-loaded'); face.classList.remove('routility-sk'); }, { once: true });
          img.src = src;
          face.appendChild(img);
        });
      };
      let codeNote = null;
      let codeErr = '';
      done.codeError = (text) => { codeErr = text; };
      done.code = (text, key, ways, typed) => new Promise((res) => {
        const job = st.job;
        info.textContent = text;
        info.classList.add('routility-mass-asking');
        const box = el('span', 'routility-mass-review routility-mass-code');
        const field = typed ? finput(lt('Backup code'), { max: 24 }) : finput(lt('6-digit code'), { inputmode: 'numeric', max: 8 });
        field.classList.add('routility-mass-code-field');
        field.input.autocomplete = 'one-time-code';
        const go = fbutton(lt('Verify'), 'bg-action-emphasis content-action-emphasis');
        const no = fbutton(lt('Cancel'), 'bg-shift-300 content-action-utility');
        codeNote = el('span', 'text-caption-medium routility-mass-code-note', codeErr);
        codeNote.hidden = !codeErr;
        codeErr = '';
        const other = ways && ways.length ? menuButton(() => lt('Use another way'), () => [{ plain: true, items: ways.map(w => ({ label: w.label, run: () => end({ use: w.value }) })) }]) : null;
        if (other) box.append(other);
        if (key) box.append(no, go);
        else box.append(field, no, go);
        li.append(box, codeNote);
        li.classList.add('routility-mass-reviewing');
        setStatus(lt('Roblox wants to check it’s really you'));
        const end = (v) => {
          box.remove();
          codeNote.remove();
          codeNote = null;
          li.classList.remove('routility-mass-reviewing');
          info.classList.remove('routility-mass-asking');
          if (job) job.wake = null;
          setStatus('');
          res(v);
        };
        const clean = (v) => (typed ? v.replace(/[^a-z0-9-]/gi, '') : v.replace(/\D/g, ''));
        const submit = () => { if (key) return end('key'); const v = clean(field.input.value); if (v.replace(/-/g, '').length >= 6) return end(v); if (codeNote) { codeNote.textContent = typed ? lt('Enter your whole backup code.') : lt('Enter all 6 digits of the code.'); codeNote.hidden = false; } field.input.focus(); };
        field.input.addEventListener('input', () => { field.input.value = clean(field.input.value); if (codeNote) codeNote.hidden = true; });
        field.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
        go.addEventListener('click', submit);
        no.addEventListener('click', () => end(null));
        if (job) job.wake = () => end(null);
        (key ? go : field.input).focus();
      });
      done.ask = (text) => new Promise((res) => {
        const job = st.job;
        info.textContent = text;
        info.classList.add('routility-mass-asking');
        const btns = el('span', 'routility-mass-review');
        const go = fbutton(lt('Send'), 'bg-action-emphasis content-action-emphasis');
        const no = fbutton(lt('Skip'), 'bg-shift-300 content-action-utility');
        btns.append(no, go);
        li.appendChild(btns);
        li.classList.add('routility-mass-reviewing');
        setStatus(lt('Check this trade, then press Send or Skip'));
        const end = (v) => {
          btns.remove();
          li.classList.remove('routility-mass-reviewing');
          info.classList.remove('routility-mass-asking');
          if (job) job.wake = null;
          setStatus('');
          res(v);
        };
        go.addEventListener('click', () => end('send'));
        no.addEventListener('click', () => end('skip'));
        if (job) job.wake = () => end('stop');
        go.focus();
      });
      return done;
    }

    async function outbound(job) {
      const partners = new Set();
      const recent = new Map();
      let cursor = '';
      for (let p = 0; p < 15 && !over(job); p++) {
        const r = await robloxGet(`https://trades.roblox.com/v1/trades/outbound?sortOrder=Desc&limit=100${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`, job);
        if (!r.body || !Array.isArray(r.body.data)) return { partners, recent, failed: p === 0 };
        for (const t of r.body.data) {
          if (t.user && t.user.id) partners.add(String(t.user.id));
          const at = new Date(t.created).getTime();
          if (Date.now() - at < DAY) recent.set(String(t.id), at);
        }
        cursor = r.body.nextPageCursor || '';
        if (!cursor) break;
      }
      return { partners, recent };
    }

    function sentStore() {
      return new Promise(res => chrome.storage.local.get(SENT_KEY, (v) => {
        const all = (v && v[SENT_KEY]) || {};
        const mine = all[myId()] || {};
        for (const [id, at] of Object.entries(mine)) if (!(Date.now() - at < DAY)) delete mine[id];
        res({ all, mine });
      }));
    }

    async function rememberSent(id) {
      const { all, mine } = await sentStore();
      mine[id] = Date.now();
      all[myId()] = mine;
      chrome.storage.local.set({ [SENT_KEY]: all });
    }

    function toStore() {
      return new Promise(res => chrome.storage.local.get(TO_KEY, (v) => {
        const all = (v && v[TO_KEY]) || {};
        const mine = all[myId()] || {};
        for (const [id, at] of Object.entries(mine)) if (!(Date.now() - at < WEEK)) delete mine[id];
        res({ all, mine });
      }));
    }

    function blockStore() {
      return new Promise(res => chrome.storage.local.get(BLOCK_KEY, (v) => {
        const all = (v && v[BLOCK_KEY]) || {};
        const mine = all[myId()] || {};
        for (const [id, at] of Object.entries(mine)) if (!(Date.now() - at < WEEK)) delete mine[id];
        res({ all, mine });
      }));
    }

    async function rememberBlocked(id) {
      const { all, mine } = await blockStore();
      mine[String(id)] = Date.now();
      all[myId()] = mine;
      chrome.storage.local.set({ [BLOCK_KEY]: all });
    }

    async function rememberTo(id) {
      const { all, mine } = await toStore();
      mine[String(id)] = Date.now();
      all[myId()] = mine;
      chrome.storage.local.set({ [TO_KEY]: all });
    }

    function runStore() {
      return new Promise(res => chrome.storage.local.get(RUNS_KEY, (v) => {
        const all = (v && v[RUNS_KEY]) || {};
        const raw = all[myId()];
        const mine = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
        mine.runs = (Array.isArray(mine.runs) ? mine.runs : []).filter(r => r && Array.isArray(r.ids) && Date.now() - r.at < 14 * DAY).slice(0, 20);
        mine.cancel = [1, 2, 3].includes(mine.cancel) ? mine.cancel : 0;
        res({ all, mine });
      }));
    }

    let runWrite = Promise.resolve();
    function rememberRun(id) {
      const at = st.runAt;
      if (!at || !id) return;
      runWrite = runWrite.then(async () => {
        const { all, mine } = await runStore();
        let run = mine.runs.find(r => r.at === at);
        if (!run) {
          run = { at, ids: [] };
          mine.runs.unshift(run);
        }
        if (!run.ids.includes(id)) run.ids.push(id);
        all[myId()] = mine;
        await chrome.storage.local.set({ [RUNS_KEY]: all });
        if (st.job) paintResults(true);
      }).catch(() => {});
    }

    async function tradesSince(type, since) {
      const out = new Map();
      let cursor = '';
      for (let p = 0; p < 10; p++) {
        let body = null;
        try {
          const r = await fetch(`https://trades.roblox.com/v1/trades/${type}?sortOrder=Desc&limit=100${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`, { credentials: 'include' });
          if (r.ok) body = await r.json();
        } catch {}
        if (!body || !Array.isArray(body.data)) return p ? out : null;
        let older = false;
        for (const t of body.data) {
          if (new Date(t.created).getTime() < since - 120000) { older = true; continue; }
          out.set(String(t.id), String(t.status || ''));
        }
        cursor = body.nextPageCursor || '';
        if (!cursor || older) break;
      }
      return out;
    }

    async function declineOne(id) {
      for (let i = 0; i < 6; i++) {
        try {
          const r = await fetch(`https://trades.roblox.com/v1/trades/${id}/decline`, { method: 'POST', credentials: 'include', headers: massCsrf ? { 'x-csrf-token': massCsrf } : {} });
          if (r.status === 403 && r.headers.get('x-csrf-token')) { massCsrf = r.headers.get('x-csrf-token'); continue; }
          if (r.status === 429) { await wait(5000 * (i + 1)); continue; }
          return r.ok;
        } catch {
          await wait(1500);
        }
      }
      return false;
    }

    let resultsAt = 0;
    async function paintResults(light) {
      const ticket = ++resultsAt;
      const { mine } = await runStore();
      st.cancel = mine.cancel;
      const run = mine.runs.find(r => r.ids.length);
      if (!run) {
        results.hidden = true;
        return;
      }
      const [open, done, gone] = light ? [null, null, null] : await Promise.all([tradesSince('outbound', run.at), tradesSince('completed', run.at), tradesSince('inactive', run.at)]);
      if (ticket !== resultsAt) return;
      const n = { sent: run.ids.length, accepted: 0, countered: 0, declined: 0, waiting: 0 };
      const waiting = [];
      for (const id of run.ids) {
        if (open && open.has(id)) { n.waiting++; waiting.push(id); }
        else if (done && done.has(id)) n.accepted++;
        else if (gone && gone.get(id) === 'Countered') n.countered++;
        else if (gone && gone.has(id)) n.declined++;
      }
      const known = !!(open && done && gone);
      const stat = (value, text, cls) => {
        const b = el('span', 'text-body-small content-muted routility-mass-stat' + (cls ? ' ' + cls : ''));
        b.append(el('b', 'content-emphasis', formatNumber(value)), document.createTextNode(' ' + text));
        return b;
      };
      const stats = el('div', 'routility-mass-stats');
      stats.appendChild(el('span', 'text-caption-medium content-muted routility-mass-results-label', lt('Last run, {time}', { time: ago(run.at) })));
      stats.appendChild(stat(n.sent, lt('sent')));
      if (known) {
        stats.appendChild(stat(n.accepted, lt('accepted'), n.accepted ? 'routility-mass-stat-good' : ''));
        stats.appendChild(stat(n.countered, lt('countered')));
        stats.appendChild(stat(n.declined, lt('declined')));
        stats.appendChild(stat(n.waiting, lt('waiting')));
      }
      const dayText = (d) => d ? ltn(d, 'Cancel after {n} day', 'Cancel after {n} days', { n: formatNumber(d) }) : lt('Keep waiting trades');
      const cancelPick = menuButton(() => dayText(st.cancel), [
        { title: lt('If they don’t answer'), items: [0, 1, 2, 3].map(d => ({ value: d, label: dayText(d) })), current: () => st.cancel, pick: (v) => setCancel(v, cancelPick) },
      ], () => (waiting.length ? { label: ltn(waiting.length, 'Cancel {n} waiting trade now', 'Cancel {n} waiting trades now', { n: formatNumber(waiting.length) }), run: () => cancelNow(waiting) } : null));
      cancelPick.dataset.rtTip = lt('Cancels Mass Send trades nobody answered, even while Roblox isn’t open');
      results.replaceChildren(stats, cancelPick);
      results.hidden = false;
      paintTest();
    }

    async function setCancel(v, pickEl) {
      const { all, mine } = await runStore();
      mine.cancel = v;
      all[myId()] = mine;
      await chrome.storage.local.set({ [RUNS_KEY]: all });
      st.cancel = v;
      pickEl.refresh();
    }

    async function cancelNow(ids) {
      if (st.job || st.cancelling || !ids.length) return;
      const ok = await window.RoUtilityUI.confirmDialog({
        title: ltn(ids.length, 'Cancel {n} waiting trade?', 'Cancel {n} waiting trades?', { n: formatNumber(ids.length) }),
        text: lt('They’re taken off your Outbound list and the other person can’t accept them anymore.'),
        confirm: lt('Cancel Trades'),
        cancel: lt('Keep Them'),
      });
      if (!ok) return;
      st.cancelling = true;
      paintTest();
      let gone = 0;
      const label = results.querySelector('.routility-mass-results-label');
      for (const [i, id] of ids.entries()) {
        if (label) label.textContent = lt('Cancelling {n} of {total}', { n: formatNumber(i + 1), total: formatNumber(ids.length) });
        if (await declineOne(id)) gone++;
        await wait(600);
      }
      st.cancelling = false;
      await paintResults();
      hint(gone === ids.length ? ltn(gone, 'Cancelled {n} trade.', 'Cancelled {n} trades.', { n: formatNumber(gone) }) : lt('Cancelled {n} of {total}. Roblox refused the rest, so try again in a minute.', { n: formatNumber(gone), total: formatNumber(ids.length) }), gone !== ids.length);
    }

    function setupStore() {
      return new Promise(res => chrome.storage.local.get(SETUPS_KEY, (v) => {
        const all = (v && v[SETUPS_KEY]) || {};
        const mine = Array.isArray(all[myId()]) ? all[myId()].filter(x => x && typeof x === 'object' && x.name) : [];
        res({ all, mine });
      }));
    }

    function snapshot() {
      return {
        off: st.off.map(e => ({ ...e })),
        look: st.look.map(e => ({ ...e })),
        ask: st.ask || 0,
        rangeFrom: st.rangeFrom, rangeTo: st.rangeTo, rangeCount: st.rangeCount,
        source: st.source, active: st.active, max: st.max,
        owned: [...st.owned], ownedCustom: st.ownedCustom,
        skip: { ...st.skip },
        adds: { demand: st.adds.demand, never: { ...st.adds.never }, count: st.adds.count },
        review: st.review,
        gap: st.gap,
        skipWorth: st.skipWorth,
        skipAds: st.skipAds,
        fill: st.fill,
        pct: sides.look.pct.input.value,
      };
    }

    function setupName() {
      const names = (list) => {
        const n = list.map(e => itemInfo(e.assetId).name);
        return n.length > 2 ? lt('{items} and {n} more', { items: n.slice(0, 2).join(', '), n: n.length - 2 }) : n.join(', ');
      };
      const give = names(st.off.filter(e => e.kind === 'item'));
      const items = st.look.filter(e => e.kind === 'item');
      const r = range();
      const adds = pctFill() ? lt('Adds to {pct}', { pct: pctText() }) : '';
      const want = items.length ? [names(items), adds].filter(Boolean).join(', ') : r && typeof r === 'object' ? lt('{from} to {to}', { from: st.rangeFrom, to: st.rangeTo }) : adds;
      return want ? lt('{give} for {want}', { give, want }) : give;
    }

    async function saveSetup() {
      if (st.job) return;
      if (!st.off.some(e => e.kind === 'item')) return hint(lt('Pick at least one of your items first, then save.'), true);
      const snap = snapshot();
      const sig = JSON.stringify(snap);
      const name = setupName();
      const { all, mine } = await setupStore();
      const list = [{ name, at: Date.now(), sig, ...snap }].concat(mine.filter(x => x.sig !== sig)).slice(0, 10);
      all[myId()] = list;
      await chrome.storage.local.set({ [SETUPS_KEY]: all });
      st.setups = list;
      hint(lt('Saved as {name}. Open Saved setups to use it again.', { name }));
    }

    async function removeSetup(x) {
      const { all, mine } = await setupStore();
      const list = mine.filter(y => y.sig !== x.sig);
      all[myId()] = list;
      await chrome.storage.local.set({ [SETUPS_KEY]: all });
      st.setups = list;
    }

    function loadSetup(x, quiet) {
      if (st.job) return [];
      const have = st.mine && !st.mine.failed ? new Set(st.mine.items.map(i => String(i.uaid))) : null;
      const off = (Array.isArray(x.off) ? x.off : []).filter(e => e && ((e.kind === 'robux' && Number(e.amount) > 0) || (e.kind === 'item' && e.uaid && e.assetId)));
      const missing = have ? off.filter(e => e.kind === 'item' && !have.has(String(e.uaid))) : [];
      st.off = off.filter(e => !missing.includes(e)).map(e => e.kind === 'robux' ? { kind: 'robux', amount: Number(e.amount) } : { kind: 'item', assetId: String(e.assetId), uaid: String(e.uaid) });
      st.look = (Array.isArray(x.look) ? x.look : []).filter(e => e && ((e.kind === 'item' && e.assetId) || (e.kind === 'tag' && TAGS.includes(e.tag)))).slice(0, 4).map(e => e.kind === 'tag' ? { kind: 'tag', tag: e.tag } : e.add === true ? { kind: 'item', assetId: String(e.assetId), add: true } : { kind: 'item', assetId: String(e.assetId) });
      st.fill = x.fill === 'pct' ? 'pct' : '';
      if (/^-?\d{1,3}$/.test(String(x.pct))) {
        sides.look.pct.input.value = String(x.pct);
        sides.look.pct.input.dispatchEvent(new Event('input'));
      }
      st.ask = Number.isFinite(Number(x.ask)) && Number(x.ask) > 0 ? Math.floor(Number(x.ask)) : 0;
      const text = (v) => (typeof v === 'string' ? v.replace(/[^\d.,kmbKMB]/g, '').slice(0, 14) : '');
      st.rangeFrom = text(x.rangeFrom);
      st.rangeTo = text(x.rangeTo);
      st.rangeCount = /^[1-4]$/.test(String(x.rangeCount)) ? String(x.rangeCount) : '';
      if (MASS_SOURCES.some(([k]) => k === x.source)) st.source = x.source;
      if (MASS_ACTIVE.some(([k]) => k === x.active)) st.active = x.active;
      if (MASS_COUNTS.includes(x.max)) st.max = x.max;
      if (Array.isArray(x.owned) && x.owned.length === 2 && x.owned.every(v => Number.isInteger(v) && v >= 0 && v < OWNED.length) && x.owned[0] < x.owned[1]) st.owned = [...x.owned];
      st.ownedCustom = x.ownedCustom === true;
      if (x.skip && typeof x.skip === 'object') for (const [k] of MASS_SKIPS) st.skip[k] = x.skip[k] === true;
      if (x.adds && typeof x.adds === 'object') {
        const wanted = x.adds.demand === 'Amazing' ? 'Very High' : x.adds.demand;
        if (ADD_DEMAND.some(([k]) => k === wanted)) st.adds.demand = wanted;
        st.adds.never = { projected: true };
        for (const [k] of ADD_NEVER) if (x.adds.never && typeof x.adds.never[k] === 'boolean') st.adds.never[k] = x.adds.never[k];
        if (['any', 'up', 'down', '1', '2', '3', '4'].includes(String(x.adds.count))) st.adds.count = String(x.adds.count);
      }
      st.review = x.review === true;
      if (MASS_GAPS.some(([k]) => k === String(x.gap))) st.gap = String(x.gap);
      st.skipWorth = typeof x.skipWorth === 'string' ? x.skipWorth.slice(0, 14) : '';
      st.skipAds = /^\d{1,6}$/.test(String(x.skipAds ?? '')) ? String(x.skipAds) : '';
      saveAdds();
      rFrom.input.value = st.rangeFrom;
      rTo.input.value = st.rangeTo;
      rCount.input.value = st.rangeCount;
      const robux = st.off.find(e => e.kind === 'robux');
      sides.off.amount.input.value = robux ? formatNumber(robux.amount) : '';
      sides.look.amount.input.value = st.ask > 0 ? formatNumber(st.ask) : '';
      paint();
      if (quiet) {
        paintLeft();
        return missing;
      }
      hint(missing.length ? lt('Loaded {name}. {items} isn’t in your inventory anymore, so it was left out.', { name: x.name, items: missing.map(e => itemInfo(e.assetId).name).join(', ') }) : lt('Loaded {name}.', { name: x.name }), missing.length > 0);
      return missing;
    }

    async function partnersIn(type, pages, job) {
      const ids = new Set();
      let cursor = '';
      for (let p = 0; p < pages && !over(job); p++) {
        const r = await robloxGet(`https://trades.roblox.com/v1/trades/${type}?sortOrder=Desc&limit=100${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`, job);
        if (!r.body || !Array.isArray(r.body.data)) break;
        for (const t of r.body.data) if (t.user && t.user.id) ids.add(String(t.user.id));
        cursor = r.body.nextPageCursor || '';
        if (!cursor) break;
      }
      return ids;
    }

    async function countToday(job) {
      const [out, store] = await Promise.all([outbound(job), sentStore()]);
      if (out.failed) return { count: null, partners: out.partners };
      let added = false;
      for (const [id, at] of out.recent) if (!store.mine[id]) { store.mine[id] = at; added = true; }
      if (added) {
        store.all[myId()] = store.mine;
        chrome.storage.local.set({ [SENT_KEY]: store.all });
      }
      return { count: Object.keys(store.mine).length, partners: out.partners };
    }

    function rangeTargets() {
      const r = fillTarget();
      if (!r) return [];
      const list = s.items.filter(i => {
        const v = itemValue(i) || i.rap || 0;
        return v >= r.lo && v <= r.hi && addOk(i);
      });
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list.map(i => String(i.id));
    }

    async function* candidates(job) {
      const want = st.look.map(e => e.assetId);
      if (!want.length) {
        const targets = rangeTargets();
        if (!targets.length) return;
        if (st.source === 'ads') {
          const fits = new Set(targets);
          for (let page = 0; page < 50 && !job.stop; page++) {
            const res = await request({ type: 'tradeAdsList', params: { page } }, r => r && r.status !== 0);
            const ads = res && res.data && Array.isArray(res.data.ads) ? res.data.ads : null;
            if (!ads || !ads.length) return;
            for (const ad of ads) {
              if (!/^\d+$/.test(String(ad.roblox_id || ''))) continue;
              if (!(ad.offering || []).some(x => fits.has(String(x.asset_id)))) continue;
              yield { id: String(ad.roblox_id), name: String(ad.roblox_username || '') };
            }
          }
          return;
        }
        const days = st.active === 'any' ? 0 : Number(st.active);
        const cutoff = days ? Date.now() / 1000 - days * 86400 : 0;
        const held = ownedBounds();
        const live = targets.map(id => ({ id, page: 0, done: false }));
        for (let round = 0; round < 40 && !job.stop && live.some(t => !t.done); round++) {
          for (const t of live) {
            if (t.done || job.stop) continue;
            const res = await request({ type: 'massOwners', id: t.id, page: t.page }, r => r !== undefined);
            t.page++;
            if (!res || !res.more) t.done = true;
            for (const o of (res && res.owners) || []) {
              if (o.since && o.since < held.oldest) { t.done = true; break; }
              if (o.since > held.newest) continue;
              if (cutoff && !(o.active >= cutoff)) continue;
              yield o;
            }
          }
        }
        return;
      }
      if (st.source === 'ads') {
        for (let page = 0; page < 50 && !job.stop; page++) {
          const res = await request({ type: 'tradeAdsList', params: { page, itemId: want[0] } }, r => r && r.status !== 0);
          const ads = res && res.data && Array.isArray(res.data.ads) ? res.data.ads : null;
          if (!ads || !ads.length) return;
          for (const ad of ads) {
            if (!/^\d+$/.test(String(ad.roblox_id || ''))) continue;
            const offered = new Set((ad.offering || []).map(x => String(x.asset_id)));
            if (!want.every(a => offered.has(a))) continue;
            yield { id: String(ad.roblox_id), name: String(ad.roblox_username || '') };
          }
        }
        return;
      }
      const days = st.active === 'any' ? 0 : Number(st.active);
      const cutoff = days ? Date.now() / 1000 - days * 86400 : 0;
      const held = ownedBounds();
      for (let page = 0; page < 400 && !job.stop; page++) {
        const res = await request({ type: 'massOwners', id: want[0], page }, r => r !== undefined);
        if (!res) return;
        for (const o of res.owners) {
          if (o.since && o.since < held.oldest) return;
          if (o.since > held.newest) continue;
          if (cutoff && !(o.active >= cutoff)) continue;
          yield o;
        }
        if (!res.more) return;
      }
    }

    async function copiesOf(userId, job, many) {
      const need = new Map();
      for (const e of st.look) need.set(e.assetId, (need.get(e.assetId) || 0) + 1);
      for (const [a, n] of many ? need : []) {
        if (!/^\d+$/.test(a) || (s.byId.get(a) || {}).bundleId) continue;
        const q = await robloxGet(`https://inventory.roblox.com/v1/users/${userId}/items/Asset/${a}?limit=100`, job);
        if (over(job)) return { status: 'error' };
        if (q.status === 200 && q.body && Array.isArray(q.body.data) && q.body.data.length < n) return { status: 'missing', assetId: a };
      }
      const lookup = window.RoUtilityUI.catalogFor(s.items);
      const got = new Map();
      const held = new Set();
      const fill = fillTarget();
      const pool = [];
      let cursor = '';
      for (let p = 0; p < 60 && !over(job); p++) {
        const r = await robloxGet(`https://trades.roblox.com/v2/users/${userId}/tradableItems?sortBy=CreationTime&sortOrder=Desc&limit=100${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`, job);
        if (!r.body || !Array.isArray(r.body.items)) return { status: r.status === 403 ? 'private' : 'error' };
        for (const it of r.body.items) {
          const t = it.itemTarget || {};
          if (!t.targetId) continue;
          const bundle = t.itemType === 'Bundle';
          const item = bundle ? lookup({ targetId: String(t.targetId), bundle: true }) : null;
          const assetId = bundle ? (item ? String(item.id) : '') : String(t.targetId);
          const wanted = need.has(assetId);
          if (!wanted && !fill) continue;
          const info = assetId ? s.byId.get(assetId) : null;
          const worth = info ? (itemValue(info) || info.rap || 0) : 0;
          for (const x of (Array.isArray(it.instances) && it.instances.length ? it.instances : [it])) {
            if (!CIID.test(String(x.collectibleItemInstanceId || ''))) continue;
            if (x.isOnHold) { if (wanted) held.add(assetId); continue; }
            if (wanted && (got.get(assetId) || []).length < need.get(assetId)) {
              if (!got.has(assetId)) got.set(assetId, []);
              got.get(assetId).push(String(x.collectibleItemInstanceId));
            } else if (fill && worth > 0 && addOk(info)) pool.push({ id: String(x.collectibleItemInstanceId), worth, name: info.name });
          }
        }
        if (!fill && [...need].every(([a, n]) => (got.get(a) || []).length >= n)) break;
        cursor = r.body.nextPageCursor || '';
        if (!cursor) break;
      }
      const picked = [];
      for (const [a, n] of need) {
        const have = got.get(a) || [];
        if (have.length < n) return { status: held.has(a) ? 'held' : 'missing', assetId: a };
        picked.push(...have.slice(0, n));
      }
      if (!fill || (fill.pct && fill.lo <= 0 && picked.length)) return { status: 'ok', ids: picked, extra: [] };
      const best = bestAdds(fill, pool);
      if (!best) return { status: 'norange' };
      return { status: 'ok', ids: picked.concat(best.items.map(x => x.id)), extra: best.items };
    }

    function pick(pool, lo, hi, slots, count) {
      const items = pool.filter(x => x.worth <= hi).sort((a, c) => c.worth - a.worth).slice(0, 40);
      const sizes = !(count > 0) ? Array.from({ length: slots }, (_, i) => i + 1) : count <= slots ? [count] : [];
      for (const size of sizes) {
        let best = null;
        const chosen = [];
        const walk = (from, sum) => {
          if (chosen.length === size) {
            if (sum >= lo && (!best || sum > best.sum)) best = { sum, items: chosen.slice() };
            return;
          }
          for (let i = from; i < items.length; i++) {
            if (sum + items[i].worth > hi) continue;
            chosen.push(items[i]);
            walk(i + 1, sum + items[i].worth);
            chosen.pop();
            if (best && best.sum === hi) return;
          }
        };
        walk(0, 0);
        if (best) return best;
      }
      return null;
    }

    async function landed(to, since, job) {
      const { body } = await robloxGet('https://trades.roblox.com/v1/trades/outbound?sortOrder=Desc&limit=10', job);
      if (!body || !Array.isArray(body.data)) return null;
      const hit = body.data.find(t => String(t.user?.id) === String(to) && new Date(t.created).getTime() >= since - 60000);
      return { hit: hit || null };
    }

    async function sendTrade(body, job, pass) {
      const since = Date.now();
      let unsure = false;
      for (let tries = 0; tries < 5 && !job.stop; tries++) {
        if (unsure) {
          const seen = await landed(body.recipientOffer.userId, since, job);
          if (job.limited) {
            job.done.add(String(body.recipientOffer.userId));
            return { kind: 'limit' };
          }
          if (!seen) {
            await wait(3000);
            continue;
          }
          if (seen.hit) return { kind: 'reply', status: 200, data: { id: seen.hit.id } };
          unsure = false;
        }
        await pace(job);
        if (job.stop) break;
        let r;
        try {
          r = await fetch('https://trades.roblox.com/v2/trades/send', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json', ...(massCsrf ? { 'x-csrf-token': massCsrf } : {}), ...(pass || {}) }, body: JSON.stringify(body) });
        } catch {
          unsure = true;
          await wait(2000);
          continue;
        }
        if (r.headers.get('rblx-challenge-id')) return { kind: 'challenge', id: r.headers.get('rblx-challenge-id'), type: r.headers.get('rblx-challenge-type') || '', meta: r.headers.get('rblx-challenge-metadata') || '' };
        if (r.status === 403 && r.headers.get('x-csrf-token') && r.headers.get('x-csrf-token') !== massCsrf) {
          massCsrf = r.headers.get('x-csrf-token');
          tries--;
          continue;
        }
        if (r.status === 429) {
          if (!(await cooldown(job, Number(r.headers.get('retry-after'))))) {
            if (job.stop) break;
            return { kind: 'limit' };
          }
          tries--;
          continue;
        }
        job.limits = 0;
        const data = await r.json().catch(() => null);
        return { kind: 'reply', status: r.status, data };
      }
      return { kind: 'reply', status: 0, data: null };
    }

    const STOPS = {
      4: LT('Roblox says you’re logged out. Log in again, then start over.'),
      15: LT('Roblox says this trade is too uneven, so it won’t send it.'),
      17: LT('You don’t have enough Robux for this offer.'),
      18: LT('Roblox only allows Robux up to half of what the items in the trade are worth.'),
      23: LT('Roblox wants to check it’s really you. Send one trade from Roblox’s trade window and finish the check, then press Continue.'),
      30: LT('This trade needs Roblox Plus to include Robux.'),
    };

    const LIMITED = LT('Roblox is limiting your account, so this stopped. Wait about 10 minutes before you try again.');

    const OFFER_STOPS = new Set([15, 17, 18, 30]);

    async function tsvPost(url, data) {
      let token = massCsrf;
      for (let i = 0; i < 2; i++) {
        let r;
        try { r = await fetch(url, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json', ...(token ? { 'x-csrf-token': token } : {}) }, body: JSON.stringify(data) }); } catch { return { ok: false, status: 0, data: null }; }
        const fresh = r.headers.get('x-csrf-token');
        if (r.status === 403 && fresh && fresh !== token) { token = massCsrf = fresh; continue; }
        return { ok: r.ok, status: r.status, data: await r.json().catch(() => null) };
      }
      return { ok: false, status: 403, data: null };
    }

    const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const unb64 = (str) => { const t = String(str).replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, ''); return Uint8Array.from(atob(t + '='.repeat((4 - t.length % 4) % 4)), ch => ch.charCodeAt(0)); };

    async function keyCheck(base, path, challengeId, actionType) {
      const s = await tsvPost(`${base}/challenges/${path}/verify-start`, { challengeId, actionType });
      let opts;
      try { opts = JSON.parse(s.data.authenticationOptions).publicKey; } catch { return null; }
      if (!opts || !opts.challenge) return null;
      opts.challenge = unb64(opts.challenge);
      for (const c of opts.allowCredentials || []) c.id = unb64(c.id);
      let cred;
      try { cred = await navigator.credentials.get({ publicKey: opts }); } catch { return null; }
      if (!cred) return null;
      const r = cred.response;
      return JSON.stringify({ id: cred.id, rawId: b64u(cred.rawId), type: cred.type, response: { authenticatorData: b64u(r.authenticatorData), clientDataJSON: b64u(r.clientDataJSON), signature: b64u(r.signature), userHandle: r.userHandle ? b64u(r.userHandle) : '' } });
    }

    async function verifyCode(ch, job, done) {
      let meta;
      try { meta = JSON.parse(atob(ch.meta)); } catch { return null; }
      if (!meta || !meta.challengeId || !meta.userId) return null;
      const base = `https://twostepverification.roblox.com/v1/users/${encodeURIComponent(meta.userId)}`;
      const actionType = meta.actionType || 'Generic';
      const finish = async (v) => {
        const token = v.ok && v.data && v.data.verificationToken;
        if (!token) return null;
        const answer = { verificationToken: token, rememberDevice: false, challengeId: meta.challengeId, actionType };
        const c = await tsvPost('https://apis.roblox.com/challenge/v1/continue', { challengeID: ch.id, challengeType: ch.type, challengeMetadata: JSON.stringify(answer) });
        if (!c.ok) return null;
        return { 'rblx-challenge-id': ch.id, 'rblx-challenge-type': ch.type, 'rblx-challenge-metadata': btoa(JSON.stringify(answer)) };
      };
      let refused = '';
      while (st.backup.length && !job.stop) {
        const tryCode = (code) => tsvPost(`${base}/challenges/recovery-codes/verify`, { challengeId: meta.challengeId, actionType, code });
        let v = await tryCode(st.backup[0]);
        let err = v.data && Array.isArray(v.data.errors) && v.data.errors[0];
        if (!v.ok && err && err.code === 10 && st.backup[0].includes('-')) {
          v = await tryCode(st.backup[0].replace(/-/g, ''));
          err = v.data && Array.isArray(v.data.errors) && v.data.errors[0];
        }
        if (v.ok || (err && err.code === 10)) {
          st.backup.shift();
          paintOpts();
        }
        if (v.ok) {
          const got = await finish(v);
          if (got) return got;
          refused = 'continue';
          break;
        }
        if (err && err.code === 10) {
          refused = 'bad';
          continue;
        }
        refused = String(err && err.code != null ? err.code : v.status);
        break;
      }
      if (job.stop) return null;
      const codeNote = !refused ? '' : refused === 'bad' ? lt('Roblox said your backup codes are wrong or already used.') : refused === 'continue' ? lt('Roblox took your backup code but then didn’t let the trade through.') : lt('Roblox wouldn’t take a backup code for this check (error {code}), so your codes were kept.', { code: refused });
      const PATHS = { Authenticator: 'authenticator', Email: 'email', SMS: 'sms', RecoveryCode: 'recovery-codes', Passkey: 'passkey', SecurityKey: 'security-key' };
      const NAMES = { authenticator: lt('Authenticator app'), email: lt('Email code'), sms: lt('Text message code'), 'recovery-codes': lt('Backup code'), passkey: lt('Passkey'), 'security-key': lt('Security key') };
      let media = 'Authenticator';
      let enabled = [];
      try {
        const r = await fetch(`${base}/configuration?challengeId=${encodeURIComponent(meta.challengeId)}&actionType=${encodeURIComponent(actionType)}`, { credentials: 'include' });
        const c = r.ok ? await r.json() : null;
        const named = (t) => (typeof t === 'number' ? ['Email', 'SMS', 'Authenticator', 'RecoveryCode', 'SecurityKey', '', '', 'Passkey'][t] : t);
        if (c && c.primaryMediaType != null) media = named(c.primaryMediaType) || media;
        if (c && Array.isArray(c.methods)) enabled = c.methods.filter(m => m && m.enabled !== false && PATHS[named(m.mediaType)]).map(m => PATHS[named(m.mediaType)]);
      } catch {}
      let path = PATHS[media] || 'authenticator';
      const ways = [...new Set([path, ...enabled, 'recovery-codes'])];
      const begin = async (p) => { if (p === 'email' || p === 'sms') await tsvPost(`${base}/challenges/${p}/send-code`, { challengeId: meta.challengeId, actionType }); };
      await begin(path);
      let note = codeNote;
      for (;;) {
        const key = path === 'passkey' || path === 'security-key';
        const ask = path === 'recovery-codes' ? lt('Type one of your Roblox backup codes to keep sending.') : path === 'email' ? lt('Roblox emailed you a code. Enter it to keep sending.') : path === 'sms' ? lt('Roblox texted you a code. Enter it to keep sending.') : path === 'passkey' ? lt('Press Verify, then use your passkey to keep sending.') : path === 'security-key' ? lt('Press Verify, then use your security key to keep sending.') : lt('Enter the code from your authenticator app to keep sending.');
        const prompt = note ? note + ' ' + ask : ask;
        const code = await done.code(prompt, key, ways.filter(w => w !== path).map(w => ({ value: w, label: NAMES[w] })), path === 'recovery-codes');
        if (!code || job.stop) return null;
        if (typeof code === 'object' && code.use) {
          path = code.use;
          note = '';
          await begin(path);
          continue;
        }
        let v;
        if (key) {
          const cred = await keyCheck(base, path, meta.challengeId, actionType);
          if (job.stop) return null;
          if (!cred) { done.codeError(lt('The check didn’t finish. Try again.')); continue; }
          v = await tsvPost(`${base}/challenges/${path}/verify-finish`, { challengeId: meta.challengeId, actionType, code: cred });
        } else v = await tsvPost(`${base}/challenges/${path}/verify`, { challengeId: meta.challengeId, actionType, code });
        const token = v.ok && v.data && v.data.verificationToken;
        if (!token) { done.codeError(key ? lt('The check didn’t finish. Try again.') : lt('That code didn’t work. Try again.')); continue; }
        const answer = { verificationToken: token, rememberDevice: false, challengeId: meta.challengeId, actionType };
        const c = await tsvPost('https://apis.roblox.com/challenge/v1/continue', { challengeID: ch.id, challengeType: ch.type, challengeMetadata: JSON.stringify(answer) });
        if (!c.ok) { done.codeError(lt('Roblox didn’t accept the check. Try again.')); continue; }
        return { 'rblx-challenge-id': ch.id, 'rblx-challenge-type': ch.type, 'rblx-challenge-metadata': btoa(JSON.stringify(answer)) };
      }
    }

    function needYou() {
      if (!document.hidden && document.hasFocus()) return;
      try { chrome.runtime.sendMessage({ type: 'massAlert', title: lt('Mass Send needs you'), message: lt('Roblox wants to check it’s really you. Come back to finish the check, then press Continue.') }, () => void chrome.runtime.lastError); } catch {}
    }

    async function myPlus(job) {
      if (job.plus === undefined) {
        const m = await robloxGet(`https://premiumfeatures.roblox.com/v1/users/${myId()}/validate-membership`, job);
        if (over(job)) return null;
        job.plus = typeof m.body === 'boolean' ? m.body : null;
      }
      return job.plus;
    }

    function haltRow(job, done) {
      done('skipped', lt('Stopped'));
      return job.limited && !job.stop ? { stop: lt(LIMITED) } : { stopped: true };
    }

    async function senderRefused(c, job, done) {
      if (!job.blocks) {
        const ids = new Set();
        let cursor = '';
        for (let i = 0; i < 10 && !over(job); i++) {
          const r = await robloxGet('https://apis.roblox.com/user-blocking-api/v1/users/get-blocked-users?count=100' + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''), job);
          const d = r.body && r.body.data;
          if (!d) break;
          for (const id of d.blockedUserIds || []) ids.add(String(id));
          cursor = d.cursor;
          if (!cursor) break;
        }
        if (over(job)) return haltRow(job, done);
        job.blocks = ids;
      }
      if (job.blocks.has(String(c.id))) {
        job.skipped++;
        rememberBlocked(c.id);
        return done('skipped', lt('You blocked them'));
      }
      if (job.tradeWho === undefined) {
        const s = await robloxGet('https://apis.roblox.com/user-settings-api/v1/user-settings/settings-and-options', job);
        if (over(job)) return haltRow(job, done);
        job.tradeWho = s.body && s.body.whoCanTradeWithMe ? s.body.whoCanTradeWithMe.currentValue : null;
      }
      if (job.tradeWho === 'AllUsers') {
        job.skipped++;
        rememberBlocked(c.id);
        return done('skipped', lt('Can’t trade with them'));
      }
      done('failed', lt('Your privacy settings block it'));
      return { stop: lt('Your privacy settings stop you from sending trades. Set Who can trade with me to Everyone in Roblox settings, then start again.') };
    }

    const adCounts = new Map();

    async function adCount(id) {
      const old = adCounts.get(id);
      if (old && Date.now() - old.at < 600000) return old.total;
      const d = await request({ type: 'playerAdCount', id }, x => x !== undefined);
      if (!d || !Number.isInteger(d.total)) return null;
      adCounts.set(id, { at: Date.now(), total: d.total });
      return d.total;
    }

    async function tryOne(c, job, done) {
      const halt = () => haltRow(job, done);
      const unknown = () => {
        job.skipped++;
        job.blind = (job.blind || 0) + 1;
        done('skipped', lt('RoUtility couldn’t check them'));
        return job.blind >= 5 ? { stop: lt('RoUtility couldn’t check 5 people in a row, so this stopped. Try again in a few minutes.') } : { later: true };
      };
      const ours = await ourData(c.id, job);
      if (over(job)) return halt();
      if (!ours) return unknown();
      const why = failsOurs(ours);
      if (why) { job.blind = 0; job.skipped++; job.barred.add(c.id); return done('skipped', why); }
      if (st.skipAds !== '') {
        const ads = await adCount(c.id);
        if (over(job)) return halt();
        if (ads === null) return unknown();
        if (ads > Number(st.skipAds)) {
          job.blind = 0;
          job.skipped++;
          job.tooMany++;
          job.barred.add(c.id);
          return done('skipped', ltn(ads, '{n} trade ad, over your limit', '{n} trade ads, over your limit', { n: formatNumber(ads) }));
        }
      }
      job.blind = 0;
      done.face();
      if (st.skip.fresh) {
        const u = await robloxGet(`https://users.roblox.com/v1/users/${c.id}`, job);
        if (over(job)) return halt();
        const made = u.body && new Date(u.body.created).getTime();
        if (u.body && u.body.isBanned) { job.skipped++; rememberBlocked(c.id); return done('skipped', lt('Can’t trade with them')); }
        if (made && Date.now() - made < 30 * DAY) { job.skipped++; job.barred.add(c.id); return done('skipped', lt('Account is under 30 days old')); }
      }
      if ((st.ask || 0) > 0) {
        const plus = await myPlus(job);
        if (over(job)) return halt();
        if (plus === true) {
          const their = await robloxGet(`https://premiumfeatures.roblox.com/v1/users/${c.id}/validate-membership`, job);
          if (over(job)) return halt();
          if (their.body === false) { job.skipped++; return done('skipped', lt('They don’t have Roblox Plus, so Robux can’t be in the trade')); }
        }
      }
      const ct = await robloxGet(`https://trades.roblox.com/v1/users/${c.id}/can-trade-with`, job);
      if (over(job)) return halt();
      if (!ct.body) { job.skipped++; return done('skipped', lt('Couldn’t check if you can trade')); }
      if (!ct.body.canTrade) {
        if (ct.body.status === 'SenderPrivacyTooStrict') return senderRefused(c, job, done);
        job.skipped++;
        rememberBlocked(c.id);
        return done('skipped', ct.body.status === 'UserPrivacyTooStrict' ? lt('Their privacy settings block trades') : lt('Can’t trade with them'));
      }
      const found = await copiesOf(c.id, job, ours.count > 100);
      if (over(job)) return halt();
      if (found.status !== 'ok') {
        job.skipped++;
        if (found.status === 'private') rememberBlocked(c.id);
        if (found.status === 'missing' && found.assetId) rememberBlocked(c.id + ':' + found.assetId);
        const name = found.assetId ? itemInfo(found.assetId).name : '';
        return done('skipped', found.status === 'norange' ? (st.fill === 'pct' ? lt('Nothing of theirs adds up to your Upgrade %') : lt('Nothing of theirs fits the range')) : found.status === 'held' ? lt('{item} is on hold', { item: name }) : found.status === 'missing' ? lt('Doesn’t have {item} anymore', { item: name }) : found.status === 'private' ? lt('Their inventory is private') : lt('Couldn’t load their items'));
      }
      const asks = found.extra.map(x => x.name).join(', ');
      if (st.review && !job.dry) {
        const all = st.look.map(e => itemInfo(e.assetId).name).concat(found.extra.map(x => x.name)).join(', ');
        const said = await done.ask(lt('Asking for {items}', { items: all }));
        if (said === 'stop' || job.stop) return halt();
        if (said === 'skip') { job.skipped++; return done('skipped', lt('You skipped this one')); }
      }
      if (job.dry) {
        job.sent++;
        return done('sent', asks ? lt('Would send, asking for {items}', { items: asks }) : lt('Would send'));
      }
      const me = myId();
      const body = {
        senderOffer: { userId: Number(me), robux: st.off.find(e => e.kind === 'robux')?.amount || 0, collectibleItemInstanceIds: st.off.filter(e => e.kind === 'item').map(e => e.uaid) },
        recipientOffer: { userId: Number(c.id), robux: st.ask || 0, collectibleItemInstanceIds: found.ids },
      };
      job.posted = true;
      let res = await sendTrade(body, job);
      if (res.kind === 'challenge' && /^twostepverification$/i.test(res.type)) {
        needYou();
        const pass = await verifyCode(res, job, done);
        if (job.stop) return halt();
        if (pass) res = await sendTrade(body, job, pass);
      }
      if (job.stop && (res.kind !== 'reply' || res.status === 0)) return halt();
      if (res.kind === 'challenge') { done('failed', lt('Roblox wants to verify')); needYou(); return { stop: lt(STOPS[23]) }; }
      if (res.kind === 'limit') { done('failed', lt('Refused')); return { stop: lt('Roblox keeps limiting new trades, so sending stopped. You may have used its limit of {max} trades a day, and trades sent from anywhere count. Wait a while before you try again.', { max: DAILY }) }; }
      const d = res.data || {};
      if (res.status === 200 && d.FailureReason !== undefined && d.ExpirationTimeInMinutes !== undefined) {
        done('failed', lt('Trading paused'));
        const hours = Math.max(1, Math.ceil(Number(d.ExpirationTimeInMinutes) / 60));
        return { stop: ltn(hours, 'Roblox paused trading on your account for about {hours} hour.', 'Roblox paused trading on your account for about {hours} hours.', { hours: formatNumber(hours) }) };
      }
      if (res.status >= 200 && res.status < 300) {
        job.sent++;
        job.misses = 0;
        rememberSent(String(d.tradeId || d.id || 'x' + Date.now() + Math.random()));
        if (d.tradeId || d.id) rememberRun(String(d.tradeId || d.id));
        rememberTo(c.id);
        if (st.today !== null) st.today++;
        const free = st.allow && st.allow.freeTradesAllowance;
        if (free && Number(free.remaining) > 0) free.remaining = Number(free.remaining) - 1;
        if (!hintEl.classList.contains('routility-ads-hint-alert')) paintLeft();
        if (asks) return done('sent', lt('Sent, asking for {items}', { items: asks }));
        return done('sent', lt('Sent'));
      }
      const err = Array.isArray(d.errors) && d.errors[0] ? d.errors[0] : {};
      const code = Number(err.code);
      if (code === 22 && err.field === 'sender') return senderRefused(c, job, done);
      if (code === 30) {
        await myPlus(job);
        if (over(job)) return halt();
        if (job.plus !== false) {
          job.skipped++;
          if (job.plus === null) job.misses = (job.misses || 0) + 1;
          done('skipped', lt('They don’t have Roblox Plus, so Robux can’t be in the trade'));
          return job.misses >= 5 ? { stop: lt('Roblox refused 5 trades in a row, so sending stopped. Check your offer and try again.') } : null;
        }
      }
      if (STOPS[code]) { done('failed', lt('Refused')); if (code === 23) needYou(); return { stop: lt(STOPS[code]), offer: OFFER_STOPS.has(code) }; }
      job.skipped++;
      job.misses = (job.misses || 0) + 1;
      if (code === 22) {
        rememberBlocked(c.id);
        done('skipped', lt('Their privacy settings block trades'));
      }
      else if (code === 16) done('skipped', lt('Their trade filter wants a better offer'));
      else if (code === 7) {
        const mine = await robloxGet('https://trades.roblox.com/v2/users/me/can-trade', job);
        if (over(job)) return halt();
        const f = mine.body && mine.body.freeTradesAllowance;
        if (mine.body && (mine.body.canTrade === false || (f && Number(f.limit) > 0 && Number(f.remaining) === 0))) {
          st.allow = mine.body;
          done('failed', lt('Refused'));
          return { stop: mine.body.canTrade === false ? lt('You can’t trade right now') : lt('You’re out of free trades this month, so Roblox won’t send more. Roblox Plus gives unlimited trades.') };
        }
        rememberBlocked(c.id);
        done('skipped', lt('Can’t trade with them'));
      }
      else if (code === 12) done('failed', lt('Roblox says an item can’t be traded'));
      else done('failed', lt('Roblox refused this one'));
      if (job.misses >= 5) return { stop: lt('Roblox refused 5 trades in a row, so sending stopped. Check your offer and try again.') };
      return null;
    }

    async function run(dry, resume, gone) {
      const limits = limitSig();
      const again = new Set(resume && resume.limits !== limits ? resume.barred : []);
      const job = {
        stop: false,
        sent: resume ? resume.sent : 0,
        skipped: resume ? resume.skipped - again.size : 0,
        tooMany: resume && !again.size ? resume.tooMany : 0,
        dry: !!dry,
        done: new Set(resume ? resume.done.filter(id => !again.has(id)) : []),
        barred: new Set(resume && !again.size ? resume.barred : []),
      };
      const startSent = job.sent;
      if (!dry) st.resume = null;
      st.job = job;
      st.lastJob = job;
      if (!dry && !resume) st.runAt = Date.now();
      if (!resume || st.tested) list.replaceChildren();
      st.tested = !!dry;
      progress.hidden = false;
      picks();
      setStatus(lt('Checking your items'));
      const finish = (text, alert, more, halt) => {
        if (st.job !== job) return;
        job.reason = alert ? text : '';
        job.halt = !!halt;
        st.job = null;
        if (more && !dry) st.resume = { done: [...job.done], barred: [...job.barred], limits, sent: job.sent, skipped: job.skipped, tooMany: job.tooMany, sig: runSig() };
        window.removeEventListener('beforeunload', guard);
        statusText = '';
        status.textContent = text;
        status.classList.toggle('routility-ads-hint-alert', !!alert);
        bar.hidden = true;
        picks();
        if (!dry) setTimeout(() => paintResults(!!job.limited), 2000);
      };
      status.classList.remove('routility-ads-hint-alert');
      bar.hidden = false;
      fill.style.width = '0%';
      window.addEventListener('beforeunload', guard);
      if (gone && gone.length) return finish(lt('You don’t have {item} anymore. Remove it and pick again.', { item: gone.map(e => itemInfo(e.assetId).name).join(', ') }), true);
      if (!st.off.some(e => e.kind === 'item')) return finish(lt('Pick at least one of your items, and at least one item you want, a value range for their items, or Ask for adds. Roblox needs an item on each side of a trade.'), true);
      const mine = await window.RoUtilityUI.collectibles(myId(), { pages: 20 });
      if (job.stop) return finish(lt('Stopped. Nothing was sent.'));
      const have = new Map((mine.items || []).map(x => [String(x.key), x]));
      for (const e of st.off.filter(x => x.kind === 'item')) {
        const x = have.get(String(e.uaid));
        if (!CIID.test(String(e.uaid)) || mine.status !== 'ok' || (!x && !mine.complete)) return finish(lt('Couldn’t check your items with Roblox. Refresh the page and try again.'), true, false, true);
        if (!x) return finish(lt('You don’t have {item} anymore. Remove it and pick again.', { item: itemInfo(e.assetId).name }), true);
        if (x.onHold) return finish(lt('{item} is on hold, so it can’t be traded yet.', { item: itemInfo(e.assetId).name }), true);
      }
      const skip = new Set([String(myId())]);
      setStatus(lt('Checking your outbound trades'));
      const today = await countToday(job);
      if (job.stop) return finish(lt('Stopped. Nothing was sent.'));
      if (job.limited) return finish(lt(LIMITED), true, !!resume, true);
      if (today.count !== null) st.today = today.count;
      if (!dry && st.today !== null && st.today >= DAILY) return finish(lt('You’ve sent about {max} trades in the last 24 hours, which is Roblox’s limit. Try again later.', { max: DAILY }), true, false, true);
      job.cap = !dry && st.today !== null ? Math.min(st.max, startSent + DAILY - st.today) : st.max;
      setStatus(lt('Checking who to skip'));
      const lists = await Promise.all([
        st.skip.pending ? Promise.resolve(today.partners) : null,
        st.skip.pending ? partnersIn('inbound', 10, job) : null,
        st.skip.traded ? partnersIn('completed', 10, job) : null,
        st.skip.recent ? toStore().then(v => Object.keys(v.mine)) : null,
        st.skip.blocked ? blockStore().then(v => Object.keys(v.mine)) : null,
        st.skip.friends ? window.RoUtilityUI.friendIds(myId()).then(ids => (ids || []).map(String)) : null,
      ]);
      if (job.stop) return finish(lt('Stopped. Nothing was sent.'));
      if (job.limited) return finish(lt(LIMITED), true, !!resume, true);
      const wanted = new Set(st.look.map(e => String(e.assetId)));
      for (const l of lists) if (l) for (const id of l) {
        const [who, asset] = String(id).split(':');
        if (!asset || wanted.has(asset)) skip.add(who);
      }
      for (const id of job.done) skip.add(id);
      setStatus(lt('Finding people'));
      let seen = 0;
      let stopText = '';
      let stopOffer = false;
      for await (const c of candidates(job)) {
        if (job.stop || job.sent >= job.cap) break;
        if (skip.has(c.id)) continue;
        skip.add(c.id);
        seen++;
        setStatus('');
        const r = await tryOne(c, job, addRow(c));
        if (r && r.stop) { stopText = r.stop; stopOffer = !!r.offer; break; }
        if (r && r.stopped) break;
        if (!r || !r.later) job.done.add(c.id);
        if (job.stop || job.sent >= job.cap) break;
        if (job.posted) {
          const secs = (Number(st.gap) || 15) * (job.limitedTimes ? 2 : 1);
          const until = Date.now() + (secs <= 4 ? 2500 + Math.random() * 1500 : secs * 1000 * (0.85 + Math.random() * 0.3));
          if (secs > 4) setStatus(lt('Waiting before the next trade. It sends at {time}.', { time: clock(until) }));
          while (!job.stop && Date.now() < until) await wait(250);
          if (secs > 4) setStatus('');
        } else await wait(250);
        job.posted = false;
      }
      const summary = (dry
        ? ltn(job.sent, 'Test run: {sent} person would get this trade, {skipped} skipped. Nothing was sent.', 'Test run: {sent} people would get this trade, {skipped} skipped. Nothing was sent.', { sent: formatNumber(job.sent), skipped: formatNumber(job.skipped) })
        : ltn(job.sent, 'Sent {sent} trade, skipped {skipped}.', 'Sent {sent} trades, skipped {skipped}.', { sent: formatNumber(job.sent), skipped: formatNumber(job.skipped) }))
        + (job.tooMany ? ' ' + ltn(job.tooMany, '{n} was skipped for having too many trade ads.', '{n} were skipped for having too many trade ads.', { n: formatNumber(job.tooMany) }) : '');
      if (stopText) return finish(stopText + ' ' + summary, true, true, !stopOffer);
      if (job.stop) return finish(lt('Stopped.') + ' ' + summary, false, job.sent < job.cap);
      if (!seen) return finish(st.source === 'owners' ? lt('Nobody who owns that was online in that time. Try a longer time or Trade Ads.') : lt('No trade ads offer that right now. Try Item Owners.'), true);
      if (job.sent < job.cap) return finish(lt('Ran out of people to send to.') + ' ' + summary);
      if (!dry && job.cap < st.max) return finish(summary + ' ' + lt('That’s your {max} trades for today.', { max: DAILY }), false, false, true);
      finish(summary);
    }

    function guard(e) {
      e.preventDefault();
      e.returnValue = '';
    }

    function loadMine() {
      st.mine = null;
      paintGrid(sides.off);
      Promise.all([myCollectibles(), s.itemsJob]).then(([mine]) => {
        st.mine = mine;
        paint();
      });
    }

    start.addEventListener('click', async () => {
      if (st.job) {
        st.queueStop = true;
        st.job.stop = true;
        if (st.job.wake) st.job.wake();
        paintStart();
        return;
      }
      if (st.queue.some(q => q.state === 'waiting')) {
        if (st.ready && JSON.stringify(snapshot()) !== st.ran) addToQueue();
        const n = st.queue.filter(q => q.state === 'waiting').length;
        const go = await window.RoUtilityUI.confirmDialog({
          title: ltn(n, 'Run {n} mass send?', 'Run {n} mass sends?', { n: formatNumber(n) }),
          text: lt('They run one after another, each with its own trades on Roblox. You can cancel any of them from the queue, and trades already sent stay in your Outbound list.'),
          confirm: lt('Start Sending'),
          danger: false,
        });
        if (go && !st.job) runQueue();
        return;
      }
      if (start.disabled) return;
      const ok = await window.RoUtilityUI.confirmDialog({
        title: ltn(Math.max(1, st.today !== null ? Math.min(st.max, DAILY - st.today) : st.max), 'Send this offer to {n} person?', 'Send this offer to up to {n} people?', { n: formatNumber(Math.max(1, st.today !== null ? Math.min(st.max, DAILY - st.today) : st.max)) }),
        text: lt('Each one gets their own trade from you on Roblox. You can stop at any time, and trades already sent stay in your Outbound list.'),
        confirm: lt('Start Sending'),
        danger: false,
      });
      if (ok && !st.job) run();
    });

    test.addEventListener('click', () => {
      if (st.job || test.disabled) return;
      run(true);
    });

    cont.addEventListener('click', () => {
      if (st.job || cont.disabled || !st.resume || st.resume.sig !== runSig()) return;
      run(false, st.resume);
    });

    root.start = () => {
      if (root.started) return;
      root.started = true;
      paint();
      s.itemsJob.then(() => { paintGrid(sides.look); paintStart(); });
      paintResults();
      setupStore().then(({ mine }) => { st.setups = mine; });
      const { json } = window.RoUtilityUI;
      Promise.all([json('https://trades.roblox.com/v1/trades/metadata'), json('https://trades.roblox.com/v2/users/me/can-trade'), countToday({ stop: false })]).then(([meta, allow, today]) => {
        st.meta = meta;
        st.allow = allow;
        if (today.count !== null) st.today = today.count;
        if (!st.job) paintStart();
      });
      loadMine();
    };
    return root;
  }

  function go(view) {
    if (!s) return;
    s.view = view;
    s.page = 0;
    paintSeg();
    paintToolbar();
    const post = view === 'post';
    const mass = view === 'mass';
    s.root.querySelector('.routility-ads-sub').textContent = post ? lt('Pick what you’re offering and what you want back.') : mass ? lt('Set up one offer and send it to everyone who has what you want.') : view === 'mine' ? lt('Your ads show for 7 days. After that you can repost them here.') : lt('Live from routility.io. See what people are offering and looking for, then send them a trade.');
    if (post || mass) s.root.querySelector('.routility-ads-favs').hidden = true;
    for (const n of s.root.querySelectorAll('.routility-ads-toolbar, .routility-ads-list, .routility-ads-pager, .routility-ads-count')) n.hidden = post || mass;
    if (post && !s.post) {
      s.post = buildPost();
      s.root.querySelector('.routility-ads-list').before(s.post);
    }
    if (mass && !s.mass) {
      s.mass = buildMass();
      s.root.querySelector('.routility-ads-list').before(s.mass);
    }
    if (s.post) s.post.hidden = !post;
    if (s.mass) s.mass.hidden = !mass;
    if (post) s.post.start();
    else if (mass) s.mass.start();
    else load();
  }


  function paintSeg() {
    const seg = s.root.querySelector('.routility-ads-seg');
    seg.replaceChildren(...VIEWS.map(([key, label]) => {
      const b = el('button', 'routility-ads-seg-btn radius-circle text-label-medium' + (s.view === key ? ' routility-ads-seg-on' : ''), lt(label));
      b.type = 'button';
      b.setAttribute('aria-pressed', String(s.view === key));
      b.addEventListener('click', () => { if (s.view !== key) go(key); });
      return b;
    }));
  }

  function openReport(ad, card) {
    const m = modalShell(lt('Report Ad'), 'routility-ads-report-modal');
    let pick = '';
    const list = el('div', 'routility-ads-reasons');
    const other = finput(lt('Tell us what’s wrong'), { max: 200 });
    other.hidden = true;
    const hint = el('span', 'text-body-small content-muted', lt('Ads reported by 3 people are hidden until staff review them.'));
    const send = fbutton(lt('Report'), 'bg-action-emphasis content-action-emphasis');
    const paint = () => {
      list.replaceChildren(...REASONS.map(r => chip(lt(r), pick === r, () => { pick = r; other.hidden = r !== 'Other'; paint(); })));
      send.disabled = !pick || (pick === 'Other' && !other.input.value.trim());
    };
    other.input.addEventListener('input', paint);
    m.body.append(el('p', 'text-body-medium content-default margin-none', lt('Why are you reporting this ad?')), list, other);
    m.foot.append(hint, send);
    send.addEventListener('click', async () => {
      if (send.disabled) return;
      send.disabled = true;
      const reason = pick === 'Other' ? 'Other: ' + other.input.value.trim() : pick;
      const res = await request({ type: 'tradeAdsWrite', action: 'report', id: String(ad.id), reason }, () => true);
      if (res && res.status >= 200 && res.status < 300) {
        m.shut();
        if (res.data && res.data.removed) card.remove();
        return notice(res.data && res.data.already ? lt('You already reported this ad.') : lt('Thanks, your report was sent.'), 'success');
      }
      hint.textContent = (res && res.data && res.data.error) || (res && res.status === 401 ? lt('Sign in on routility.io to report ads.') : lt('Couldn’t send the report. Try again.'));
      hint.classList.add('routility-ads-hint-alert');
      send.disabled = false;
    });
    paint();
  }

  function closeSort() {
    document.querySelector('.routility-ads-sort > .routility-ads-sort-menu')?.remove();
    document.querySelector('.routility-ads-sort-btn')?.setAttribute('aria-expanded', 'false');
    document.removeEventListener('mousedown', sortOutside, true);
    document.removeEventListener('keydown', sortKey, true);
  }

  function sortOutside(e) {
    if (!e.target.closest('.routility-ads-sort')) closeSort();
  }

  function sortKey(e) {
    if (e.key === 'Escape') closeSort();
  }

  function openSort(wrap, btn) {
    if (wrap.querySelector('.routility-ads-sort-menu')) return closeSort();
    const menu = el('div', 'foundation-web-menu bg-surface-100 stroke-standard stroke-default shadow-transient-high radius-large padding-small routility-ads-sort-menu');
    menu.setAttribute('role', 'menu');
    SORTS.forEach(([key, label]) => {
      const item = el('button', 'relative clip group/interactable focus-visible:outline-focus foundation-web-menu-item flex items-center justify-between content-default cursor-pointer stroke-none bg-none text-align-x-left width-full text-body-medium padding-x-medium padding-y-small gap-x-medium radius-medium');
      item.type = 'button';
      item.setAttribute('role', 'menuitemradio');
      item.setAttribute('aria-checked', String(s.sort === key));
      item.append(layer(), el('span', null, lt(label)));
      if (s.sort === key) item.appendChild(el('span', 'icon icon-filled-check size-500 routility-ads-sort-check'));
      item.addEventListener('click', () => {
        closeSort();
        if (s.sort === key) return;
        s.sort = key;
        s.page = 0;
        paintToolbar();
        load();
      });
      menu.appendChild(item);
    });
    wrap.appendChild(menu);
    btn.setAttribute('aria-expanded', 'true');
    document.addEventListener('mousedown', sortOutside, true);
    document.addEventListener('keydown', sortKey, true);
    menu.querySelector('button')?.focus();
  }

  function countLine(tpl, value) {
    const [before, after] = tpl.split('{count}');
    const line = el('span');
    if (before) line.appendChild(document.createTextNode(before));
    line.appendChild(el('strong', 'content-emphasis', value));
    if (after) line.appendChild(document.createTextNode(after));
    return line;
  }

  function paintCount() {
    const box = s && s.root.querySelector('.routility-ads-count');
    if (!box) return;
    box.textContent = '';
    if (s.view === 'post' || s.total == null) return;
    if (s.view === 'mine') {
      box.appendChild(countLine(ltn(s.total, '{count} ad showing', '{count} ads showing'), formatNumber(s.total)));
      const used = el('span', 'routility-ads-limits');
      used.textContent = limitText();
      used.hidden = !used.textContent;
      box.appendChild(used);
      return;
    }
    box.appendChild(countLine(ltn(s.total, '{count} ad', '{count} ads'), formatNumber(s.total)));
    if (filtered()) {
      const clear = el('button', 'routility-ads-clear text-body-medium content-link', lt('Clear filters'));
      clear.type = 'button';
      clear.addEventListener('click', clearFilters);
      box.appendChild(clear);
    }
  }

  function paintToolbar() {
    const bar = s.root.querySelector('.routility-ads-toolbar');
    closeSort();
    if (s.view !== 'browse' && s.view !== 'favs') return bar.replaceChildren();
    if (!s.search) {
      s.search = finput(lt('Search items, players, notes or #serial'), { max: 50 });
      s.search.classList.add('routility-ads-search');
      const icon = el('span', 'grow-0 shrink-0 basis-auto icon icon-regular-magnifying-glass size-[var(--icon-size-medium)] content-muted');
      icon.setAttribute('aria-hidden', 'true');
      s.search.insertBefore(icon, s.search.input);
      s.search.input.addEventListener('input', () => {
        clearTimeout(s.searchTimer);
        s.searchTimer = setTimeout(() => {
          const q = s.search.input.value.trim();
          if (q === s.q) return;
          s.q = q;
          s.page = 0;
          load();
        }, 350);
      });
    }
    const tiers = el('div', 'routility-ads-chips');
    TIERS.forEach(([key, label]) => tiers.appendChild(chip(lt(label), s.tier === key, () => {
      if (s.tier === key) return;
      s.tier = key;
      s.page = 0;
      paintToolbar();
      load();
    }, s.counts && Number.isFinite(Number(s.counts[key])) ? Number(s.counts[key]) : null)));
    const wrap = el('div', 'routility-ads-sort');
    const btn = el('button', 'foundation-web-button relative clip group/interactable focus-visible:outline-focus cursor-pointer flex items-center gap-xsmall stroke-none select-none radius-circle text-label-medium height-800 padding-x-medium bg-shift-300 content-action-utility routility-ads-sort-btn');
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.append(layer(), el('span', 'content-muted', lt('Sort:')), el('span', 'content-emphasis', lt((SORTS.find(x => x[0] === s.sort) || SORTS[0])[1])), el('span', 'icon routility-calc-icon routility-calc-icon-chevron routility-ads-sort-caret'));
    btn.addEventListener('click', () => openSort(wrap, btn));
    wrap.appendChild(btn);
    if (!s.picks) s.picks = buildPicks();
    s.picks.forEach(p => p.refresh());
    const own = chip(lt('Wants My Items'), s.own, () => {
      s.own = !s.own;
      s.page = 0;
      paintToolbar();
      load();
    });
    own.classList.add('routility-ads-own');
    const old = bar.querySelector('.routility-ads-chips');
    if (old && bar.firstElementChild === s.search) {
      old.replaceWith(tiers);
      bar.querySelector('.routility-ads-sort').replaceWith(wrap);
      bar.querySelector('.routility-ads-own').replaceWith(own);
      return;
    }
    const row = el('div', 'routility-ads-filters');
    row.append(...s.picks, own);
    bar.replaceChildren(s.search, tiers, wrap, row);
  }

  function build(mass) {
    const root = el('div', 'routility-injected routility-ads' + (mass ? ' routility-mass-page' : ''));
    const head = el('div', 'routility-ads-top');
    const titles = el('div', 'routility-ads-titles');
    titles.append(el('h1', 'text-heading-large content-emphasis margin-none', mass ? lt('Mass Send') : lt('Trade Ads')), el('p', 'text-body-medium content-muted margin-none routility-ads-sub', lt('Live from routility.io. See what people are offering and looking for, then send them a trade.')));
    const seg = el('div', 'routility-ads-seg radius-circle bg-shift-200');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', lt('Trade Ads views'));
    seg.hidden = !!mass;
    head.append(titles, seg);
    const box = el('div', 'routility-ads-notice');
    box.hidden = true;
    box.setAttribute('role', 'status');
    root.append(head, box, el('div', 'routility-ads-toolbar'), el('div', 'routility-ads-favs'), el('div', 'routility-ads-count text-body-medium content-muted'), el('div', 'routility-ads-list'), el('div', 'routility-ads-pager'));
    if (!mass) root.appendChild(el('div', 'routility-ads-foot-note text-body-small content-muted', lt('Trade Ads come from routility.io and aren’t affiliated with Roblox. Only trade through Roblox’s own trade window.')));
    return root;
  }

  function setup() {
    const mass = MASS_PATH.test(RoUtilityPath());
    if (s || !(mass ? settings.massSend !== false : PATH.test(RoUtilityPath()) && settings.tradeAds !== false)) return;
    const content = document.querySelector('#content');
    if (!content) return;
    s = { view: 'browse', tier: 'all', sort: 'newest', q: '', total: null, page: 0, pageSize: 0, counts: null, items: [], byId: new Map(), own: false, favs: favorites, pick: { offerAny: new Set(), offerSeries: new Set(), wantAny: new Set(), wantTags: new Set(), wantSeries: new Set() } };
    s.itemsJob = request({ type: 'calcItems' }, r => Array.isArray(r)).then(items => {
      if (!s) return;
      if (!Array.isArray(items) || !items.length) {
        s.itemsFailed = true;
        return;
      }
      s.items = items;
      s.byId = new Map(items.map(i => [String(i.id), i]));
    });
    window.addEventListener('focus', () => {
      if (!s.signIn) return;
      routilityMe().then(u => { if (u && s.signIn && (s.view === 'mine' || s.own)) load(); });
    });
    pageTitle((mass ? lt('Mass Send') : lt('Trade Ads')) + ' - Roblox');
    s.root = build(mass);
    content.appendChild(s.root);
    document.documentElement.classList.add('routility-ads-ready');
    if (mass) return go('mass');
    paintSeg();
    paintToolbar();
    load();
  }

  function ensureNav() {
    if (settings.tradeAds === false || settings.tradeAdsNav === false) {
      document.querySelectorAll('.routility-ads-nav').forEach(n => n.remove());
      return;
    }
    const trade = document.querySelector('.left-nav nav a[href$="/trades"]') || [...document.querySelectorAll('nav a[href$="/trades"]')].find(a => /Trade/.test(a.textContent));
    if (!trade) return;
    const li = trade.closest('li');
    if (!li || !li.parentElement) return;
    if (!window.RoUtilityHydration.wait(li.parentElement, ensureNav)) return;
    const after = li.parentElement.querySelector(':scope > .routility-calc-nav') || li;
    let mine = li.parentElement.querySelector(':scope > .routility-ads-nav');
    const here = PATH.test(RoUtilityPath());
    if (!mine) {
      mine = li.cloneNode(true);
      mine.classList.remove('routility-calc-nav');
      mine.classList.add('routility-injected', 'routility-ads-nav');
      const a = mine.querySelector('a');
      a.href = 'https://www.roblox.com/trade-ads';
      a.classList.remove('bg-shift-200');
      a.querySelectorAll('.foundation-web-badge, .foundation-web-status-indicator').forEach(b => (b.closest('span.fill') || b).remove());
      const icon = a.querySelector('.icon');
      if (icon) icon.className = 'grow-0 shrink-0 basis-auto icon routility-ads-nav-icon size-[var(--icon-size-large)]';
      const label = a.querySelector(':scope > .text-truncate-end') || [...a.querySelectorAll('span')].find(sp => /^Trade( Calculator)?$/.test(sp.textContent.trim()));
      if (label) label.textContent = lt('Trade Ads');
    }
    if (after.nextElementSibling !== mine) after.after(mine);
    window.RoUtilityUI.stripNavBadges(mine);
    mine.querySelector('a').classList.toggle('bg-shift-200', here);
    if (here) trade.classList.remove('bg-shift-200');
  }

  let navObserver = null;

  function startNav() {
    if (navObserver) return;
    let queued = false;
    navObserver = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        ensureNav();
        if ((PATH.test(RoUtilityPath()) || MASS_PATH.test(RoUtilityPath())) && !s) setup();
      });
    });
    navObserver.observe(document.body, { childList: true, subtree: true });
    ensureNav();
  }

  window.RoUtilityAds = { tag: t => entry({ type: 'tag', tag: t }) };

  if (location.hostname === 'www.roblox.com') {
    chrome.storage.local.get(['routilitySettings', FAVS_KEY], (st) => {
      settings = st.routilitySettings || {};
      takeFavs(st[FAVS_KEY]);
      startNav();
      setup();
    });
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes[FAVS_KEY]) takeFavs(changes[FAVS_KEY].newValue);
      if (area !== 'local' || !changes.routilitySettings) return;
      settings = changes.routilitySettings.newValue || {};
      ensureNav();
      startNav();
    });
  }
})();

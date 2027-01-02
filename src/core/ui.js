(function () {
  'use strict';

  const { lt, LT } = window.RoUtilityI18n;
  const VALUE_WORDS = [LT('Raising'), LT('Lowering'), LT('Stable'), LT('Unstable'), LT('Fluctuating'), LT('None'), LT('Projected'), LT('Hyped'), LT('Rare')];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  let openDropdown = null;

  let postToken = '';
  let checkMissing = false;

  function robloxCheck(id, kind, meta) {
    return new Promise((resolve) => {
      const ask = 'rt' + Date.now() + Math.random();
      const done = (e) => {
        if (e.source !== window || !e.data || e.data.type !== 'routility-challenge-done' || e.data.ask !== ask) return;
        window.removeEventListener('message', done);
        checkMissing = !!e.data.missing;
        resolve(e.data.fail ? null : { 'rblx-challenge-id': e.data.id, 'rblx-challenge-type': kind, 'rblx-challenge-metadata': e.data.meta });
      };
      window.addEventListener('message', done);
      window.postMessage({ type: 'routility-challenge', ask, id, kind, meta }, location.origin);
    });
  }

  async function robloxPost(url, data) {
    const r = await robloxSend(url, data, 'POST');
    return !!(r && r.ok);
  }

  async function profileBio(userId) {
    const body = JSON.stringify({ profileId: String(userId), profileType: 'User', components: [{ component: 'About' }] });
    try {
      for (let i = 0; i < 2; i++) {
        const r = await fetch('https://apis.roblox.com/profile-platform-api/v1/profiles/get', { method: 'POST', credentials: 'include', cache: 'no-store', headers: Object.assign({ 'content-type': 'application/json' }, postToken ? { 'x-csrf-token': postToken } : {}), body });
        const fresh = r.headers.get('x-csrf-token');
        if (r.status === 403 && fresh && fresh !== postToken) {
          postToken = fresh;
          continue;
        }
        const d = r.ok ? await r.json() : null;
        const text = d && d.components && d.components.About && d.components.About.description;
        return typeof text === 'string' ? text : null;
      }
    } catch {}
    return null;
  }

  async function robloxSend(url, data, method) {
    checkMissing = false;
    let pass = null;
    for (let i = 0; i < 4; i++) {
      try {
        const r = await fetch(url, { method, credentials: 'include', headers: Object.assign({ 'content-type': 'application/json' }, postToken ? { 'x-csrf-token': postToken } : {}, pass || {}), body: JSON.stringify(data) });
        const id = r.headers.get('rblx-challenge-id');
        if (id && !pass) {
          pass = await robloxCheck(id, r.headers.get('rblx-challenge-type') || '', r.headers.get('rblx-challenge-metadata') || '');
          if (!pass) return null;
          continue;
        }
        const fresh = r.headers.get('x-csrf-token');
        if (r.status === 403 && fresh && fresh !== postToken) {
          postToken = fresh;
          continue;
        }
        return r;
      } catch {
        return null;
      }
    }
    return null;
  }

  function dropdown(options, selected, onChange, extraClass) {
    const wrap = el('div', 'input-group-btn routility-dropdown routility-injected' + (extraClass ? ' ' + extraClass : ''));
    const btn = el('button', 'input-dropdown-btn');
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'true');
    btn.setAttribute('aria-expanded', 'false');
    const label = el('span', 'rbx-selection-label');
    btn.appendChild(label);
    btn.appendChild(el('span', 'icon-down-16x16'));
    const menu = el('ul', 'dropdown-menu');
    menu.setAttribute('role', 'menu');
    menu.style.display = 'none';

    let current = selected;
    let opts = options;
    let live = null;

    const items = () => [...menu.querySelectorAll('button')];
    const close = (refocus) => {
      if (menu.style.display === 'none') return;
      menu.style.display = 'none';
      btn.setAttribute('aria-expanded', 'false');
      if (live) {
        document.removeEventListener('click', live.outside, true);
        window.removeEventListener('keydown', live.keys, true);
        live = null;
      }
      if (openDropdown === close) openDropdown = null;
      if (refocus) btn.focus({ preventScroll: true });
    };
    const open = () => {
      if (openDropdown && openDropdown !== close) openDropdown();
      wrap.classList.remove('routility-dropdown-up');
      menu.style.maxHeight = '';
      menu.style.overflowY = '';
      menu.style.display = 'block';
      btn.setAttribute('aria-expanded', 'true');
      if (wrap.classList.contains('routility-dropdown-down')) {
        menu.scrollIntoView({ block: 'nearest' });
      } else {
        const r = menu.getBoundingClientRect();
        const w = wrap.getBoundingClientRect();
        const below = window.innerHeight - r.top - 8;
        const above = w.top - 12;
        if (r.height > below) {
          const up = above > below;
          if (up) wrap.classList.add('routility-dropdown-up');
          if (r.height > (up ? above : below)) {
            menu.style.maxHeight = Math.max(120, Math.floor(up ? above : below)) + 'px';
            menu.style.overflowY = 'auto';
          }
        }
      }
      const outside = (e) => { if (!wrap.contains(e.target)) close(); };
      const keys = (e) => {
        if (!wrap.isConnected) return close();
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          close(true);
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          const list = items();
          if (!list.length) return;
          const i = list.indexOf(document.activeElement);
          const n = e.key === 'ArrowDown' ? (i + 1) % list.length : (i <= 0 ? list.length - 1 : i - 1);
          list[n].focus({ preventScroll: true });
        } else if (e.key === 'Tab') {
          close();
        }
      };
      document.addEventListener('click', outside, true);
      window.addEventListener('keydown', keys, true);
      live = { outside, keys };
      openDropdown = close;
      const pick = items().find(b => b.dataset.value === String(current)) || items()[0];
      if (pick) pick.focus({ preventScroll: true });
    };

    const render = () => {
      const sel = opts.find(o => o.value === current) || opts[0];
      label.textContent = sel ? sel.label : '';
      menu.textContent = '';
      for (const opt of opts) {
        const li = el('li');
        const ob = el('button', null, opt.label);
        ob.type = 'button';
        ob.setAttribute('role', 'menuitem');
        ob.dataset.value = String(opt.value);
        if (opt.value === current) ob.setAttribute('aria-current', 'true');
        ob.addEventListener('click', (e) => {
          e.stopPropagation();
          close(true);
          if (opt.value === current) return;
          current = opt.value;
          render();
          onChange(opt.value);
        });
        li.appendChild(ob);
        menu.appendChild(li);
      }
    };
    render();

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (menu.style.display === 'none') open();
      else close();
    });

    wrap.appendChild(btn);
    wrap.appendChild(menu);
    wrap.setOptions = (next) => {
      opts = next;
      render();
    };
    wrap.setValue = (value) => {
      current = value;
      render();
    };
    wrap.close = () => close();
    return wrap;
  }

  const WHOLE = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  const CENTS = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const FIAT = {
    USD: ['$', LT('US Dollar')], EUR: ['€', LT('Euro')], GBP: ['£', LT('British Pound')], CAD: ['C$', LT('Canadian Dollar')],
    AUD: ['A$', LT('Australian Dollar')], JPY: ['¥', LT('Japanese Yen')], CNY: ['¥', LT('Chinese Yuan')], KRW: ['₩', LT('Korean Won')],
    INR: ['₹', LT('Indian Rupee')], BRL: ['R$', LT('Brazilian Real')], MXN: ['MX$', LT('Mexican Peso')], TRY: ['₺', LT('Turkish Lira')],
    CHF: ['CHF\u00a0', LT('Swiss Franc')], SGD: ['S$', LT('Singapore Dollar')], HKD: ['HK$', LT('Hong Kong Dollar')],
  };
  const FIAT_WHOLE = new Set(['JPY', 'KRW']);
  const FIAT_STALE = 12 * 3600e3;
  let fiat = { code: 'USD', symbol: '$', rate: 1, rates: null };
  let fiatAsked = false;

  function setFiat(s, store) {
    const rates = (store && store.rates) || null;
    const want = s && FIAT[s.currency] ? s.currency : 'USD';
    const rate = want === 'USD' ? 1 : Number(rates && rates[want]);
    const code = rate > 0 ? want : 'USD';
    fiat = { code, symbol: FIAT[code][0], rate: rate > 0 ? rate : 1, rates };
    document.documentElement.style.setProperty('--routility-cash-sign', JSON.stringify(fiat.symbol));
    document.documentElement.classList.toggle('routility-cash-text', fiat.symbol !== '$');
    const stale = !store || !(Date.now() - Number(store.ts) < FIAT_STALE) || !(want === 'USD' || rate > 0);
    const need = want !== 'USD' || (s && s.calcRobux === 'custom' && s.calcRateCurrency && s.calcRateCurrency !== 'USD');
    if (need && stale && !fiatAsked) {
      fiatAsked = true;
      try { chrome.runtime.sendMessage({ type: 'fiatRates' }, () => void chrome.runtime.lastError); } catch {}
    }
  }

  try {
    const early = JSON.parse(localStorage.getItem('routilityEarly')) || {};
    setFiat(early.routilitySettings, early.routilityFiatRates);
  } catch {}

  const CASH_SIGN = /^(MX\$|HK\$|R\$|C\$|A\$|S\$|CHF\u00a0|\$|€|£|¥|₩|₹|₺)/;

  function bareCash() {
    document.documentElement.style.setProperty('--routility-cash-sign', JSON.stringify(fiat.symbol));
    for (const ic of document.querySelectorAll('.routility-usd-ic')) {
      let n = ic.nextSibling;
      while (n && n.nodeType === 3 && !n.nodeValue.trim()) n = n.nextSibling;
      if (n && n.nodeType === 1) {
        const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
        n = w.nextNode();
        while (n && !n.nodeValue.trim()) n = w.nextNode();
      }
      if (!n || n.nodeType !== 3) continue;
      const lead = n.nodeValue.match(/^\s*/)[0];
      const rest = n.nodeValue.slice(lead.length);
      const pre = rest.match(/^[+\-−]/);
      const m = rest.slice(pre ? 1 : 0).match(CASH_SIGN);
      if (!m) continue;
      if (pre) {
        ic.dataset.rtPre = pre[0];
        continue;
      }
      delete ic.dataset.rtPre;
      n.nodeValue = lead + rest.slice(m[0].length);
    }
  }
  new MutationObserver(onFrame(bareCash)).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  let fiatSettings = null;
  let fiatStore = null;
  chrome.storage.local.get(['routilitySettings', 'routilityFiatRates'], (st) => {
    fiatSettings = st.routilitySettings || {};
    fiatStore = st.routilityFiatRates || null;
    setFiat(fiatSettings, fiatStore);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !(changes.routilitySettings || changes.routilityFiatRates)) return;
    if (changes.routilitySettings) fiatSettings = changes.routilitySettings.newValue || {};
    if (changes.routilityFiatRates) fiatStore = changes.routilityFiatRates.newValue || null;
    setFiat(fiatSettings, fiatStore);
  });

  function fxOf(code) {
    if (!code || code === 'USD') return 1;
    return Number(fiat.rates && fiat.rates[code]) || 0;
  }

  function robuxRate(s) {
    const custom = Number(s && s.calcRate);
    if (!(s && s.calcRobux === 'custom' && custom > 0)) return 0.0038;
    const fx = fxOf(s.calcRateCurrency);
    return custom / (fx > 0 ? fx : 1) / 1000;
  }

  function cash() {
    return { code: fiat.code, symbol: fiat.symbol, rate: fiat.rate, name: lt(FIAT[fiat.code][1]) };
  }

  function toCash(usd) {
    return Number(usd) * fiat.rate;
  }

  function fromCash(amount) {
    return Number(amount) / fiat.rate;
  }

  function formatUSD(value) {
    const n = Number(value) * fiat.rate;
    if (!Number.isFinite(n) || n <= 0) return 'N/A';
    return fiat.symbol + (n < 100 && !FIAT_WHOLE.has(fiat.code) ? CENTS : WHOLE).format(n);
  }

  function formatCash(value) {
    return Number(value) > 0 ? formatUSD(value) : fiat.symbol + '0';
  }

  function shortUSD(value) {
    const n = Number(value) * fiat.rate;
    if (!(n > 0)) return fiat.symbol + '0';
    return n >= 1000 ? fiat.symbol + compactCash(n) : formatUSD(value);
  }

  let tipEl = null;
  let tipFor = null;
  let tipWatch = 0;

  function hideTip() {
    clearInterval(tipWatch);
    tipEl?.remove();
    tipEl = null;
    tipFor = null;
  }

  function exactTime(when) {
    return new Date(when).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'medium' });
  }

  let tipsOn = true;
  chrome.storage.local.get('routilitySettings', (s) => { tipsOn = (s.routilitySettings || {}).hoverTips !== false; });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes.routilitySettings) return;
    tipsOn = (changes.routilitySettings.newValue || {}).hoverTips !== false;
    if (!tipsOn) hideTip();
  });

  function showTip(target) {
    const text = target.dataset.rtTip;
    if (!tipsOn || !text || tipFor === target) return;
    hideTip();
    tipFor = target;
    const above = target.dataset.rtTipPlace === 'top';
    tipEl = el('div', 'tooltip ' + (above ? 'top routility-tip-top' : 'bottom') + ' in routility-tip');
    tipEl.setAttribute('role', 'tooltip');
    const arrow = el('div', 'tooltip-arrow');
    const rich = typeof target.rtTipBuild === 'function' ? target.rtTipBuild() : null;
    const inner = el('div', 'tooltip-inner' + (rich ? ' routility-tip-rich' : ''), rich ? null : text);
    if (rich) inner.appendChild(rich);
    else if (text.split('\n').some(line => line.length > 40)) inner.classList.add('routility-tip-long');
    tipEl.append(arrow, inner);
    document.body.appendChild(tipEl);
    arrow.style[above ? 'borderTopColor' : 'borderBottomColor'] = getComputedStyle(inner).backgroundColor;
    const r = target.getBoundingClientRect();
    const at = typeof target.rtTipRect === 'function' ? target.rtTipRect(r) : r;
    const w = tipEl.offsetWidth;
    const left = Math.max(8, Math.min(document.documentElement.clientWidth - w - 8, at.left + at.width / 2 - w / 2));
    tipEl.style.left = Math.round(left) + 'px';
    tipEl.style.top = Math.round(above ? at.top - tipEl.offsetHeight - 2 : at.bottom + 2) + 'px';
    arrow.style.left = Math.round(at.left + at.width / 2 - left - 5) + 'px';
    tipWatch = setInterval(() => {
      const t = tipFor;
      const now = t && t.isConnected ? t.getBoundingClientRect() : null;
      if (!now || Math.abs(now.left - r.left) > 6 || Math.abs(now.top - r.top) > 6 || (!t.matches(':hover') && !t.contains(document.activeElement))) hideTip();
    }, 300);
  }

  const NAME_ROW = '#profile-header-title-container-name ~ *, .routility-name-badges';
  const BADGE_NAMES = [
    ['.icon-filled-verified-backplate, .icon-filled-verified-check', () => lt('Verified')],
    ['.icon-regular-roblox-plus', () => lt('Roblox Plus')],
    ['.icon-filled-premium, [class*="icon-premium"]', () => lt('Premium')],
    ['.icon-filled-tilt', () => lt('Roblox Admin')],
  ];

  function badgeName(node) {
    if (!node.closest?.(NAME_ROW)) return null;
    for (const [sel, name] of BADGE_NAMES) {
      const icon = node.closest(sel);
      if (!icon) continue;
      const host = icon.matches('.icon-filled-verified-check, .icon-filled-verified-backplate') ? icon.parentElement : icon;
      host.dataset.rtTip = name();
      return host;
    }
    return null;
  }

  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest?.('[data-rt-tip]') || badgeName(e.target);
    if (t) showTip(t);
    else if (tipFor) hideTip();
  }, true);
  document.addEventListener('focusin', (e) => { const t = e.target.closest?.('[data-rt-tip]'); if (t) showTip(t); }, true);
  document.addEventListener('focusout', hideTip, true);
  window.addEventListener('scroll', hideTip, true);
  document.addEventListener('mousedown', hideTip, true);

  const VISIBLE = Object.freeze({ usd: true, value: true, rap: true });
  const PLACE_KEYS = { Profile: { usd: 'profileUsd', value: 'profileValue', rap: 'profileRap' }, Trades: { usd: 'tradeUsd', value: 'tradeValue', rap: 'tradeRap' }, TradeWindow: { usd: 'tradeUsd', value: 'tradeValue', rap: 'tradeRap' }, Market: { usd: 'marketUsd', value: 'marketValue', rap: 'marketRap' }, Cards: { usd: 'cardUsd', value: 'cardValue', rap: 'cardRap' }, Inventory: { usd: 'inventoryUsd', value: 'inventoryValue', rap: 'inventoryRap' }, Ads: { usd: 'adsUsd', value: 'adsValue', rap: 'adsRap' }, Search: { usd: 'searchUsd', value: 'searchValue', rap: 'searchRap' }, Item: { usd: 'itemUsd', value: 'itemValue' }, Calc: { value: 'calcValue' }, Avatar: { value: 'avatarValue' }, Bot: { value: 'botValue' } };
  const MASTER_KEYS = { usd: 'showUsd', value: 'showValues', rap: 'showRap' };

  function shows(place) {
    const pick = (k) => {
      const keys = PLACE_KEYS[typeof place === 'function' ? place() : place];
      const s = fiatSettings || {};
      if (s[MASTER_KEYS[k]] === false) return false;
      return keys && keys[k] ? s[keys[k]] !== false : VISIBLE[k];
    };
    return { get usd() { return pick('usd'); }, get value() { return pick('value'); }, get rap() { return pick('rap'); } };
  }

  function valueTip(price) {
    const v = itemValue(price);
    return v ? lt('Value: {value}', { value: formatNumber(v) }) : '';
  }

  const STATUS_WHY = {
    estimated: LT('Not many completed trades, so this is a best estimate, not a firm market price'),
    low_data: LT('There isn’t much recent trade or sales data, so take this value with care'),
    low_data_higher: LT('The little recent data there is points to it being worth more than its current value'),
    low_data_lower: LT('The little recent data there is points to it being worth less than its current value'),
    manipulated: LT('Its RAP or price shows signs of manipulation, so it’s unreliable'),
    volatile: LT('Its price moves around a lot, from comped copies, hoard releases or outlying proofs'),
    suspicious: LT('Something about this item looks off, so take its value with care'),
  };

  const statusOf = (item) => item && Object.hasOwn(STATUS_WHY, item.status) ? item.status : '';

  function tagIcon(file, label, why) {
    const node = el('span', 'routility-injected routility-gem');
    node.setAttribute('role', 'img');
    const light = Object.hasOwn(STATUS_WHY, file);
    for (const dir of light ? ['', 'light/'] : ['']) {
      const img = el('img', !light ? '' : dir ? 'routility-gem-light' : 'routility-gem-dark');
      img.alt = '';
      img.src = chrome.runtime.getURL('assets/icons/tags/' + dir + file + '.svg');
      node.appendChild(img);
    }
    const tip = why ? label + ': ' + why : label;
    node.setAttribute('aria-label', tip);
    node.dataset.rtTip = tip;
    node.dataset.label = label;
    return node;
  }

  function hoardIcon(share) {
    return tagIcon('hoarded', lt('Hoarded'), share > 0 ? lt('A few owners hold {pct}% of the copies, so the price can swing', { pct: Math.round(share * 100) }) : lt('A few accounts hold most of the copies, so the price can swing'));
  }

  function holdIcon() {
    const node = tagIcon('on-hold', lt('On hold, can’t be traded yet'));
    node.classList.add('routility-gem-hold');
    return node;
  }

  const TRADE_TAGS = { nft: LT('Not for trade'), op: LT('Overpay'), ask: LT('Asking {value}'), up: LT('Upgrade'), down: LT('Downgrade'), eq: LT('Equal'), low: LT('Lowball') };

  function tradeTagText(tag, ask) {
    if (!Object.hasOwn(TRADE_TAGS, tag) || (tag === 'ask' && !(ask > 0))) return '';
    return lt(TRADE_TAGS[tag], { value: formatNumber(ask) });
  }

  function tradeTag(tag, ask, n) {
    const text = tradeTagText(tag, ask);
    return text ? el('span', 'routility-hc-tag routility-tt routility-tt-' + tag, n > 1 ? text + ' x' + formatNumber(n) : text) : '';
  }

  function hasTags(item) {
    return !!(item && (item.rare || item.ultra || item.projected || item.hoarded || statusOf(item)));
  }

  function tagIcons(item, onHold) {
    const out = [];
    if (item && item.ultra) out.push(tagIcon('ultra-rare', lt('Ultra Rare'), lt('One of the rarest limiteds, very few copies exist')));
    else if (item && item.rare) out.push(tagIcon('rare', lt('Rare'), lt('Very few copies exist')));
    if (onHold) out.push(holdIcon());
    if (item && item.projected) out.push(tagIcon('projected', lt('Projected'), lt('Its RAP is pushed up by recent sales above its usual price')));
    if (item && item.hoarded) out.push(hoardIcon(Number(item.hoardShare) || 0));
    const status = statusOf(item);
    if (status) out.push(tagIcon(status, lt(item.status_label || status), lt(STATUS_WHY[status])));
    return out;
  }

  let tagsOn = true;
  chrome.storage.local.get('routilitySettings', (s) => { tagsOn = (s.routilitySettings || {}).itemTags !== false; });

  function cardTags(card, price, key) {
    const host = card.querySelector('.item-card-thumb-container');
    if (!host) return;
    if (!price && key) price = flagCache.get(key);
    const want = tagsOn && price ? (price.projected ? 'p' : '') + (price.rare ? 'r' : '') + (price.ultra ? 'u' : '') + (price.hoarded ? 'h' : '') + statusOf(price) : '';
    let box = host.querySelector(':scope > .routility-card-tags');
    if ((box ? box.dataset.tags : '') === want) return;
    box?.remove();
    if (!want) return;
    box = el('span', 'routility-injected routility-card-tags');
    box.dataset.tags = want;
    box.append(...tagIcons(price));
    host.appendChild(box);
  }

  function rememberProfileClick(e) {
    const a = e.target.closest?.('a[href]');
    if (!a) return;
    const m = (a.getAttribute('href') || '').match(/\/users\/(\d+)\/profile/);
    if (!m) return;
    try { chrome.storage.local.set({ routilityLastProfile: { id: m[1], t: Date.now() } }); } catch {}
  }
  document.addEventListener('click', rememberProfileClick, true);
  document.addEventListener('auxclick', rememberProfileClick, true);

  function usdIcon(cls) {
    const icon = el('span', 'routility-usd-ic routility-usd-mark' + (cls ? ' ' + cls : ''));
    icon.setAttribute('aria-hidden', 'true');
    return icon;
  }

  function verifiedBadge() {
    const wrap = el('span', 'relative flex items-center justify-center routility-injected routility-verified');
    const plate = el('span', 'grow-0 shrink-0 basis-auto icon icon-filled-verified-backplate content-system-emphasis');
    plate.setAttribute('aria-hidden', 'true');
    const check = el('span', 'grow-0 shrink-0 basis-auto icon icon-filled-verified-check absolute');
    check.setAttribute('aria-hidden', 'true');
    check.style.color = 'white';
    wrap.append(plate, check);
    return wrap;
  }

  let blockedUrl = '';
  try { chrome.storage.local.get('routilityBlockedThumb', (st) => { if (/^https:\/\/tr\.rbxcdn\.com\//.test(st.routilityBlockedThumb || '')) blockedUrl = st.routilityBlockedThumb; }); } catch {}

  function blockedThumb(t) {
    if (t.imageUrl && /UnapprovedImage/.test(t.imageUrl) && t.imageUrl !== blockedUrl) {
      blockedUrl = t.imageUrl;
      try { chrome.storage.local.set({ routilityBlockedThumb: blockedUrl }); } catch {}
    }
    return t.imageUrl || blockedUrl || 'blocked';
  }

  const HIDDEN_TIP = LT('Roblox hides friend lists for some accounts due to regional restrictions, so this list doesn\u2019t show on Roblox. RoUtility loads it from Roblox\u2019s official API.');

  const PRIVATE_TIP = LT('This player set their friend list to private on Roblox. RoUtility loads it from Roblox\u2019s official API.');

  function hiddenNote(reason) {
    const note = el('span', 'routility-injected routility-hidden-source');
    const logo = el('img', 'routility-hidden-logo');
    logo.src = chrome.runtime.getURL('assets/icons/logo.png');
    logo.alt = '';
    note.appendChild(logo);
    note.appendChild(el('span', null, lt('Shown via RoUtility')));
    note.tabIndex = 0;
    note.dataset.rtTip = lt(reason === 'private' ? PRIVATE_TIP : HIDDEN_TIP);
    return note;
  }

  let rowGateState = null;

  function gateState() {
    if (!rowGateState || rowGateState.path !== RoUtilityPath()) rowGateState = { path: RoUtilityPath(), queue: [], open: false, timer: 0, waits: 0, start: 0 };
    return rowGateState;
  }

  function gateArm(g) {
    if (g.timer || g.open) return;
    g.start = Date.now();
    const tryOpen = () => {
      if (rowGateState !== g) return;
      if (g.waits > 0 && Date.now() - g.start < 1500) {
        g.timer = setTimeout(tryOpen, 40);
        return;
      }
      g.open = true;
      const q = g.queue;
      g.queue = [];
      requestAnimationFrame(() => {
        for (const f of q) {
          try { f(); } catch {}
        }
        document.documentElement.classList.remove('routility-rows-hold');
      });
    };
    g.timer = setTimeout(tryOpen, 350);
  }

  function rowGate(fn) {
    const g = gateState();
    if (g.open) return fn();
    g.queue.push(fn);
    gateArm(g);
  }

  rowGate.wait = (job) => {
    const g = gateState();
    if (g.open) return;
    g.waits++;
    gateArm(g);
    Promise.resolve(job).catch(() => {}).then(() => { g.waits--; });
  };

  function ownNode(n) {
    if (!n) return false;
    if (n.nodeType !== 1) n = n.parentElement;
    return !!(n && n.closest && n.closest('.routility-injected, [class*="routility-card"], [class*="routility-tag"], .routility-usd'));
  }

  function foreign(records) {
    for (const r of records) {
      if (!ownNode(r.target)) {
        if (r.type !== 'childList') return true;
        for (const n of r.addedNodes) if (!ownNode(n) && !(n.nodeType === 1 && /routility/.test(n.className || ''))) return true;
        for (const n of r.removedNodes) if (!(n.nodeType === 1 && /routility/.test(String(n.className || '')))) return true;
      }
    }
    return false;
  }

  function onFrame(fn) {
    let queued = false;
    const run = () => { queued = false; fn(); };
    return () => {
      if (queued) return;
      queued = true;
      if (document.visibilityState === 'visible') requestAnimationFrame(run);
      else setTimeout(run, 50);
    };
  }

  function dragRange(input) {
    let id = null;
    const fire = (type) => input.dispatchEvent(new Event(type, { bubbles: true }));
    const moveTo = (e) => {
      const r = input.getBoundingClientRect();
      const min = Number(input.min || 0);
      const max = Number(input.max || 100);
      const step = Number(input.step) || 1;
      const ratio = Math.min(1, Math.max(0, (e.clientX - r.left - 9) / Math.max(1, r.width - 18)));
      const places = (String(input.step).split('.')[1] || '').length;
      const next = String(Number((min + Math.round(ratio * (max - min) / step) * step).toFixed(places)));
      if (next === input.value) return;
      input.value = next;
      fire('input');
    };
    const stop = (e) => {
      if (id !== e.pointerId) return;
      id = null;
      if (input.hasPointerCapture(e.pointerId)) input.releasePointerCapture(e.pointerId);
      fire('change');
    };
    input.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || input.disabled) return;
      e.preventDefault();
      e.stopPropagation();
      id = e.pointerId;
      input.setPointerCapture(e.pointerId);
      input.focus({ preventScroll: true });
      moveTo(e);
    });
    input.addEventListener('pointermove', (e) => { if (id === e.pointerId) moveTo(e); });
    input.addEventListener('pointerup', stop);
    input.addEventListener('pointercancel', stop);
    input.addEventListener('mousedown', (e) => e.stopPropagation());
    input.style.touchAction = 'none';
    return input;
  }

  function formatNumber(value) {
    return WHOLE.format(Math.round(Number(value) || 0));
  }

  function compactCash(n) {
    const [d, u] = n >= 9995e5 ? [1e9, 'B'] : n >= 9995e2 ? [1e6, 'M'] : [1e3, 'K'];
    const v = n / d;
    const t = v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2);
    return (t.includes('.') ? t.replace(/\.?0+$/, '') : t) + u;
  }

  function itemValue(price) {
    const v = Number(price && price.value);
    return v > 0 ? v : 0;
  }

  function shortValue(n) {
    return n >= 10000 ? compactCash(n) : formatNumber(n);
  }

  function itemTipCard(info) {
    const card = el('div', 'routility-itip');
    const title = el('div', 'routility-itip-title', info.name || '');
    if (info.serial) title.appendChild(serialTag(info.serial, info.name, 'routility-itip-serial'));
    card.appendChild(title);
    const row = (key, label, icon, text) => {
      if (info[key] === undefined) return;
      const n = Number(info[key]);
      const v = el('span', 'routility-itip-v');
      if (n > 0 && icon) v.appendChild(el('span', icon + ' routility-itip-ic'));
      v.appendChild(document.createTextNode(n > 0 ? text(n) : '-'));
      const line = el('div', 'routility-itip-row');
      line.append(el('span', 'routility-itip-k', label), v);
      card.appendChild(line);
    };
    row('value', lt('Value'), 'routility-pill-ic routility-pill-ic-logo', n => formatNumber(Math.round(n)));
    row('usd', lt('Price'), null, n => formatCash(n));
    row('rap', lt('RAP'), 'routility-val-icon', n => formatNumber(Math.round(n)));
    return card;
  }

  function itemTip(node, info) {
    node.dataset.rtTip = info.name || '';
    node.dataset.rtTipPlace = 'top';
    node.rtTipBuild = () => itemTipCard(info);
    return node;
  }

  function statRow(userId) {
    const link = document.querySelector(['friends', 'followers', 'following'].map(k => `a[href*="/users/${userId}/friends#!/${k}"].radius-circle:not(.routility-injected, .routility-mutual-chip)`).join(', '))
      || document.querySelector('.user-profile-header .flex-nowrap.gap-small.flex > a.radius-circle[aria-disabled="true"]:not([href], .routility-injected)');
    const row = link && link.parentElement;
    if (!row) return null;
    const own = [...row.children].filter(n => n.matches('a[aria-disabled]:not(.routility-injected, .routility-mutual-chip, .routility-groups-chip, #roproMutualCountNode, [class*="ropro-"])'));
    return { row, following: own[2] || null };
  }

  let sharedSpot = 'name';
  let sharedPics = false;
  const sharedItems = {};
  const SHARED = '.routility-shared, .routility-shared-li, .routility-shared-pill';

  function readShared(s = {}) {
    const spot = ['stats', 'pill'].includes(s.mutualSpot) ? s.mutualSpot : 'name';
    const pics = s.mutualPics === true;
    if (spot === sharedSpot && pics === sharedPics) return;
    sharedSpot = spot;
    sharedPics = pics;
    document.querySelectorAll('.routility-classic-handle').forEach(n => { delete n.dataset.rtTight; });
    redoShared(document);
  }

  function redoShared(root) {
    const kinds = ['friends', 'groups'].filter(k => sharedItems[k] && root.querySelector('.routility-shared-' + k));
    root.querySelectorAll(SHARED).forEach(n => n.remove());
    kinds.forEach(k => placeShared(sharedItems[k]));
  }

  chrome.storage.local.get('routilitySettings', (s) => readShared(s.routilitySettings));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.routilitySettings) readShared(changes.routilitySettings.newValue);
  });

  function sharedLink(o, text) {
    const a = el('a', 'routility-injected routility-shared routility-shared-' + o.kind);
    a.href = o.href;
    const line = el('span');
    const at = text.indexOf(o.count);
    line.append(text.slice(0, at), el('b', null, o.count), text.slice(at + o.count.length));
    if (sharedPics) a.appendChild(o.stack(16));
    a.appendChild(line);
    return o.trigger(a);
  }

  function placeShared(o) {
    const root = document.querySelector('.routility-classic');
    const handle = root && root.querySelector('.routility-classic-handle');
    if (!handle) return;
    sharedItems[o.kind] = o;
    const own = '.routility-shared-' + o.kind;
    const put = (box, node) => box.insertBefore(node, o.kind === 'friends' ? box.querySelector(':scope > .routility-shared-groups') : null);
    if (sharedSpot === 'stats' && !handle.dataset.rtTight) {
      const info = root.querySelector('.header-details ul.details-info');
      if (!info) return;
      if (!info.querySelector(own)) {
        const li = el('li', 'routility-injected routility-shared-li routility-shared-' + o.kind);
        const a = el('a', 'text-name');
        a.href = o.href;
        if (sharedPics) a.appendChild(o.stack(16));
        a.append(o.count);
        li.append(o.trigger(a), el('div', 'text-label font-caption-header', o.short.replace(o.count, '').trim()));
        li.dataset.rtAt = Date.now();
        put(info, li);
        setTimeout(() => li.isConnected && placeShared(o), 450);
      }
      if ([...info.querySelectorAll('.routility-shared-li')].some(n => Date.now() - n.dataset.rtAt < 400)) return;
      const actions = root.querySelector('.details-actions');
      if (!actions || !actions.children.length) return;
      const box = actions.getBoundingClientRect();
      if (info.getBoundingClientRect().right <= box.left && box.right <= root.querySelector('.profile-header-content').getBoundingClientRect().right) return;
      handle.dataset.rtTight = '1';
      return redoShared(root);
    }
    if (sharedSpot === 'pill' && !handle.dataset.rtTight) {
      const row = root.querySelector('.routility-value-row');
      if (row && row.dataset.state !== 'ready') return;
      if (row) {
        handle.querySelectorAll('.routility-shared').forEach(n => n.remove());
        let pill = row.querySelector(':scope > .routility-shared-pill');
        if (!pill) {
          pill = el('span', 'routility-injected routility-shared-pill');
          row.insertBefore(pill, row.querySelector(':scope > .routility-col-buttons'));
        }
        if (!pill.querySelector(own)) {
          const a = sharedLink(o, o.short);
          a.dataset.rtAt = Date.now();
          put(pill, a);
          setTimeout(() => a.isConnected && placeShared(o), 450);
        }
        if ([...pill.children].some(n => Date.now() - n.dataset.rtAt < 400)) return;
        const edge = root.querySelector('.profile-header-content').getBoundingClientRect().right;
        if (row.scrollWidth <= row.clientWidth + 1 && row.lastElementChild.getBoundingClientRect().right <= edge) return;
        handle.dataset.rtTight = '1';
        return redoShared(root);
      }
    }
    if (!handle.querySelector(own)) put(handle, sharedLink(o, o.text));
  }

  function valueTag(value, opts = {}) {
    const v = Number(value) || 0;
    const tag = el('span', 'routility-val' + (opts.className ? ' ' + opts.className : ''));
    const icon = el('img', 'routility-val-logo');
    icon.src = chrome.runtime.getURL('assets/icons/logo.png');
    icon.alt = '';
    if (opts.sign) tag.appendChild(el('span', opts.textClass || null, opts.sign));
    tag.append(icon, el('span', opts.textClass || null, opts.short ? shortValue(v) : formatNumber(v)));
    if (opts.tip !== false) tag.dataset.rtTip = lt('Value: {value}', { value: formatNumber(v) });
    return tag;
  }

  async function getJsonStatus(url) {
    try {
      const r = await fetch(url, { credentials: 'include' });
      return { status: r.status, body: r.ok ? await r.json() : null };
    } catch {
      return { status: 0, body: null };
    }
  }

  const FRIENDS_TTL = 5 * 60 * 1000;
  const NET_EPOCH = 621355968000000000n;
  const friendJobs = new Map();

  async function friendsGet(url) {
    for (let tries = 0; ; tries++) {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 8000);
      try {
        const r = await fetch(url, { credentials: 'include', cache: 'no-store', signal: ctl.signal });
        if (r.status === 429 && tries < 5) {
          await new Promise(res => setTimeout(res, 1200 * (tries + 1)));
          continue;
        }
        return { status: r.status, body: r.ok ? await r.json() : null };
      } catch {
        if (tries >= 2) return { status: 0, body: null };
        await new Promise(res => setTimeout(res, 800));
      } finally {
        clearTimeout(timer);
      }
    }
  }

  function cursorTicks(cursor) {
    const m = /^\d+:(\d+)$/.exec(cursor || '');
    return m ? BigInt(m[1]) : null;
  }

  async function friendWalk(userId, cursor) {
    const out = [];
    for (let page = 0; page < 60; page++) {
      const r = await friendsGet(friendPage(userId, cursor));
      if (!r.body) return null;
      for (const x of r.body.PageItems || r.body.data || []) out.push(Number(x.id));
      cursor = r.body.NextCursor || r.body.nextPageCursor || '';
      if (!cursor) return out;
    }
    return null;
  }

  function friendPage(userId, cursor) {
    return `https://friends.roblox.com/v1/users/${userId}/friends/find?limit=50${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`;
  }

  async function friendSlices(userId, total) {
    const user = await friendsGet(`https://users.roblox.com/v1/users/${userId}`);
    const born = Date.parse(user.body && user.body.created);
    if (!Number.isFinite(born)) return null;
    const ticks = ms => BigInt(Math.round(ms)) * 10000n + NET_EPOCH;
    const now = Date.now() + 86400000;
    const lanes = 5;
    const budget = Math.ceil(total / 50) + 6;
    let spent = 0;
    const edge = i => (i >= lanes ? ticks(born - 86400000) : ticks(now - (now - born) * (i / lanes) ** 2));
    const ranges = Array.from({ length: lanes }, (_, i) => ({ cursor: i ? '1:' + edge(i) : '', at: edge(i), lo: edge(i + 1), per: 0n, ids: [], started: false, done: false }));
    let failed = false;
    const run = async (r) => {
      r.started = true;
      for (let page = 0; page < 60 && !failed; page++) {
        spent++;
        const res = await friendsGet(friendPage(userId, r.cursor));
        if (!res.body) break;
        for (const x of res.body.PageItems || []) r.ids.push(Number(x.id));
        const next = res.body.NextCursor || '';
        const t = cursorTicks(next);
        if (!next || (t !== null && t + 10000n < r.lo)) {
          r.done = true;
          return;
        }
        if (t === null) break;
        r.cursor = next;
        r.per = r.at - t;
        r.at = t;
      }
      failed = true;
    };
    const worker = async () => {
      while (!failed) {
        let r = ranges.find(x => !x.started);
        if (!r) {
          const left = x => Number(x.at - x.lo) / Number(x.per);
          const best = ranges.filter(x => x.started && !x.done && x.per > 0n && x.at - x.lo > 4n * x.per).sort((x, y) => left(y) - left(x))[0];
          if (!best || spent >= budget) return;
          const mid = (best.at + best.lo) / 2n;
          r = { cursor: '1:' + mid, at: mid, lo: best.lo, per: 0n, ids: [], started: false, done: false };
          best.lo = mid;
          ranges.splice(ranges.indexOf(best) + 1, 0, r);
        }
        await run(r);
      }
    };
    await Promise.all(Array.from({ length: lanes }, worker));
    if (failed) return null;
    const seen = new Set();
    const ids = [];
    let masked = 0;
    for (const r of ranges) {
      for (const x of r.ids) {
        if (!(x > 0)) masked++;
        else if (!seen.has(x)) {
          seen.add(x);
          ids.push(x);
        }
      }
    }
    const hidden = total - ids.length;
    if (hidden < 0 || hidden > masked) return null;
    return ids.concat(Array(hidden).fill(-1));
  }

  async function loadFriendIds(userId, ordered) {
    const base = `https://friends.roblox.com/v1/users/${userId}/friends`;
    const [count, all] = await Promise.all([friendsGet(base + '/count'), ordered ? null : friendsGet(base)]);
    if (all && all.status === 403) return null;
    const total = Number(count.body && count.body.count);
    const known = Number.isFinite(total);
    const list = all && all.body && Array.isArray(all.body.data) ? all.body.data.map(x => Number(x.id)) : null;
    if (list && (known ? list.length === total : list.length < 200)) return list;
    if (known && total > 200) {
      const sliced = await friendSlices(userId, total).catch(() => null);
      if (sliced) return sliced;
    }
    return friendWalk(userId, '');
  }

  function friendIds(userId, opts = {}) {
    const id = String(userId);
    const key = id + (opts.ordered ? ':ordered' : '');
    const hit = friendJobs.get(key);
    if (hit && !opts.fresh && Date.now() - hit.at < FRIENDS_TTL) return hit.job;
    const entry = { at: Date.now(), job: null };
    entry.job = loadFriendIds(id, !!opts.ordered).then((ids) => {
      if (!ids && friendJobs.get(key) === entry) friendJobs.delete(key);
      return ids;
    });
    friendJobs.set(key, entry);
    return entry.job;
  }

  async function collectibles(userId, opts = {}) {
    const pages = opts.pages || 50;
    const onProgress = opts.onProgress || (() => {});
    const out = [];
    let cursor = '';
    let page = 0;
    for (; !opts.inventory && page < pages; page++) {
      const r = await getJsonStatus(`https://trades.roblox.com/v2/users/${userId}/tradableItems?sortBy=CreationTime&sortOrder=Desc&limit=100${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`);
      if (!r.body || !Array.isArray(r.body.items)) break;
      for (const it of r.body.items) {
        const t = it.itemTarget || {};
        if (!t.targetId) continue;
        const bundle = t.itemType === 'Bundle';
        const copies = Array.isArray(it.instances) && it.instances.length ? it.instances : [it];
        for (const x of copies) {
          out.push({
            id: (bundle ? 'b' : '') + t.targetId,
            targetId: String(t.targetId),
            bundle,
            name: it.itemName || '',
            rap: Number(x.recentAveragePrice ?? it.recentAveragePrice) || 0,
            serial: x.serialNumber ?? null,
            onHold: !!x.isOnHold,
            key: x.collectibleItemInstanceId || (t.targetId + ':' + out.length),
          });
        }
      }
      onProgress(out.length);
      cursor = r.body.nextPageCursor || '';
      if (!cursor) return { status: 'ok', items: out, complete: true };
    }
    if (page > 0) return { status: 'ok', items: out, complete: false };
    cursor = '';
    for (page = 0; page < pages; page++) {
      const r = await getJsonStatus(`https://inventory.roblox.com/v1/users/${userId}/assets/collectibles?limit=100&sortOrder=Desc${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`);
      if (r.status === 403) return { status: 'private', items: [] };
      if (r.status === 400) return { status: 'invalid', items: [] };
      if (!r.body || !Array.isArray(r.body.data)) return page ? { status: 'ok', items: out, complete: false } : { status: 'error', items: [] };
      for (const a of r.body.data) {
        out.push({ id: String(a.assetId), targetId: String(a.assetId), bundle: false, name: a.name || '', rap: Number(a.recentAveragePrice) || 0, serial: a.serialNumber ?? null, onHold: !!a.isOnHold, key: String(a.userAssetId || a.assetId + ':' + out.length) });
      }
      onProgress(out.length);
      cursor = r.body.nextPageCursor || '';
      if (!cursor) return { status: 'ok', items: out, complete: true };
    }
    return { status: 'ok', items: out, complete: false };
  }

  async function itemModel(item, signal) {
    if (item.bundle) return null;
    for (let i = 0; i < 6 && !signal.aborted; i++) {
      const r = await fetch(`https://thumbnails.roblox.com/v1/assets-thumbnail-3d?assetId=${item.id}`, { credentials: 'include', signal });
      if (!r.ok && r.status !== 429) return null;
      const d = r.ok ? await r.json() : null;
      if (d && d.state === 'Completed' && d.imageUrl) {
        const info = await fetch(d.imageUrl, { credentials: 'omit', signal });
        return info.ok ? info.json() : null;
      }
      if (d && /Blocked|Error/.test(d.state || '')) return null;
      await pause(900 * (i + 1));
    }
    return null;
  }

  function catalogFor(list) {
    const byId = new Map();
    const byBundle = new Map();
    for (const i of list || []) {
      byId.set(String(i.id), i);
      if (i.bundleId) byBundle.set(String(i.bundleId), i);
    }
    return (entry) => (entry.bundle ? byBundle.get(entry.targetId) : byId.get(entry.targetId)) || null;
  }

  const SERIAL_YEAR = /(?:^|\D)((?:19|20)\d{2})(?!\d)/g;

  function serialKind(serial, name) {
    if (serial == null || serial === '') return '';
    const n = Number(serial);
    if (!Number.isInteger(n) || n < 0) return '';
    const t = String(n);
    if (n <= 1) return 'one';
    if (n === 1337) return 'leet';
    if (n >= 1900 && n <= 2099 && [...String(name || '').matchAll(SERIAL_YEAR)].some(m => Number(m[1]) === n)) return 'year';
    if (n <= 3) return n === 3 ? 'third' : 'second';
    if (n <= 10) return 'top10';
    if (/^(\d)\1{2,}$/.test(t)) return 'repeat';
    if (/^[1-9]00+$/.test(t)) return 'round';
    if (t.length >= 3 && '123456789'.startsWith(t)) return 'seq';
    return '';
  }

  function serialText(text, name) {
    const out = document.createDocumentFragment();
    for (const part of String(text).split(/(#\d[\d,]*)/)) {
      if (!part) continue;
      const kind = /^#\d/.test(part) ? serialKind(part.replace(/\D/g, ''), name) : '';
      out.append(kind ? el('span', 'routility-sn routility-sn-' + kind, part.replace(/,$/, '')) : part);
      if (kind && part.endsWith(',')) out.append(',');
    }
    return out;
  }

  function serialTag(serial, name, className) {
    const tag = el('span', className);
    tag.appendChild(serialText('#' + formatNumber(Number(serial)), name));
    return tag;
  }

  function serialFrame(box, serial, name, className) {
    const kind = serialKind(serial, name);
    if (kind) box.classList.add('routility-sp', 'routility-sp-' + kind);
    box.appendChild(serialTag(serial, name, className + (kind ? ' routility-sp-tag' : '')));
  }

  const SERIAL_INK = {
    one: ['#ffd36b', '#fff3c4', '#ffb547'], leet: ['#6ff3ff', '#b18cff', '#ff8ad8'], year: ['#ffb36b', '#ffe27a', '#ff7aa8'],
    second: ['#f4f7fb', '#b9c6d6', '#dfe7f0'], third: ['#f0b07a', '#c9773a', '#ffd2a6'], top10: ['#ffd0b0', '#ff9fb5'],
    repeat: ['#ffd36b', '#ff8ad8', '#7cc8ff'], round: ['#8ef0d0', '#7fd8f5'], seq: ['#c8f07a', '#ffe08a'],
  };

  function serialInk(g, serial, name, x, width) {
    const inks = SERIAL_INK[serialKind(serial, name)];
    if (!inks) return null;
    const fill = g.createLinearGradient(x, 0, x + width, 0);
    inks.forEach((c, i) => fill.addColorStop(i / (inks.length - 1), c));
    return fill;
  }

  function afterTax(robux) {
    return Math.floor((Number(robux) || 0) * 7 / 10);
  }

  function taxNote(robux, className) {
    const box = el('span', 'routility-injected routility-tax-note' + (className ? ' ' + className : ''));
    for (const part of lt('Includes {robux} ({after} after tax)', { after: formatNumber(afterTax(robux)) }).split(/(\{robux\})/)) {
      if (part !== '{robux}') { if (part) box.append(part); continue; }
      const amount = el('span', 'routility-tax-robux');
      amount.append(el('span', 'icon-robux-16x16'), formatNumber(robux));
      box.append(amount);
    }
    box.dataset.rtTip = lt('Roblox takes 30% of Robux in trades. Value counts what’s left, Price counts all of it and RAP counts none.');
    return box;
  }

  function cashTile(kind, amount) {
    const robux = kind === 'robux';
    const box = el('span', 'routility-calc-cash routility-calc-cash-' + (robux ? 'robux' : 'usd'));
    const art = el('img', 'routility-calc-cash-art');
    art.alt = '';
    art.src = chrome.runtime.getURL(`assets/icons/calc/cash-${robux ? 'robux' : 'usd'}.webp`);
    const label = el('span', 'routility-calc-cash-amt');
    const exact = robux ? formatNumber(amount) : formatCash(amount);
    if (robux) label.append(el('span', 'icon-robux-16x16 routility-calc-cash-robux-icon'), el('span', null, amount >= 100000 ? compactCash(amount) : exact));
    else label.textContent = toCash(amount) >= 100000 ? fiat.symbol + compactCash(toCash(amount)) : exact;
    box.dataset.rtTip = robux ? 'R$ ' + exact : exact;
    box.append(art, label);
    return box;
  }

  function adminBadge() {
    const icon = el('span', 'routility-injected routility-admin-badge grow-0 shrink-0 basis-auto icon icon-filled-tilt size-[var(--icon-size-small)] content-system-contrast');
    icon.setAttribute('role', 'img');
    icon.setAttribute('aria-label', lt('Roblox admin'));
    return icon;
  }

  function dropTop(r, pop, gap = 6) {
    const h = pop.offsetHeight;
    const low = r.bottom + gap;
    const high = r.top - gap - h;
    const end = window.innerHeight - 4;
    if (low + h <= end) return Math.round(low) + 'px';
    return Math.round(high > 48 ? high : Math.max(48, end - h)) + 'px';
  }

  function trackPopover(pop, anchor, place, close) {
    let queued = false;
    const update = () => {
      queued = false;
      if (!pop.isConnected) return stop();
      if (!anchor.isConnected) return close();
      const r = anchor.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || (r.width === 0 && r.height === 0)) return close();
      place();
    };
    const onScroll = (e) => {
      if (e && e.type === 'scroll' && e.target instanceof Node && pop.contains(e.target)) return;
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };
    const stop = () => {
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    return stop;
  }

  const RETRY_DELAYS = [300, 1000, 2000];

  async function myHeadshot(res, msg) {
    const me = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    const fun = window.RoUtilityFun;
    if (!res || typeof res !== 'object' || !me || !fun || !fun.headshot || !(msg.ids || []).map(String).includes(me)) return res;
    const url = await fun.headshot().catch(() => null);
    return url ? Object.assign({}, res, { [me]: url }) : res;
  }

  function funAdmins(res, msg) {
    const badges = window.RoUtilityFun && window.RoUtilityFun.badges && window.RoUtilityFun.badges();
    const me = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    if (!badges || !me || !res || !Array.isArray(res.admins) || !(msg.ids || []).map(String).includes(me)) return res;
    const others = res.admins.filter(id => String(id) !== me);
    return Object.assign({}, res, { admins: badges.admin ? others.concat(typeof res.admins[0] === 'number' ? Number(me) : me) : others });
  }

  function request(msg, accept = (r) => r !== undefined) {
    if (msg && msg.type === 'getHeadshots') return send(msg, accept).then(res => myHeadshot(res, msg));
    if (msg && msg.type === 'robloxAdmins') return send(msg, accept).then(res => funAdmins(res, msg));
    return send(msg, accept);
  }

  function send(msg, accept) {
    return new Promise((resolve) => {
      let attempt = 0;
      const tryOnce = () => {
        if (!chrome.runtime?.id) return resolve(undefined);
        try {
          chrome.runtime.sendMessage(msg, (res) => {
            void chrome.runtime.lastError;
            if (accept(res) || attempt >= RETRY_DELAYS.length) return resolve(res);
            setTimeout(tryOnce, RETRY_DELAYS[attempt++]);
          });
        } catch {
          if (attempt >= RETRY_DELAYS.length) return resolve(undefined);
          setTimeout(tryOnce, RETRY_DELAYS[attempt++]);
        }
      };
      tryOnce();
    });
  }

  const priceCache = new Map();

  function cardKey(card) {
    for (const a of card.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href');
      const asset = href.match(/\/catalog\/(\d+)/);
      if (asset) return 'id:' + asset[1];
      const bundle = href.match(/\/bundles\/(\d+)/);
      if (bundle) {
        const limited = card.closest('.trade-request-window-offer, .trade-list-detail-offer') ||
          card.querySelector('.icon-shop-limited, .icon-limited-unique-label:not(.ng-hide), .icon-limited-label:not(.ng-hide)');
        const name = limited ? (card.querySelector('.item-card-name, .item-name')?.textContent || a.textContent || '').trim().toLowerCase() : '';
        return 'bundle:' + bundle[1] + (name ? ':' + name : '');
      }
    }
    return null;
  }

  function priceTitle(price) {
    if (!price) return '';
    return [valueTip(price), price.demand && lt('Demand: {demand}', { demand: price.demand })].filter(Boolean).join(', ');
  }

  let priceWait = 0;
  let priceBackoff = 0;
  const flagCache = new Map();

  function loadPrices(keys) {
    const missing = [...new Set(keys.filter(k => k && !priceCache.has(k)))];
    if (!missing.length) return Promise.resolve();
    const left = priceWait - Date.now();
    if (left > 0) return new Promise(r => setTimeout(r, left));
    const ids = missing.filter(k => k.startsWith('id:')).map(k => k.slice(3));
    const names = missing.filter(k => k.startsWith('name:')).map(k => k.slice(5));
    const bundles = missing.filter(k => k.startsWith('bundle:')).map(k => k.slice(7));
    const pending = request({ type: 'getPrices', ids, names, bundles }, r => !!(r && r.ready)).then(result => {
      if (!result || !result.ready) {
        for (const k of missing) priceCache.delete(k);
        priceBackoff = Math.min(12000, priceBackoff ? priceBackoff * 2 : 3000);
        priceWait = Date.now() + priceBackoff;
        return;
      }
      priceBackoff = 0;
      for (const id of ids) {
        priceCache.set('id:' + id, result.ids[id] || null);
        if (result.flags && result.flags[id]) flagCache.set('id:' + id, result.flags[id]);
      }
      for (const n of names) priceCache.set('name:' + n, result.names[n] || null);
      for (const b of bundles) priceCache.set('bundle:' + b, (result.bundles || {})[b] || null);
    });
    for (const k of missing) priceCache.set(k, pending);
    return pending;
  }

  async function prices(keys) {
    await loadPrices(keys);
    await Promise.all(keys.map(k => priceCache.get(k)).filter(v => v instanceof Promise));
    return keys.map(k => {
      if (!k) return null;
      if (!priceCache.has(k)) return undefined;
      const v = priceCache.get(k);
      return v instanceof Promise ? undefined : v;
    });
  }

  function priceNow(key) {
    const v = priceCache.get(key);
    return v instanceof Promise ? undefined : v;
  }

  let liveOn = true;
  let liveAt = 0;
  let liveBusy = false;
  chrome.storage.local.get('routilitySettings', (st) => { liveOn = (st.routilitySettings || {}).livePrices !== false; });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.routilitySettings) liveOn = (changes.routilitySettings.newValue || {}).livePrices !== false;
  });

  function priceDir(o, n) {
    if (!o || !n) return 0;
    const d = [(Number(n.usd) || 0) - (Number(o.usd) || 0), itemValue(n) - itemValue(o), (Number(n.rap) || 0) - (Number(o.rap) || 0)].find(x => Math.abs(x) >= 0.005);
    return d ? Math.sign(d) : 0;
  }

  async function liveTick() {
    if (!liveOn || liveBusy || document.hidden || location.hostname !== 'www.roblox.com' || (!priceCache.size && !/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:catalog|bundles)\/\d+/i.test(location.pathname))) return;
    liveBusy = true;
    try {
      const r = await request({ type: 'pricesVersion' }, x => !!(x && x.at));
      if (!r || !r.at) return;
      if (r.at === liveAt) return;
      const keys = [...priceCache.keys()].filter(k => !(priceCache.get(k) instanceof Promise));
      const ids = keys.filter(k => k.startsWith('id:')).map(k => k.slice(3));
      const names = keys.filter(k => k.startsWith('name:')).map(k => k.slice(5));
      const bundles = keys.filter(k => k.startsWith('bundle:')).map(k => k.slice(7));
      const changed = {};
      if (keys.length) {
        const res = await request({ type: 'getPrices', ids, names, bundles }, x => !!(x && x.ready));
        if (!res || !res.ready) return;
        const next = new Map();
        for (const id of ids) next.set('id:' + id, res.ids[id] || null);
        for (const n of names) next.set('name:' + n, res.names[n] || null);
        for (const b of bundles) next.set('bundle:' + b, (res.bundles || {})[b] || null);
        for (const [k, v] of next) {
          const dir = priceDir(priceNow(k), v);
          if (dir) changed[k] = dir;
          priceCache.set(k, v);
        }
      }
      liveAt = r.at;
      window.dispatchEvent(new CustomEvent('routility-prices-updated', { detail: { changed } }));
    } finally {
      liveBusy = false;
    }
  }

  setInterval(liveTick, 60000);
  setTimeout(liveTick, 8000);

  function flash(node, dir) {
    if (!node || !dir) return;
    node.classList.remove('routility-flash-up', 'routility-flash-down');
    void node.offsetWidth;
    node.classList.add(dir > 0 ? 'routility-flash-up' : 'routility-flash-down');
    clearTimeout(node._rtFlash);
    node._rtFlash = setTimeout(() => node.classList.remove('routility-flash-up', 'routility-flash-down'), 2400);
  }

  function mark(name) {
    const attr = 'data-rt-' + name;
    if (!document.documentElement.hasAttribute(attr)) document.documentElement.setAttribute(attr, String(Math.round(performance.now())));
  }

  function keyNav(container, selector, focusFirst) {
    const items = () => [...container.querySelectorAll(selector)].filter(n => !n.disabled && n.offsetParent !== null);
    container.addEventListener('keydown', (e) => {
      if (!/^(ArrowDown|ArrowUp|ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const list = items();
      if (!list.length) return;
      const i = list.indexOf(document.activeElement);
      let next = i;
      if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = list.length - 1;
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = i < 0 ? 0 : Math.min(list.length - 1, i + 1);
      else next = i < 0 ? 0 : Math.max(0, i - 1);
      e.preventDefault();
      list[next].focus();
    });
    if (focusFirst) requestAnimationFrame(() => { const first = items()[0]; if (first) first.focus({ preventScroll: true }); });
  }

  try {
    const osTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    chrome.storage.local.get('routilityOsTheme', (s) => { if (s.routilityOsTheme !== osTheme) chrome.storage.local.set({ routilityOsTheme: osTheme }); });
  } catch {}

  function pager(list, rows = 6) {
    let page = 0;
    const holder = el('div', 'pager-holder routility-injected routility-pager');
    const ul = el('ul', 'pager');
    const arrow = (cls, btnCls, icon, label) => {
      const li = el('li', cls);
      const b = el('button', btnCls);
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.appendChild(el('span', icon));
      li.appendChild(b);
      return [li, b];
    };
    const [prevLi, prev] = arrow('pager-prev', 'btn-generic-left-sm', 'icon-left', lt('Previous page'));
    const mid = el('li');
    const label = el('span');
    mid.appendChild(label);
    const [nextLi, next] = arrow('pager-next', 'btn-generic-right-sm', 'icon-right', lt('Next page'));
    ul.append(prevLi, mid, nextLi);
    holder.appendChild(ul);
    [...list.children].forEach((x, i) => x.classList.toggle('routility-page-off', i >= rows * 6));
    const perPage = () => {
      const sample = [...list.children].slice(0, 30);
      const firstRow = () => {
        const on = sample.filter(x => !x.classList.contains('routility-page-off'));
        const top = on.length ? on[0].offsetTop : 0;
        const n = on.filter(x => x.offsetTop === top).length;
        return { n, whole: n < on.length || on.length === sample.length };
      };
      const quick = page === 0 ? firstRow() : null;
      if (quick && quick.whole) return Math.max(1, quick.n) * rows;
      sample.forEach(x => x.classList.remove('routility-page-off'));
      return Math.max(1, firstRow().n) * rows;
    };
    const paint = () => {
      if (!holder.isConnected) return;
      const all = [...list.children];
      const size = perPage();
      const pages = Math.max(1, Math.ceil(all.length / size));
      page = Math.max(0, Math.min(page, pages - 1));
      all.forEach((x, i) => x.classList.toggle('routility-page-off', i < page * size || i >= (page + 1) * size));
      label.textContent = lt('Page {page} of {pages}', { page: formatNumber(page + 1), pages: formatNumber(pages) });
      prev.disabled = page === 0;
      next.disabled = page >= pages - 1;
      holder.classList.toggle('routility-page-off', pages <= 1);
    };
    prev.addEventListener('click', () => { page--; paint(); });
    next.addEventListener('click', () => { page++; paint(); });
    let timer = 0;
    const onResize = () => {
      if (!holder.isConnected) {
        window.removeEventListener('resize', onResize);
        return;
      }
      clearTimeout(timer);
      timer = setTimeout(paint, 150);
    };
    window.addEventListener('resize', onResize);
    const first = new ResizeObserver(() => {
      if (!holder.isConnected) return;
      first.disconnect();
      paint();
    });
    first.observe(holder);
    return holder;
  }

  function pageTitle(text) {
    document.documentElement.dataset.rtTitle = text;
    const count = document.title.match(/^\(\d+\)\s*/);
    document.title = (count ? count[0] : '') + text;
  }

  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const traps = new Map();

  function ourDialog(n) {
    if (!n || n.nodeType !== 1 || !/routility/.test(String(n.className || ''))) return null;
    if (n.getAttribute('role') === 'dialog') return n;
    return n.querySelector('[role="dialog"], .routility-modal');
  }

  function trapOpen(root, dialog) {
    const prev = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    requestAnimationFrame(() => {
      if (!root.isConnected || dialog.contains(document.activeElement)) return;
      const field = dialog.querySelector('input:not([type="hidden"]):not([type="checkbox"]):not([disabled]), textarea:not([disabled])');
      if (field) field.focus({ preventScroll: true });
      else {
        if (!dialog.hasAttribute('tabindex')) dialog.tabIndex = -1;
        dialog.focus({ preventScroll: true });
      }
    });
    const onKey = (e) => {
      if (e.key !== 'Tab' || !root.isConnected) return;
      const items = [...dialog.querySelectorAll(FOCUSABLE)].filter(x => x.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (!dialog.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    traps.set(root, { prev, onKey });
  }

  function trapClose(root) {
    const t = traps.get(root);
    if (!t) return;
    traps.delete(root);
    document.removeEventListener('keydown', t.onKey, true);
    if (t.prev && t.prev.isConnected && (!document.activeElement || document.activeElement === document.body || !document.activeElement.isConnected)) t.prev.focus({ preventScroll: true });
  }

  if (document.body) {
    new MutationObserver((records) => {
      for (const r of records) {
        for (const n of r.addedNodes) {
          const d = ourDialog(n);
          if (d && !traps.has(n)) trapOpen(n, d);
        }
        for (const n of r.removedNodes) if (traps.has(n)) trapClose(n);
      }
    }).observe(document.body, { childList: true });
  }

  const pause = ms => new Promise(r => setTimeout(r, ms));

  function chunks(list, size) {
    const out = [];
    for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
    return out;
  }

  async function json(url, init) {
    try {
      const res = await fetch(url, { credentials: 'include', ...init });
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  }

  function stripNavBadges(li, keep) {
    if (!li) return;
    const a = li.querySelector('a') || li;
    const label = a.querySelector(':scope > .text-truncate-end');
    if (label) {
      for (const n of [...a.children]) {
        if (n === label || !(label.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
        if (keep && (n.matches(keep) || n.querySelector(keep))) continue;
        n.remove();
      }
    }
    for (const b of li.querySelectorAll('.foundation-web-badge, .foundation-web-status-indicator')) {
      if (keep && b.closest(keep)) continue;
      let box = b;
      while (box.parentElement && box.parentElement !== a && box.parentElement.children.length === 1) box = box.parentElement;
      box.remove();
    }
  }

  const gameMemo = new Map();

  function gameDetails(universeId, maxAge = 15000) {
    const id = String(universeId || '');
    if (!/^\d+$/.test(id)) return Promise.resolve(null);
    const hit = gameMemo.get(id);
    if (hit && Date.now() - hit.at < maxAge) return hit.job;
    const job = json(`https://games.roblox.com/v1/games?universeIds=${id}`).then(d => (d && Array.isArray(d.data) && d.data[0]) || null);
    gameMemo.set(id, { at: Date.now(), job });
    job.then((g) => { if (!g && gameMemo.get(id)?.job === job) gameMemo.delete(id); });
    return job;
  }

  const PRESENCE_TTL = 15000;
  const presenceSeen = new Map();
  const presenceLive = new Map();
  let presenceQueue = null;

  function presenceFlush() {
    const q = presenceQueue;
    presenceQueue = null;
    const ids = [...q.ids];
    for (const id of ids) presenceLive.set(id, q.wait);
    const parts = [];
    for (let i = 0; i < ids.length; i += 100) parts.push(ids.slice(i, i + 100));
    Promise.all(parts.map(part => json('https://presence.roblox.com/v1/presence/users', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userIds: part.map(Number) }) }))).then((all) => {
      const at = Date.now();
      for (const res of all) for (const p of (res && res.userPresences) || []) presenceSeen.set(String(p.userId), { at, p });
      if (presenceSeen.size > 3000) for (const [id, v] of presenceSeen) if (at - v.at > PRESENCE_TTL) presenceSeen.delete(id);
      for (const id of ids) if (presenceLive.get(id) === q.wait) presenceLive.delete(id);
      q.done();
    });
  }

  function presence(ids, fresh) {
    const want = [...new Set(ids.map(String))].filter(id => /^\d+$/.test(id));
    const now = Date.now();
    const since = fresh ? now : now - PRESENCE_TTL;
    const pick = () => new Map(want.filter(id => (presenceSeen.get(id)?.at || 0) >= since).map(id => [id, presenceSeen.get(id).p]));
    const waits = new Set();
    const missing = [];
    for (const id of want) {
      if (!fresh && now - (presenceSeen.get(id)?.at || 0) < PRESENCE_TTL) continue;
      if (!fresh && presenceLive.has(id)) waits.add(presenceLive.get(id));
      else missing.push(id);
    }
    if (missing.length) {
      if (!presenceQueue) {
        let done;
        presenceQueue = { ids: new Set(), wait: new Promise(r => { done = r; }), done };
        setTimeout(presenceFlush, 0);
      }
      for (const id of missing) presenceQueue.ids.add(id);
      waits.add(presenceQueue.wait);
    }
    return waits.size ? Promise.all(waits).then(pick) : Promise.resolve(pick());
  }

  function parseAmount(text, whole) {
    let s = String(text || '').replace(/[^\d.,]/g, '');
    if (whole) return Math.floor(Number(s.replace(/[.,]/g, '')) || 0);
    const dot = s.lastIndexOf('.');
    const comma = s.lastIndexOf(',');
    if (dot >= 0 && comma >= 0) s = dot > comma ? s.replace(/,/g, '') : s.replace(/\./g, '').replace(',', '.');
    else if (comma >= 0) s = /^\d*,\d{1,2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s) && (s.match(/\./g) || []).length > 1) s = s.replace(/\./g, '');
    else s = s.replace(/(\..*)\./g, '$1');
    return Number(s) || 0;
  }

  const DIALOG_LAYER = 'absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)] group-disabled/interactable:bg-none';

  function dialogButton(label, cls) {
    const b = el('button', 'foundation-web-button relative clip group/interactable focus-visible:outline-focus disabled:outline-none cursor-pointer relative flex items-center justify-center stroke-none padding-y-none select-none radius-medium text-label-medium height-1000 padding-x-medium grow basis-0 ' + cls);
    b.type = 'button';
    const layer = el('div', DIALOG_LAYER);
    layer.setAttribute('aria-hidden', 'true');
    b.append(layer, el('span', 'padding-y-xsmall text-truncate-end text-no-wrap', label));
    return b;
  }

  let cancelConfirm = null;

  function confirmDialog(opts) {
    const steps = Array.isArray(opts.steps) && opts.steps.length ? opts.steps : [opts];
    const danger = opts.danger !== false;
    return new Promise((resolve) => {
      if (cancelConfirm) cancelConfirm();
      const back = document.activeElement;
      const overlay = el('div', 'foundation-web-dialog-overlay padding-medium foundation-web-portal-zindex bg-common-backdrop routility-injected routility-block-modal routility-confirm-modal');
      overlay.dataset.state = 'open';
      const dialog = el('div', 'relative radius-large bg-surface-100 stroke-muted stroke-standard foundation-web-dialog-content shadow-transient-high routility-block-dialog');
      dialog.setAttribute('role', 'alertdialog');
      dialog.setAttribute('aria-modal', 'true');
      dialog.setAttribute('aria-labelledby', 'routility-confirm-title');
      dialog.dataset.size = 'Small';
      const body = el('div', 'padding-x-xlarge padding-top-xlarge flex flex-col gap-medium');
      const count = el('p', 'text-label-small content-muted margin-none routility-confirm-step');
      const head = el('h2', 'text-heading-small', '');
      head.id = 'routility-confirm-title';
      const text = el('p', 'text-body-medium content-default', '');
      body.append(count, head, text);
      const actions = el('div', 'padding-x-xlarge padding-y-xlarge flex gap-small');
      const no = dialogButton(opts.cancel || lt('Cancel'), 'bg-action-standard content-action-standard');
      const yes = dialogButton('', danger ? 'bg-system-alert content-inverse-emphasis' : 'bg-action-emphasis content-action-emphasis');
      actions.append(no, yes);
      dialog.append(body, actions);
      overlay.appendChild(dialog);
      let at = 0;
      const show = () => {
        const st = steps[at];
        count.hidden = steps.length < 2;
        count.textContent = lt('Step {n} of {total}', { n: at + 1, total: steps.length });
        head.textContent = st.title;
        text.textContent = st.text || '';
        text.hidden = !st.text;
        yes.lastChild.textContent = st.confirm;
        overlay.dataset.step = String(at + 1);
      };
      const cancel = () => done(false);
      const done = (ok) => {
        overlay.remove();
        window.removeEventListener('keydown', key, true);
        if (cancelConfirm === cancel) cancelConfirm = null;
        const now = document.activeElement;
        if (back && back !== document.body && back.isConnected && (!now || now === document.body)) back.focus({ preventScroll: true });
        resolve(ok);
      };
      const key = (e) => {
        if (!overlay.isConnected) return done(false);
        if (document.querySelector('.routility-palette')) return;
        e.stopPropagation();
        if (e.key === 'Escape') {
          e.preventDefault();
          done(false);
        } else if (e.key === 'Tab') {
          e.preventDefault();
          (document.activeElement === no ? yes : no).focus();
        } else if ((e.key === 'Enter' || e.key === ' ') && !dialog.contains(document.activeElement)) {
          e.preventDefault();
          no.focus();
        }
      };
      no.addEventListener('click', () => done(false));
      yes.addEventListener('click', () => {
        if (at < steps.length - 1) {
          at++;
          show();
          no.focus();
          return;
        }
        done(true);
      });
      overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) done(false); });
      window.addEventListener('keydown', key, true);
      cancelConfirm = cancel;
      show();
      document.body.appendChild(overlay);
      no.focus();
    });
  }

  const robuxPath = new Path2D('M19.78 4.897A4.369 4.369 0 0122 8.69v6.62a4.37 4.37 0 01-2.22 3.792l-5.812 3.311a4.487 4.487 0 01-4.437 0l-5.813-3.31A4.37 4.37 0 011.5 15.31V8.69c0-1.565.846-3.011 2.218-3.793l5.813-3.31a4.487 4.487 0 014.437 0l5.813 3.31zM10.31 3.09L4.648 6.313a2.836 2.836 0 00-1.44 2.463v6.448c0 1.015.548 1.954 1.44 2.463l5.66 3.223c.892.508 1.99.508 2.882 0l5.66-3.223a2.838 2.838 0 001.442-2.463V8.776c0-1.017-.55-1.955-1.441-2.463L13.19 3.09a2.914 2.914 0 00-2.882 0zm2.624 1.801l4.466 2.543a2.33 2.33 0 011.184 2.024v5.087a2.33 2.33 0 01-1.184 2.023l-4.466 2.544a2.394 2.394 0 01-2.367 0L6.1 16.568a2.33 2.33 0 01-1.183-2.023V9.458c0-.835.451-1.606 1.183-2.024l4.466-2.543a2.394 2.394 0 012.367 0zM9.188 14.53h5.124V9.473H9.189v5.057z');

  const BLANK_IMG = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  const imgTries = new WeakMap();

  async function freshFace(id) {
    try {
      const res = await fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${id}&size=48x48&format=Webp&isCircular=false`, { credentials: 'include' });
      const d = res.ok ? (await res.json()).data[0] : null;
      return (d && d.imageUrl) || '';
    } catch {
      return '';
    }
  }

  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.isConnected || !img.closest('[class*="routility-"]:not(html, body)')) return;
    const src = img.getAttribute('src');
    if (!src || !/^https:/.test(src)) return;
    const tries = (imgTries.get(img) || 0) + 1;
    imgTries.set(img, tries);
    setTimeout(async () => {
      if (!img.isConnected || img.getAttribute('src') !== src || !img.complete || img.naturalWidth) return;
      if (tries > 2) {
        img.src = BLANK_IMG;
        return;
      }
      const face = tries === 2 && img.dataset.rtFace ? await freshFace(img.dataset.rtFace) : '';
      if (img.getAttribute('src') !== src) return;
      img.removeAttribute('src');
      img.src = face || src;
    }, 1200 * tries);
  }, true);

  window.RoUtilityUI = { showTip, serialKind, serialText, serialTag, serialFrame, serialInk, afterTax, taxNote, statRow, placeShared, robuxPath, robloxPost, robloxSend, profileBio, checkMissing: () => checkMissing, itemTip, stripNavBadges, gameDetails, holdIcon, tagIcons, tradeTag, tradeTagText, hasTags, json, parseAmount, pause, chunks, presence, rowGate, foreign, pageTitle, pager, keyNav, adminBadge, dropTop, trackPopover, el, cardTags, dropdown, hiddenNote, verifiedBadge, usdIcon, blockedThumb, onFrame, dragRange, robuxRate, formatUSD, formatCash, shortUSD, cash, toCash, fromCash, fxOf, currencies: FIAT, formatNumber, exactTime, itemValue, shortValue, valueTag, valueTip, shows, collectibles, itemModel, catalogFor, friendIds, cashTile, cardKey, loadPrices, prices, priceNow, flagNow: (key) => flagCache.get(key), priceTitle, mark, request, confirmDialog, flash };
})();

(function () {
  'use strict';

  const { lt } = window.RoUtilityI18n;

  let toastTimer = 0;

  function copyToast(label, text) {
    document.querySelector('.routility-copy-toast')?.remove();
    const box = document.createElement('div');
    box.className = 'routility-injected routility-copy-toast';
    box.setAttribute('role', 'status');
    Object.assign(box.style, { position: 'fixed', left: '50%', bottom: '28px', transform: 'translate(-50%, 8px)', zIndex: '2147483600', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px 10px 12px', borderRadius: '12px', background: '#191b1d', color: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,0.35)', font: '600 14px/1.2 "Builder Sans", system-ui, sans-serif', opacity: '0', transition: 'opacity 0.15s ease, transform 0.15s ease', pointerEvents: 'none' });
    const logo = document.createElement('img');
    logo.src = chrome.runtime.getURL('assets/icons/logo.png');
    logo.alt = '';
    Object.assign(logo.style, { width: '20px', height: '20px', borderRadius: '5px' });
    const msg = document.createElement('span');
    msg.textContent = lt('Copied {label}', { label });
    const val = document.createElement('span');
    val.textContent = text;
    Object.assign(val.style, { color: '#a3a6ab', fontWeight: '500' });
    box.append(logo, msg, val);
    document.body.appendChild(box);
    requestAnimationFrame(() => { box.style.opacity = '1'; box.style.transform = 'translate(-50%, 0)'; });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.style.opacity = '0'; setTimeout(() => box.remove(), 200); }, 1800);
  }

  async function writeClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    }
  }

  chrome.runtime.onMessage.addListener((msg, sender, reply) => {
    if (!msg || msg.type !== 'routilityCopy') return;
    writeClipboard(String(msg.text)).then((ok) => {
      if (ok) copyToast(msg.label, msg.text);
      reply({ ok });
    });
    return true;
  });
})();

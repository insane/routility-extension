(function () {
  'use strict';

  const { el, formatUSD, formatCash, formatNumber, cardKey, prices, itemValue, valueTag, shows } = window.RoUtilityUI;
  const showing = shows('Trades');
  const show = { get value() { return showing.value; }, get price() { return showing.usd; }, get worth() { return showing.value; }, get rap() { return showing.rap; } };
  const { lt, ltn, LT } = window.RoUtilityI18n;
  const LOGO_URL = chrome.runtime.getURL('assets/icons/logo.png');
  const PRICE_SELECTOR = '.item-card-price:not(.routility-card-usd), .item-value:not(.routility-card-usd)';
  const TAB_TYPES = { Inbound: 'Inbound', Outbound: 'Outbound', Completed: 'Completed', Inactive: 'Inactive' };
  const DETAILS_KEY = 'routilityTradeDetails5';
  const afterFee = window.RoUtilityUI.afterTax;

  let observer = null;

  function logo() {
    const img = el('img', 'routility-logo');
    img.src = LOGO_URL;
    img.alt = '';
    return img;
  }

  function usdMark() {
    const icon = el('span', 'routility-usd-ic');
    icon.setAttribute('aria-hidden', 'true');
    return icon;
  }

  function shortTwo(n) {
    if (!(n >= 1000)) return formatNumber(Math.round(n || 0));
    const [d, u] = n >= 1e9 ? [1e9, 'B'] : n >= 1e6 ? [1e6, 'M'] : [1e3, 'K'];
    return String(Math.round(n / d * 100) / 100) + u;
  }

  function valueMark(v, textClass, short) {
    const tag = el('span', 'routility-val routility-val-r');
    tag.append(logo(), el('span', textClass || null, short ? shortTwo(v) : formatNumber(v)));
    return tag;
  }

  function nativeLines(offer) {
    return [...offer.querySelectorAll('.robux-line:not(.routility-injected)')].filter(n => n.querySelector('.robux-line-value') && n.querySelector('.robux-line-amount > .icon-robux-16x16'));
  }

  function totalLine(offer) {
    const lines = nativeLines(offer);
    return lines[lines.length - 1] || null;
  }

  function domNumber(node) {
    const n = Number((node ? node.textContent : '').replace(/[^\d]/g, ''));
    return Number.isFinite(n) ? n : 0;
  }

  function domRobux(offer) {
    const total = totalLine(offer);
    const line = nativeLines(offer).find(n => n !== total);
    return line ? domNumber(line.querySelector('.robux-line-value')) : 0;
  }

  function cardRap(card) {
    const anchor = card && card.querySelector(PRICE_SELECTOR);
    return anchor ? domNumber(anchor.querySelector('[class*="text-robux"]') || anchor) : 0;
  }

  function nativeTotal(offer) {
    const v = totalLine(offer)?.querySelector('.robux-line-value')?.textContent || '';
    const n = Number(v.replace(/[^\d]/g, ''));
    return v && Number.isFinite(n) ? n : null;
  }

  function rapOnly(offer, robux) {
    const total = nativeTotal(offer);
    return total === null ? null : Math.max(0, total - robux);
  }

  function setTone(node, tone) {
    node.classList.toggle('routility-tone-win', tone === 'win');
    node.classList.toggle('routility-tone-overpay', tone === 'overpay');
  }

  function offerCards(offer) {
    if (offer.matches('.trade-request-window-offer')) {
      return [...offer.querySelectorAll('.trade-request-item')].filter(c => c.querySelector(PRICE_SELECTOR));
    }
    return [...offer.querySelectorAll('.trade-item-card')];
  }

  function worthOf(price) {
    return itemValue(price) || (price ? Number(price.rap) || 0 : 0);
  }

  function valueLine(card, anchor, price, textClass) {
    let line = card.querySelector('.routility-card-worth');
    const v = show.value && card.closest('.trade-list-detail-offer, .trade-request-window-offer') ? worthOf(price) || cardRap(card) : 0;
    if (!v) {
      line?.remove();
      return;
    }
    const key = v + '|' + itemValue(price);
    if (line && line.dataset.key === key) return;
    if (!line) {
      line = el('div', anchor.className + ' routility-injected routility-card-worth');
      anchor.after(line);
    }
    line.dataset.key = key;
    line.textContent = '';
    line.appendChild(valueMark(v, textClass, card.matches('.trade-request-item')));
    line.dataset.rtTip = itemValue(price) ? lt('Value: {value}', { value: formatNumber(v) }) : lt('Not valued yet, so this is its RAP');
  }

  function cardLine(card, key, price) {
    const text = price && show.price ? (card.matches('.trade-request-item') ? window.RoUtilityUI.cash().symbol + shortTwo(window.RoUtilityUI.toCash(price.usd)) : formatUSD(price.usd)) : ' ';
    const v = 0;
    const anchor = card.querySelector(PRICE_SELECTOR);
    if (!anchor) return;
    valueLine(card, anchor, price, anchor.querySelector('[class*="text-robux"]')?.className || 'text-robux-tile');
    let line = card.querySelector('.routility-card-usd');
    if (line && line.dataset.key === (key || '') && line.dataset.text === text + '|' + v) return;
    if (!line) {
      line = el('div', anchor.className + ' routility-injected routility-card-usd');
      (card.querySelector('.routility-card-worth') || anchor).after(line);
    }
    const textClass = anchor.querySelector('[class*="text-robux"]')?.className || 'text-robux-tile';
    line.dataset.key = key || '';
    line.dataset.text = text + '|' + v;
    if (price && show.price) line.dataset.rtTip = lt('Price: {value}', { value: formatUSD(price.usd) });
    else delete line.dataset.rtTip;
    line.textContent = '';
    if (price && show.price) line.appendChild(usdMark());
    if (show.price || !v) line.appendChild(el('span', textClass, text));
    if (v && show.value) line.appendChild(valueTag(v, { short: true, className: 'routility-card-val ' + textClass }));
  }

  const OPEN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

  function openButton(card, price) {
    const thumb = card.querySelector('.item-card-thumb-container');
    const link = card.querySelector('a[href*="/catalog/"], a[href*="/bundles/"]');
    if (!thumb || !link) return;
    const id = link.getAttribute('href').match(/\/catalog\/(\d+)/)?.[1] || (price && price.id);
    const href = id ? `https://routility.io/catalog/${id}` : link.href;
    let b = thumb.querySelector(':scope > .routility-open-item');
    if (b && b.dataset.href === href) return;
    b?.remove();
    b = el('span', 'routility-injected routility-open-item');
    b.setAttribute('role', 'link');
    b.tabIndex = 0;
    b.dataset.href = href;
    b.setAttribute('aria-label', lt('Open on RoUtility'));
    b.dataset.rtTip = lt('Open on RoUtility');
    b.innerHTML = OPEN_SVG;
    const stop = (e) => { e.preventDefault(); e.stopPropagation(); };
    for (const type of ['pointerdown', 'mousedown', 'mouseup']) b.addEventListener(type, (e) => e.stopPropagation(), true);
    b.addEventListener('click', (e) => { stop(e); window.open(href, '_blank', 'noopener'); });
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { stop(e); window.open(href, '_blank', 'noopener'); } });
    thumb.appendChild(b);
  }

  function summaryRow(offer, cls, label, valueText, { withLogo = false, title = '', tone = null, node = null } = {}) {
    const anchor = totalLine(offer);
    if (!anchor) return;
    const key = label + '|' + valueText + '|' + tone;
    let row = offer.querySelector('.' + cls);
    if (row && row.dataset.key === key) return;
    if (!row) {
      row = el('div', 'routility-total-line routility-injected ' + cls);
      const order = ['routility-trade-val', 'routility-trade-usd', 'routility-trade-tax'];
      const before = order.slice(0, order.indexOf(cls)).reverse().map(c => offer.querySelector('.' + c)).find(Boolean);
      (before || anchor).after(row);
    }
    row.dataset.key = key;
    row.textContent = '';
    if (title) row.dataset.rtTip = title;
    else delete row.dataset.rtTip;
    row.appendChild(el('span', 'text-lead', label));
    const amount = el('span', 'robux-line-amount');
    if (withLogo) amount.appendChild(logo());
    if (node) {
      amount.appendChild(node);
      row.appendChild(amount);
      return;
    }
    const value = el('span', 'text-robux-lg robux-line-value', valueText);
    setTone(value, tone);
    amount.appendChild(value);
    row.appendChild(amount);
  }

  let offersToken = 0;
  let exactRobux = null;

  async function scanOffers() {
    const token = ++offersToken;
    const offers = [...document.querySelectorAll('.trade-list-detail-offer, .trade-request-window-offer')];
    lastRequest = null;
    if (!offers.length) return;
    const cardsPerOffer = offers.map(offerCards);
    offers.forEach((o, i) => {
      const sig = cardsPerOffer[i].map(c => c.querySelector('.item-card-name')?.textContent.trim() || '').join('|');
      if (o.dataset.rtSig === sig) return;
      o.dataset.rtSig = sig;
      delete o.dataset.rtDone;
      if (o.matches('.trade-list-detail-offer')) renderOwnership(o, '', []);
      setTimeout(() => { if (o.dataset.rtSig === sig) o.dataset.rtDone = '1'; }, 400);
    });
    cardsPerOffer.forEach(cards => cards.forEach(card => openButton(card)));
    const keysPerOffer = cardsPerOffer.map(cards => cards.map(cardKey));
    const pricesPerOffer = await Promise.all(keysPerOffer.map(keys => prices(keys)));
    if (pricesPerOffer.some(list => list.some(p => p === undefined))) { setTimeout(schedule, 2500); return; }
    if (token !== offersToken) return;
    cardsPerOffer.forEach((cards, i) => cards.forEach((card, j) => { if (cardKey(card) === keysPerOffer[i][j]) openButton(card, pricesPerOffer[i][j]); }));
    const robuxUsd = [0, 0];
    const robuxRaw = [0, 0];
    const nativeRobux = [0, 0];
    const detail = offers.length === 2 && !offers[0].matches('.trade-request-window-offer');
    let exactKey = '';
    if (detail) {
      offers.forEach((o, i) => {
        const seen = domRobux(o);
        robuxRaw[i] = seen;
        nativeRobux[i] = seen;
        robuxUsd[i] = seen * robuxRate;
      });
      const row = document.querySelector('.trade-row.selected');
      const own = rowTrade(row);
      exactKey = [own ? own.id : row?.querySelector('.text-lead')?.textContent.trim(), ...offers.map(o => o.dataset.rtSig), ...robuxRaw].join('#');
      if (exactRobux && exactRobux.key === exactKey) {
        exactRobux.raw.forEach((v, i) => {
          robuxRaw[i] = v;
          robuxUsd[i] = v * robuxRate;
        });
      }
    } else if (offers.length === 2) {
      const boxes = [...document.querySelectorAll('.trade-request-window .robux-input-group input')];
      offers.forEach((o, i) => {
        const box = o.querySelector('.robux-input-group input') || boxes[i];
        const typed = window.RoUtilityUI.parseAmount(box ? box.value : '', true);
        nativeRobux[i] = typed;
        robuxRaw[i] = typed;
        robuxUsd[i] = robuxRaw[i] * robuxRate;
      });
    }

    const paint = () => {
      const totals = pricesPerOffer.map((list, i) => ({
        usd: list.reduce((s, p) => s + (p ? p.usd : 0), 0),
        value: list.reduce((s, p, j) => s + (worthOf(p) || cardRap(cardsPerOffer[i][j])), 0) + afterFee(robuxRaw[i]),
        valued: list.filter(p => itemValue(p) > 0).length,
        priced: list.filter(Boolean).length,
        missing: list.filter(p => !p).length,
      }));

      if (offers.length === 2 && offers[0].matches('.trade-request-window-offer')) {
        lastRequest = { totals: totals.map((t, i) => ({ ...t, usd: t.usd + robuxUsd[i] })), rap: offers.map((o, i) => rapOnly(o, nativeRobux[i])), items: cardsPerOffer.map(list => list.length), special: getsSpecialSerial(offers[1]) };
        sendSummary();
      }

      if (!totals.some(t => t.priced > 0)) {
        offers.forEach(o => o.querySelectorAll('.routility-injected:not(.routility-open-item)').forEach(n => n.remove()));
        return;
      }

      offers.forEach((offer, i) => {
        cardsPerOffer[i].forEach((card, j) => {
          if (valuesOn && card.isConnected && cardKey(card) === keysPerOffer[i][j]) {
            cardLine(card, keysPerOffer[i][j], pricesPerOffer[i][j]);
            window.RoUtilityUI.cardTags(card, pricesPerOffer[i][j], keysPerOffer[i][j]);
          }
        });
        if (!valuesOn) {
          offer.querySelectorAll('.routility-trade-usd, .routility-trade-val, .routility-card-usd, .routility-card-worth, .routility-card-tags, .routility-trade-diffs, .routility-trade-tax').forEach(n => n.remove());
          return;
        }
        const t = totals[i];
        const sideUsd = t.usd + robuxUsd[i];
        const text = t.priced || robuxUsd[i] ? formatUSD(sideUsd) + (t.missing ? '+' : '') : (t.missing ? lt('N/A') : formatCash(0));
        const usdNode = el('span', 'routility-usd-total');
        if (usdNode) usdNode.append(usdMark(), el('span', 'text-robux-lg robux-line-value', text));
        if (show.price) summaryRow(offer, 'routility-trade-usd', usdNode ? '' : lt('Price:'), text, { withLogo: !usdNode, node: usdNode, title: t.missing ? ltn(t.missing, '{n} unpriced', '{n} unpriced') : '' });
        else offer.querySelector('.routility-trade-usd')?.remove();
        if (show.value && totals.some(x => x.valued > 0)) summaryRow(offer, 'routility-trade-val', '', String(t.value), { node: valueMark(t.value, 'text-robux-lg robux-line-value') });
        else offer.querySelector('.routility-trade-val')?.remove();
        if (robuxRaw[i] > 0) summaryRow(offer, 'routility-trade-tax', '', String(robuxRaw[i]), { node: window.RoUtilityUI.taxNote(robuxRaw[i]) });
        else offer.querySelector('.routility-trade-tax')?.remove();
      });

      if (lastRequest) tradeWarning(offers, lastRequest.totals);
      if (offers.length === 2 && valuesOn) diffPills(offers, totals, robuxUsd, nativeRobux);
    };
    paint();
    offers.forEach(o => { o.dataset.rtDone = '1'; });
    if (!detail) return;
    const id = await selectedTradeId();
    const d = id ? await rawDetail(id) : null;
    if (token !== offersToken || !d || !d.participantAOffer || !d.participantBOffer) return;
    const me = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    const [mine, theirs] = String(d.participantBOffer.user?.id) === me ? [d.participantBOffer, d.participantAOffer] : [d.participantAOffer, d.participantBOffer];
    const exact = [Number(mine.robux) || 0, Number(theirs.robux) || 0];
    if (exact.every((v, i) => !v || v === robuxRaw[i])) return;
    exact.forEach((v, i) => {
      if (!v) return;
      robuxRaw[i] = v;
      robuxUsd[i] = v * robuxRate;
    });
    exactRobux = { key: exactKey, raw: [...robuxRaw] };
    paint();
  }

  function diffPills(offers, totals, robuxUsd = [0, 0], nativeRobux = [0, 0]) {
    const host = offers[0];
    const rap = window.RoUtilityUI.formatNumber;
    const rapGive = rapOnly(offers[0], nativeRobux[0]);
    const rapGet = rapOnly(offers[1], nativeRobux[1]);
    const unsure = totals[0].missing + totals[1].missing;
    const usdGive = totals[0].usd + robuxUsd[0];
    const usdGet = totals[1].usd + robuxUsd[1];
    const key = [rapGive, rapGet, usdGive, usdGet, unsure, totals[0].value, totals[1].value].join('|');
    let box = host.querySelector(':scope > .routility-trade-diffs');
    if (box && box.dataset.key === key) return;
    box?.remove();
    box = el('div', 'routility-injected routility-trade-diffs');
    box.dataset.key = key;
    if (show.rap && rapGive !== null && rapGet !== null && (rapGive || rapGet)) {
      box.appendChild(rapPill(rapGive, rapGet, lt('RAP: {give} vs {get}', { give: rap(rapGive), get: rap(rapGet) })));
    }
    if (show.worth && (totals[0].valued || totals[1].valued)) {
      box.appendChild(worthPill(totals[0].value, totals[1].value, lt('Value: {give} vs {get}', { give: rap(totals[0].value), get: rap(totals[1].value) })));
    }
    if (show.price && (totals[0].priced || totals[1].priced)) {
      const icon = pillIcon('usd');
      const tip = lt('Price: {give} vs {get}', { give: usdAmount(usdGive), get: usdAmount(usdGet) });
      box.appendChild(markUnsure(pill(icon, usdGive, usdGet, usdAmount, tip), unsure));
    }
    if (box.children.length) host.appendChild(box);
  }

  const tradeLists = new Map();
  const tradeDetails = new Map();
  const pendingDetails = new Map();
  const queue = [];
  let active = 0;
  let robloxCooldown = 0;
  let storedDetails = null;
  let saveTimer = 0;

  async function robloxJson(url) {
    if (Date.now() < robloxCooldown) return null;
    try {
      const res = await Promise.race([fetch(url, { credentials: 'include' }), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 30000))]);
      if (res.status === 429) {
        const wait = Number(res.headers.get('Retry-After'));
        const ms = Number.isFinite(wait) && wait > 0 ? wait * 1000 : 30000;
        robloxCooldown = Date.now() + ms;
        setTimeout(schedule, ms + 500);
        return null;
      }
      if (!res.ok) return null;
      const text = await res.text();
      return JSON.parse(text.replace(/"id":\s*(\d{15,})/g, '"id":"$1"'));
    } catch {
      return null;
    }
  }

  function rowTrades(rows) {
    for (const row of rows) delete row.dataset.rtTrade;
    const one = rows.length === 1 ? rows[0] : null;
    (one || document).dispatchEvent(new CustomEvent('routility-trade-rows', { bubbles: true }));
    return rows.map((row) => {
      try {
        const t = JSON.parse(row.dataset.rtTrade || 'null');
        return t && /^\d+$/.test(t.id) ? { ...t, own: true } : null;
      } catch {
        return null;
      }
    });
  }

  function rowTrade(row) {
    return row && row.isConnected ? rowTrades([row])[0] : null;
  }

  async function rowEntries(rows, type) {
    const got = rowTrades(rows);
    if (got.every(Boolean)) return got;
    const list = await ensureList(type, rows.length);
    return rowTrades(rows).map((own, i) => {
      if (own) return own;
      const name = rows[i].querySelector('.text-lead')?.textContent.trim();
      const e = list[i];
      return e && e.names.includes(name) && list.filter(x => x.names.includes(name)).length === 1 ? e : null;
    });
  }

  function currentTradeType() {
    return TAB_TYPES[new URLSearchParams(location.search).get('tab')] || 'Inbound';
  }

  async function ensureList(type, needed) {
    let list = tradeLists.get(type);
    if (!list || Date.now() - list.at > 5 * 60 * 1000) {
      list = { entries: [], cursor: '', done: false, at: Date.now(), loading: null, failedAt: 0 };
      tradeLists.set(type, list);
    }
    while (list.entries.length < needed && !list.done) {
      if (Date.now() - list.failedAt < 5000 || Date.now() < robloxCooldown) break;
      if (!list.loading) {
        list.loading = robloxJson(`https://trades.roblox.com/v1/trades/${type}?sortOrder=Desc&limit=100&cursor=${encodeURIComponent(list.cursor)}`).then(page => {
          list.loading = null;
          if (!page || !Array.isArray(page.data)) {
            list.failedAt = Date.now();
            setTimeout(schedule, 5500);
            return;
          }
          for (const t of page.data) list.entries.push({ id: String(t.id), names: [t.user?.displayName, t.user?.name].filter(Boolean), created: t.created, expiration: t.expiration, active: !!t.isActive });
          list.cursor = page.nextPageCursor || '';
          if (!list.cursor) list.done = true;
        });
      }
      await list.loading;
    }
    return list.entries;
  }

  function loadStoredDetails() {
    if (!storedDetails) {
      storedDetails = new Promise(resolve => chrome.storage.local.get(DETAILS_KEY, (s) => {
        for (const [id, v] of Object.entries(s[DETAILS_KEY] || {})) if (!tradeDetails.has(id) && !(v.robuxGet > 0)) tradeDetails.set(id, slimDetail(v));
        resolve();
      }));
    }
    return storedDetails;
  }

  function slimDetail(v) {
    return { give: v.give || [], get: v.get || [], robuxGive: Number(v.robuxGive) || 0, robuxIn: Number(v.robuxIn) || 0 };
  }

  const detailFails = new Map();

  function saveDetails() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const keep = [...tradeDetails].filter(([, v]) => v).slice(-3000).map(([id, v]) => [id, slimDetail(v)]);
      chrome.storage.local.set({ [DETAILS_KEY]: Object.fromEntries(keep) });
    }, 1000);
  }

  function pump() {
    while (active < 4 && queue.length) {
      const { id, done } = queue.shift();
      active++;
      rawDetail(id).then(detail => {
        const a = detail && detail.participantAOffer;
        const b = detail && detail.participantBOffer;
        if (a && b) {
          const me = document.querySelector('meta[name="user-data"]')?.dataset.userid;
          const [mine, theirs] = String(b.user?.id) === me ? [b, a] : [a, b];
          const keys = o => (o.items || []).map(offerPriceKey).filter(Boolean);
          tradeDetails.set(id, { give: keys(mine), get: keys(theirs), robuxGive: Number(mine.robux) || 0, robuxIn: Number(theirs.robux) || 0 });
          saveDetails();
        } else if (Date.now() >= robloxCooldown) {
          const n = (detailFails.get(id) || 0) + 1;
          detailFails.set(id, n);
          if (n >= 3) tradeDetails.set(id, null);
          else tradeDetails.delete(id);
        }
      }).finally(() => {
        active--;
        done();
        pump();
      });
    }
  }

  async function loadDetail(id) {
    await loadStoredDetails();
    if (tradeDetails.has(id)) return tradeDetails.get(id);
    if (pendingDetails.has(id)) return pendingDetails.get(id);
    let done;
    const promise = new Promise(r => { done = r; }).then(() => {
      pendingDetails.delete(id);
      return tradeDetails.get(id);
    });
    pendingDetails.set(id, promise);
    queue.push({ id, done });
    pump();
    return promise;
  }

  function usdAmount(v) {
    return formatCash(v);
  }

  function pill(iconNode, give, get, format, title) {
    const diff = get - give;
    const tone = Math.abs(diff) < 0.005 ? null : diff < 0 ? 'overpay' : 'win';
    const sign = diff < 0 ? '-' : diff > 0 ? '+' : '';
    const ratio = give > 0 ? Math.round(Math.abs(diff / give * 100)) : null;
    const pct = ratio === null ? '' : ratio > 999 ? ' (>999%)' : ` (${ratio}%)`;
    const node = el('span', 'routility-row-pill' + (tone ? ' routility-pill-' + tone : ''));
    node.dataset.rtTip = title;
    if (iconNode && sign && !iconNode.classList.contains('routility-usd-ic')) node.append(el('span', 'routility-pill-sign', sign), iconNode, el('span', null, format(Math.abs(diff)) + pct));
    else {
      if (iconNode) node.appendChild(iconNode);
      node.appendChild(el('span', null, sign + format(Math.abs(diff)) + pct));
    }
    return node;
  }

  function pillIcon(kind) {
    const icon = el('span', 'routility-pill-ic ' + (kind === 'logo' ? 'routility-pill-ic-logo' : kind === 'usd' ? 'routility-usd-ic' : 'routility-val-icon'));
    icon.setAttribute('aria-hidden', 'true');
    return icon;
  }

  function rapPill(give, get, title) {
    const node = pill(pillIcon('robux'), give, get, formatNumber, title);
    node.classList.add('routility-row-pill-rap');
    return node;
  }

  function worthPill(give, get, title) {
    const node = pill(pillIcon('logo'), give, get, formatNumber, title);
    node.classList.add('routility-row-pill-worth');
    return node;
  }

  function markUnsure(node, missing) {
    if (!missing) return node;
    node.classList.remove('routility-pill-win', 'routility-pill-overpay');
    node.prepend(el('span', null, '≈'));
    node.dataset.rtTip += ', ' + ltn(missing, '{n} unpriced', '{n} unpriced');
    return node;
  }

  async function rapsFor(id, keys, found) {
    const raps = found.map(p => (p && Number(p.rap)) || 0);
    if (raps.every(Boolean)) return raps;
    const map = await catalogMap();
    keys.forEach((k, i) => {
      if (raps[i]) return;
      const bundle = /^bundle:(\d+)/.exec(k);
      const c = k.startsWith('id:') ? map.get(k.slice(3)) : bundle && map.lookup ? map.lookup({ bundle: true, targetId: bundle[1] }) : null;
      raps[i] = (c && Number(c.rap)) || 0;
    });
    if (raps.every(Boolean)) return raps;
    const d = await rawDetail(id);
    if (!d || !d.participantAOffer || !d.participantBOffer) return raps;
    const seen = new Map([...(d.participantAOffer.items || []), ...(d.participantBOffer.items || [])].map(it => [offerPriceKey(it), Number(it.recentAveragePrice) || 0]));
    return raps.map((r, i) => r || seen.get(keys[i]) || 0);
  }

  async function annotateRow(row, entry) {
    const round = pillRound;
    const detail = await loadDetail(entry.id);
    if (!detail || !row.isConnected) return;
    const [give, get] = await Promise.all([prices(detail.give), prices(detail.get)]);
    if ([...give, ...get].some(p => p === undefined)) { setTimeout(schedule, 2500); return; }
    const raps = await rapsFor(entry.id, [...detail.give, ...detail.get], [...give, ...get]);
    if (!row.isConnected || (entry.own && rowTrade(row)?.id !== entry.id)) return;
    if (round !== pillRound) return schedule();
    const giveRaps = raps.slice(0, give.length);
    const getRaps = raps.slice(give.length);
    const add = list => list.reduce((s, n) => s + n, 0);
    row.querySelectorAll('.routility-row-pills').forEach(n => n.remove());

    const box = el('div', 'routility-injected routility-row-pills');
    box.dataset.tradeId = entry.id;
    box.dataset.round = String(round);
    const rap = window.RoUtilityUI.formatNumber;
    const vis = { value: showing.value, rap: showing.rap, usd: showing.usd };
    const pair = listPair.split('-').filter(k => vis[k]);
    for (const k of ['value', 'rap', 'usd']) if (pair.length < 2 && vis[k] && !pair.includes(k)) pair.push(k);
    const valued = [...give, ...get].some(p => itemValue(p) > 0);
    const rbGive = Number(detail.robuxGive) || 0;
    const rbGet = Number(detail.robuxIn) || 0;
    const rapGive = add(giveRaps);
    const rapGet = add(getRaps);
    const hasRap = rapGive || rapGet;
    const wantValue = pair.includes('value') && valued;
    const wantRap = (pair.includes('rap') || (pair.includes('value') && !valued && vis.rap)) && hasRap;
    if (wantRap) {
      box.appendChild(markUnsure(rapPill(rapGive, rapGet, lt('RAP: {give} vs {get}', { give: rap(rapGive), get: rap(rapGet) })), raps.filter(n => !n).length));
    }
    if (wantValue) {
      const sum = (list, rapList) => list.reduce((s, p, i) => s + (worthOf(p) || rapList[i]), 0);
      const giveVal = sum(give, giveRaps) + afterFee(rbGive);
      const getVal = sum(get, getRaps) + afterFee(rbGet);
      box.appendChild(markUnsure(worthPill(giveVal, getVal, lt('Value: {give} vs {get}', { give: rap(giveVal), get: rap(getVal) })), [...give, ...get].filter((p, i) => !worthOf(p) && !raps[i]).length));
    }
    if (pair.includes('usd') && [...give, ...get].some(Boolean)) {
      const sum = list => list.reduce((s, p) => s + (p ? p.usd : 0), 0);
      const giveUsd = sum(give) + rbGive * robuxRate;
      const getUsd = sum(get) + rbGet * robuxRate;
      box.appendChild(markUnsure(pill(pillIcon('usd'), giveUsd, getUsd, usdAmount, lt('Price: {give} vs {get}', { give: usdAmount(giveUsd), get: usdAmount(getUsd) })), [...give, ...get].filter(p => !p).length));
    }
    if (!box.children.length) return;
    (row.querySelector('.trade-row-container') || row).appendChild(box);
    window.RoUtilityUI.mark('trades');
  }

  const ownCache = new Map();
  const rawDetails = new Map();
  const ownResults = new Map();
  let ownOn = true;
  let ageOn = true;
  let valuesOn = true;
  let listPair = 'value-usd';
  if (/^\/trades\/?$/i.test(RoUtilityPath())) document.documentElement.classList.add('routility-trade-hold');
  chrome.storage.local.get('routilitySettings', (s) => {
    valuesOn = (s.routilitySettings || {}).tradeValues !== false;
    if (!valuesOn) document.documentElement.classList.remove('routility-trade-hold');
    if (/^(rap-usd|value-usd|rap-value)$/.test((s.routilitySettings || {}).tradePills)) listPair = s.routilitySettings.tradePills;
    ownOn = (s.routilitySettings || {}).tradeOwnership !== false;
    ageOn = (s.routilitySettings || {}).tradeAge !== false;
  });

  function offerPriceKey(it) {
    const t = it.itemTarget || {};
    if (t.itemType === 'Asset' && t.targetId) return 'id:' + t.targetId;
    if (t.itemType === 'Bundle' && t.targetId) return 'bundle:' + t.targetId + (it.itemName ? ':' + String(it.itemName).trim().toLowerCase() : '');
    return it.itemName ? 'name:' + String(it.itemName).trim().toLowerCase() : null;
  }

  function ownedCount(userId, assetId, type = 'Asset') {
    const key = userId + ':' + type + ':' + assetId;
    const hit = ownCache.get(key);
    if (hit && Date.now() - hit.at < 120000) return hit.job;
    const job = (async () => {
      try {
        const res = await fetch(`https://inventory.roblox.com/v1/users/${userId}/items/${type}/${assetId}?limit=100`, { credentials: 'include' });
        if (res.status === 403) return null;
        if (!res.ok) return undefined;
        const d = await res.json();
        return (d.data || []).length;
      } catch {
        return undefined;
      }
    })();
    ownCache.set(key, { at: Date.now(), job });
    return job;
  }

  function rawDetail(id) {
    if (!rawDetails.has(id)) rawDetails.set(id, robloxJson(`https://trades.roblox.com/v2/trades/${id}`).then(d => { if (!d) rawDetails.delete(id); return d; }));
    return rawDetails.get(id);
  }

  const pickedTrades = new Map();

  function shownOffers() {
    const offers = [...document.querySelectorAll('.trade-list-detail-offer')];
    if (offers.length !== 2) return null;
    const names = offers.map(o => [...o.querySelectorAll('.trade-item-card .item-card-name')].map(n => n.textContent.trim().toLowerCase()).sort().join('|'));
    return names.some(Boolean) ? names : null;
  }

  function sameRobux(offers, sides) {
    return offers.every((o, i) => {
      const seen = domRobux(o);
      const robux = Number(sides[i].robux) || 0;
      return seen === robux || seen === afterFee(robux);
    });
  }

  async function sameOffers(id, shown, robux) {
    const d = await rawDetail(id);
    if (!d || !d.participantAOffer || !d.participantBOffer) return false;
    const me = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    const sides = String(d.participantBOffer.user?.id) === me ? [d.participantBOffer, d.participantAOffer] : [d.participantAOffer, d.participantBOffer];
    const got = sides.map(o => (o.items || []).map(it => String(it.itemName || '').trim().toLowerCase()).sort().join('|'));
    if (got[0] !== shown[0] || got[1] !== shown[1]) return false;
    const offers = robux ? [...document.querySelectorAll('.trade-list-detail-offer')] : [];
    return !robux || (offers.length === 2 && sameRobux(offers, sides));
  }

  async function selectedTradeId() {
    const rows = [...document.querySelectorAll('.trade-row')];
    const i = rows.findIndex(r => r.classList.contains('selected'));
    if (i < 0) return null;
    const type = currentTradeType();
    const own = rowTrade(rows[i]);
    if (own) {
      const seen = shownOffers();
      return !seen || await sameOffers(own.id, seen) ? own.id : null;
    }
    const entries = await ensureList(type, i + 1);
    const entry = entries[i];
    const name = rows[i].querySelector('.text-lead')?.textContent.trim();
    const shown = shownOffers();
    if (!shown) return entry && entry.names.includes(name) ? entry.id : null;
    const key = type + '|' + name + '|' + shown.join('#') + '|' + [...document.querySelectorAll('.trade-list-detail-offer')].map(domRobux).join('|');
    if (pickedTrades.has(key)) return pickedTrades.get(key);
    if (entry && entry.names.includes(name) && await sameOffers(entry.id, shown, true)) {
      pickedTrades.set(key, entry.id);
      return entry.id;
    }
    const more = await ensureList(type, Math.max(i + 1, 300));
    for (const e of more.filter(e => e !== entry && e.names.includes(name)).slice(0, 8)) {
      if (await sameOffers(e.id, shown, true)) {
        pickedTrades.set(key, e.id);
        return e.id;
      }
    }
    return null;
  }

  async function missingFor(offer) {
    const counts = new Map();
    for (const it of offer.items || []) {
      const t = it.itemTarget || {};
      if ((t.itemType !== 'Asset' && t.itemType !== 'Bundle') || !t.targetId) continue;
      const key = t.itemType + ':' + t.targetId;
      const prev = counts.get(key);
      counts.set(key, { need: (prev ? prev.need : 0) + 1, name: it.itemName || '', type: t.itemType, id: String(t.targetId) });
    }
    const wanted = [...counts.values()];
    const owned = await Promise.all(wanted.map(({ id, type }) => ownedCount(offer.user.id, id, type)));
    return wanted.filter((w, k) => typeof owned[k] === 'number' && owned[k] < (w.type === 'Bundle' ? 1 : w.need)).map(({ name, type, id }) => ({ assetId: id, bundle: type === 'Bundle', name }));
  }

  function renderOwnership(node, label, missing) {
    const key = missing.map(m => m.assetId).join(',');
    if (node.dataset.routilityOwn === key && (!key || node.querySelector('.routility-own-warning'))) return;
    node.dataset.routilityOwn = key;
    node.querySelectorAll('.routility-own-warning, .routility-own-label').forEach(n => n.remove());
    node.querySelectorAll('.routility-own-missing').forEach(n => n.classList.remove('routility-own-missing'));
    if (!missing.length) return;
    const banner = el('div', 'routility-injected routility-own-warning flex items-center gap-small radius-medium text-body-small');
    const icon = el('span', 'routility-own-icon content-system-alert');
    icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3.5 2.8 19.5h18.4L12 3.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/></svg>';
    banner.appendChild(icon);
    const text = el('span', 'routility-own-text content-default');
    text.appendChild(el('span', 'content-system-alert routility-own-label-strong', label === 'They no longer own' ? lt('No longer owned') : lt('You no longer own')));
    text.appendChild(document.createTextNode(' ' + missing.map(m => m.name).join(', ')));
    banner.appendChild(text);
    const header = node.querySelector('.trade-list-detail-offer-header');
    if (header) header.after(banner);
    else node.prepend(banner);
    for (const m of missing) {
      for (const card of node.querySelectorAll('.trade-item-card')) {
        if (!(card.querySelector('a[href*="/catalog/"], a[href*="/bundles/"]')?.getAttribute('href') || '').includes(`/${m.bundle ? 'bundles' : 'catalog'}/${m.assetId}/`)) continue;
        card.classList.add('routility-own-missing');
      }
    }
  }

  async function readOwnership(id) {
    const detail = await rawDetail(id);
    if (!detail || !detail.participantAOffer || !detail.participantBOffer) return null;
    if (detail.status && detail.status !== 'Open') return { mine: [], theirs: [] };
    const me = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    const a = detail.participantAOffer;
    const b = detail.participantBOffer;
    const [mine, theirs] = await Promise.all((String(b.user?.id) === me ? [b, a] : [a, b]).map(missingFor));
    return { mine, theirs };
  }

  function ownership(id) {
    if (!ownOn) return Promise.resolve(null);
    const held = ownResults.get(id);
    if (held && Date.now() - held.at < 120000) return held.read;
    const entry = { at: Date.now(), read: readOwnership(id).catch(() => null).then((r) => { if (!r && ownResults.get(id) === entry) ownResults.delete(id); return r; }) };
    ownResults.set(id, entry);
    return entry.read;
  }

  async function checkOwnership() {
    if (!ownOn) return;
    const offers = [...document.querySelectorAll('.trade-list-detail-offer')];
    if (offers.length !== 2) return;
    if (!/^(Inbound|Outbound)$/.test(currentTradeType())) {
      offers.forEach(o => renderOwnership(o, '', []));
      return;
    }
    const id = await selectedTradeId();
    if (!id) return;
    const result = await ownership(id);
    if (!result) return;
    const now = [...document.querySelectorAll('.trade-list-detail-offer')];
    if (now.length !== 2 || (await selectedTradeId()) !== id) return;
    renderOwnership(now[0], 'You no longer own', result.mine);
    renderOwnership(now[1], 'They no longer own', result.theirs);
  }

  function relative(ms) {
    const future = ms < 0;
    const s = Math.abs(ms) / 1000;
    const units = [
      [86400 * 365, n => ltn(n, 'in {n} year', 'in {n} years'), n => ltn(n, '{n} year ago', '{n} years ago')],
      [86400 * 30, n => ltn(n, 'in {n} month', 'in {n} months'), n => ltn(n, '{n} month ago', '{n} months ago')],
      [86400 * 7, n => ltn(n, 'in {n} week', 'in {n} weeks'), n => ltn(n, '{n} week ago', '{n} weeks ago')],
      [86400, n => ltn(n, 'in {n} day', 'in {n} days'), n => ltn(n, '{n} day ago', '{n} days ago')],
      [3600, n => ltn(n, 'in {n} hour', 'in {n} hours'), n => ltn(n, '{n} hour ago', '{n} hours ago')],
      [60, n => ltn(n, 'in {n} minute', 'in {n} minutes'), n => ltn(n, '{n} minute ago', '{n} minutes ago')],
    ];
    for (const [size, ahead, ago] of units) {
      const n = Math.floor(s / size);
      if (n >= 1) return future ? ahead(n) : ago(n);
    }
    return future ? lt('in under a minute') : lt('just now');
  }

  function stamp(iso) {
    const d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  }

  function dateRow(row, entry) {
    if (!ageOn || !entry.created) return;
    const node = row.querySelector('.trade-sent-date');
    if (!node || node.dataset.routilityAge === entry.id + ':' + node.textContent) return;
    const sent = new Date(entry.created).getTime();
    if (!(sent > 0)) return;
    const text = relative(Date.now() - sent).replace(/^\w/, c => c.toUpperCase());
    const parts = [lt('Sent {date}', { date: stamp(entry.created) })];
    if (entry.active && entry.expiration) {
      const left = new Date(entry.expiration).getTime() - Date.now();
      if (left > 0) parts.push(lt('Expires {time}', { time: relative(-left) }));
    }
    node.textContent = text;
    node.dataset.routilityAge = entry.id + ':' + text;
    node.dataset.rtTip = parts.join(', ');
  }

  function declineRow(row, entry, type) {
    const status = row.querySelector('.trade-row-details .text-date-hint:not(.trade-sent-date)');
    let btn = row.querySelector('.routility-row-decline');
    if (!status || !entry.own || (type !== 'Inbound' && type !== 'Outbound') || row.dataset.routilityDeclined === entry.id) {
      btn?.remove();
      return;
    }
    if (btn && btn.dataset.tradeId === entry.id) return;
    btn?.remove();
    const out = type === 'Outbound';
    btn = el('button', 'routility-injected routility-row-decline', out ? lt('Cancel') : lt('Decline'));
    btn.type = 'button';
    btn.dataset.tradeId = entry.id;
    for (const ev of ['pointerdown', 'mousedown', 'keydown']) btn.addEventListener(ev, e => e.stopPropagation());
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (btn.disabled) return;
      if (rowTrade(row)?.id !== entry.id) return schedule();
      const name = row.querySelector('.text-lead')?.textContent.trim() || '';
      const ok = await window.RoUtilityUI.confirmDialog({
        title: lt('Are you sure?'),
        text: out ? lt('Your trade with {name} will be cancelled. You can’t undo this.', { name }) : lt('Your trade with {name} will be declined. You can’t undo this.', { name }),
        confirm: out ? lt('Cancel Trade') : lt('Decline Trade'),
        cancel: lt('Keep Trade'),
      });
      if (!ok) return;
      if (rowTrade(row)?.id !== entry.id) return schedule();
      btn.disabled = true;
      const gone = await declineTrade(entry.id);
      if (rowTrade(row)?.id !== entry.id) return schedule();
      if (gone) {
        row.dataset.routilityDeclined = entry.id;
        row.classList.add('routility-row-gone');
        status.textContent = out ? lt('Cancelled') : lt('Declined');
        btn.remove();
        return;
      }
      btn.disabled = false;
      btn.textContent = lt('Try again');
      btn.dataset.rtTip = out ? lt('Couldn’t cancel it. Try again.') : lt('Couldn’t decline it. Try again.');
    });
    status.after(btn);
  }

  const FILTER_LAYER = 'absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)] group-disabled/interactable:bg-none pointer-events-none';
  let filterQuery = '';
  let filterOn = true;
  let navOn = true;
  let names = null;
  chrome.storage.local.get('routilitySettings', (s) => {
    filterOn = (s.routilitySettings || {}).tradeFilter !== false;
    navOn = (s.routilitySettings || {}).tradeKeys !== false;
  });

  function itemNames() {
    if (!names) {
      names = catalogItems().then(list => new Map((list || []).map(i => ['id:' + i.id, i.name.toLowerCase()])));
      names.then((map) => { if (!map.size) names = null; });
    }
    return names;
  }

  function ensureFilter() {
    if (!filterOn) document.documentElement.classList.remove('routility-trade-filter-wait');
    if (!filterOn) return;
    const chips = document.querySelector('.trade-row-list > .trade-filter-chips');
    if (!chips) return;
    if (chips.nextElementSibling?.classList.contains('routility-trade-filter')) return;
    document.querySelectorAll('.routility-trade-filter').forEach(n => n.remove());
    document.documentElement.classList.remove('routility-trade-filter-wait');
    const box = el('div', 'routility-injected routility-trade-filter');
    const field = el('div', 'foundation-web-input flex items-center width-full relative clip group/interactable stroke-standard bg-none height-1000 radius-medium padding-x-medium gap-x-small stroke-contrast-alpha focus-within:stroke-system-emphasis');
    field.appendChild(el('div', FILTER_LAYER));
    const glass = el('span', 'grow-0 shrink-0 basis-auto icon icon-regular-magnifying-glass size-[var(--icon-size-medium)] content-emphasis');
    glass.setAttribute('aria-hidden', 'true');
    field.appendChild(glass);
    const input = el('input', 'width-full min-width-0 padding-none bg-none stroke-none outline-none content-emphasis placeholder:content-muted text-body-medium placeholder:text-body-medium routility-trade-filter-input');
    input.type = 'search';
    input.placeholder = lt('Search by item or player');
    input.setAttribute('aria-label', lt('Search trades by item or player'));
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.value = filterQuery;
    let timer = null;
    input.addEventListener('focus', warmFilter);
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        filterQuery = input.value.trim().toLowerCase();
        applyFilter();
      }, 200);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && input.value) {
        e.stopPropagation();
        input.value = '';
        filterQuery = '';
        applyFilter();
      }
    });
    field.appendChild(input);
    box.appendChild(field);
    box.appendChild(el('div', 'text-body-small content-muted routility-trade-filter-note', filterNote));
    chips.after(box);
  }

  let filterToken = 0;
  let filterType = '';
  let filterNote = '';
  let filterBusy = false;

  async function warmFilter() {
    const count = document.querySelectorAll('.trade-row').length;
    if (!count) return;
    itemNames();
    const entries = await ensureList(currentTradeType(), count);
    for (const e of entries.slice(0, count + 10)) loadDetail(e.id);
  }

  async function loadOlderRows(token, type) {
    const list = tradeLists.get(type);
    const before = document.querySelectorAll('.trade-row').length;
    if (list && list.done && list.entries.length <= before) return false;
    const scroller = document.querySelector('#trade-row-scroll-container');
    if (!scroller) return false;
    const keep = scroller.scrollTop;
    scroller.scrollTop = scroller.scrollHeight;
    scroller.dispatchEvent(new Event('scroll'));
    let grew = false;
    for (let i = 0; i < 50; i++) {
      await new Promise(r => setTimeout(r, 100));
      if (token !== filterToken) break;
      if (document.querySelectorAll('.trade-row').length > before) {
        grew = true;
        break;
      }
    }
    scroller.scrollTop = keep;
    return grew && token === filterToken;
  }

  const BACKGROUND_MAX = 500;
  let backgroundTimer = 0;
  let backgroundOn = false;

  function backgroundDetails(wait) {
    clearTimeout(backgroundTimer);
    if (!backgroundOn || !filterOn) return;
    backgroundTimer = setTimeout(async () => {
      if (!backgroundOn) return;
      const busy = document.hidden || !document.querySelector('.trade-row-list') || Date.now() < robloxCooldown || active || queue.length || filterBusy;
      if (busy) return backgroundDetails(5000);
      await loadStoredDetails();
      const type = currentTradeType();
      const known = tradeLists.get(type);
      const fresh = e => !tradeDetails.has(e.id) && !pendingDetails.has(e.id);
      let entries = await ensureList(type, Math.min(BACKGROUND_MAX, (known ? known.entries.length : 0) || 100));
      let next = entries.slice(0, BACKGROUND_MAX).find(fresh);
      for (let size = entries.length; !next && backgroundOn && size < BACKGROUND_MAX; size = entries.length) {
        const list = tradeLists.get(type);
        if (!list || list.done) break;
        entries = await ensureList(type, size + 100);
        if (entries.length <= size) break;
        next = entries.slice(0, BACKGROUND_MAX).find(fresh);
      }
      if (!backgroundOn) return;
      if (!next) return backgroundDetails(60000);
      await loadDetail(next.id);
      backgroundDetails(3000);
    }, wait);
  }

  async function tradeMatches(entry, map, words) {
    const players = entry.names.join(' | ').toLowerCase();
    if (words.every(w => players.includes(w))) return true;
    const detail = tradeDetails.has(entry.id) ? tradeDetails.get(entry.id) : await loadDetail(entry.id);
    if (detail === undefined) return null;
    const keys = detail ? [...detail.give, ...detail.get] : [];
    const hay = players + ' | ' + keys.map(k => (k.startsWith('name:') ? k.slice(5) : k.startsWith('bundle:') ? k.split(':').slice(2).join(':') : map.get(k) || '')).join(' | ');
    return words.every(w => hay.includes(w));
  }

  async function applyFilter() {
    const token = ++filterToken;
    filterType = currentTradeType();
    const say = (text) => {
      filterNote = text;
      const note = document.querySelector('.routility-trade-filter-note');
      if (note) note.textContent = text;
    };
    const root = document.documentElement;
    if (!filterQuery) {
      filterBusy = false;
      root.classList.remove('routility-trade-filtering');
      document.querySelectorAll('.trade-row').forEach(r => { delete r.dataset.routilityHidden; delete r.dataset.routilityMatch; });
      say('');
      return;
    }
    root.classList.add('routility-trade-filtering');
    const words = filterQuery.split(/\s+/);
    const type = filterType;
    const label = (shown, count, more) => {
      const vars = { n: formatNumber(shown), query: filterQuery, count: formatNumber(count) };
      if (more) {
        return shown
          ? ltn(shown, '{n} trade with "{query}", checked {count} trades, loading older ones…', '{n} trades with "{query}", checked {count} trades, loading older ones…', vars)
          : lt('Looking for "{query}", checked {count} trades, loading older ones…', vars);
      }
      return shown ? ltn(shown, '{n} trade with "{query}"', '{n} trades with "{query}"', vars) : lt('No trades with "{query}"', vars);
    };
    const rowName = row => row.querySelector('.text-lead')?.textContent.trim();
    const hits = new Set();
    let entries = [];
    let checked = 0;
    let refetched = false;
    const paint = () => {
      const rows = [...document.querySelectorAll('.trade-row')];
      const own = rowTrades(rows);
      const spots = new Map(entries.map((e, i) => [e.id, i]));
      let next = 0;
      let reach = -1;
      for (const [r, row] of rows.entries()) {
        const name = rowName(row);
        let k = own[r] ? spots.get(own[r].id) ?? entries.length : next;
        if (!own[r]) while (k < entries.length && k < next + 10 && !entries[k].names.includes(name)) k++;
        const entry = k < entries.length && (own[r] || entries[k].names.includes(name)) ? entries[k] : null;
        if (entry) {
          next = k + 1;
          reach = k;
        }
        if (entry && hits.has(entry.id)) {
          delete row.dataset.routilityHidden;
          row.dataset.routilityMatch = '1';
        } else {
          row.dataset.routilityHidden = '1';
          delete row.dataset.routilityMatch;
        }
      }
      return entries.slice(reach + 1, checked).some(e => hits.has(e.id));
    };
    let painting = 0;
    const repaint = () => {
      if (painting) return;
      painting = requestAnimationFrame(() => {
        painting = 0;
        if (token === filterToken) paint();
      });
    };
    filterBusy = true;
    try {
      const map = await itemNames();
      await loadStoredDetails();
      if (token !== filterToken) return;
      const pause = () => new Promise(r => setTimeout(r, Math.max(2000, robloxCooldown - Date.now() + 500)));
      let stalls = 0;
      for (;;) {
        entries = await ensureList(type, checked + 100);
        if (token !== filterToken) return;
        if (!refetched) {
          refetched = true;
          const rows = [...document.querySelectorAll('.trade-row')].slice(0, 20);
          const own = rowTrades(rows);
          if (!rows.every((row, i) => entries[i] && (own[i] ? own[i].id === entries[i].id : entries[i].names.includes(rowName(row))))) {
            tradeLists.delete(type);
            entries = await ensureList(type, 100);
            if (token !== filterToken) return;
          }
        }
        const batch = entries.slice(checked, checked + 100);
        if (!batch.length) {
          const list = tradeLists.get(type);
          if (!list || list.done || ++stalls > 30) break;
          await pause();
          if (token !== filterToken) return;
          continue;
        }
        stalls = 0;
        let done = 0;
        let todo = batch;
        for (let round = 0; todo.length && round < 30; round++) {
          if (round) {
            await pause();
            if (token !== filterToken) return;
          }
          const missed = [];
          await Promise.all(todo.map(async (entry) => {
            const hit = await tradeMatches(entry, map, words);
            if (token !== filterToken) return;
            if (hit === null) {
              missed.push(entry);
              return;
            }
            done++;
            if (hit) {
              hits.add(entry.id);
              repaint();
            }
            say(label(hits.size, checked + done, true));
          }));
          if (token !== filterToken) return;
          todo = missed;
        }
        checked += batch.length;
        while (paint()) {
          if (!(await loadOlderRows(token, type))) break;
        }
        if (token !== filterToken) return;
        const list = tradeLists.get(type);
        if (!list || (list.done && checked >= list.entries.length)) break;
      }
      paint();
    } finally {
      if (token === filterToken) {
        filterBusy = false;
        lastFilterRows = document.querySelectorAll('.trade-row').length;
      }
    }
    if (token !== filterToken) return;
    say(label(hits.size, checked, false));
  }

  function onTradeKeys(e) {
    if (!navOn || e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (document.querySelector('[role="dialog"][data-state="open"], .modal.in')) return;
    const rows = [...document.querySelectorAll('.trade-row')].filter(r => !r.dataset.routilityHidden && r.offsetParent);
    if (!rows.length) return;
    const i = rows.findIndex(r => r.classList.contains('selected'));
    const next = rows[Math.min(rows.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1)))];
    if (!next || next === rows[i]) return;
    e.preventDefault();
    next.click();
    next.scrollIntoView({ block: 'nearest' });
  }

  let previewOn = true;
  let warnOn = true;
  let warnAt = 0.15;
  let skipSerials = false;
  let summaryOn = true;
  let lastRequest = null;
  chrome.storage.local.get('routilitySettings', (st) => {
    previewOn = (st.routilitySettings || {}).tradePreview !== false;
    summaryOn = (st.routilitySettings || {}).tradeSendSummary !== false;
    warnOn = (st.routilitySettings || {}).tradeWarning !== false;
    warnAt = (Number((st.routilitySettings || {}).tradeWarnAt) || 15) / 100;
    skipSerials = (st.routilitySettings || {}).tradeWarnSerials === true;
  });
  let catalog = null;
  let preview = null;
  let previewTimer = null;
  let previewRow = null;

  let catalogList = null;

  function catalogItems() {
    if (!catalogList) {
      catalogList = window.RoUtilityUI.request({ type: 'calcItems' }, r => Array.isArray(r));
      catalogList.then((list) => { if (!Array.isArray(list) || !list.length) catalogList = null; });
    }
    return catalogList;
  }

  function catalogMap() {
    if (!catalog) {
      catalog = catalogItems().then((list) => {
        const map = new Map((list || []).map(i => [i.id, i]));
        map.lookup = window.RoUtilityUI.catalogFor(list || []);
        return map;
      });
      catalog.then((map) => { if (!map.size) catalog = null; });
    }
    return catalog;
  }

  function offerItemKey(it) {
    const t = it.itemTarget || {};
    return { bundle: t.itemType === 'Bundle', targetId: String(t.targetId || '') };
  }

  function closePreview() {
    clearTimeout(previewTimer);
    preview?.remove();
    preview = null;
  }

  function previewSide(label, offer, map) {
    const box = el('div', 'flex flex-col gap-xsmall');
    const items = (offer.items || []).map(it => {
      const k = offerItemKey(it);
      const c = map.lookup ? map.lookup(k) : map.get(k.targetId);
      return { name: it.itemName || (c && c.name) || '', usd: c && c.usd > 0 ? c.usd : 0, value: c ? c.value : 0, rap: Number(it.recentAveragePrice) || (c ? c.rap : 0), thumb: c ? c.thumb : '', thumbKey: (k.bundle ? 'b' : '') + k.targetId };
    });
    const usd = items.reduce((n, i) => n + i.usd, 0);
    const missing = items.filter(i => !i.usd).length;
    const head = el('div', 'flex items-center justify-between gap-medium');
    head.appendChild(el('span', 'text-label-small content-muted', label));
    head.appendChild(el('span', 'text-label-medium content-emphasis', `${usdAmount(usd)}${missing ? '+' : ''}${offer.robux > 0 ? ' + R$ ' + formatNumber(offer.robux) : ''}`));
    box.appendChild(head);
    const row = el('div', 'flex items-center gap-xsmall flex-wrap');
    for (const i of items) {
      const t = el('span', 'thumbnail-2d-container routility-tp-thumb');
      if (i.thumb) {
        const img = el('img');
        img.alt = '';
        img.src = i.thumb;
        t.appendChild(img);
      } else if (/^b?\d+$/.test(i.thumbKey)) {
        t.dataset.thumbKey = i.thumbKey;
      }
      window.RoUtilityUI.itemTip(t, { name: i.name, value: itemValue(i) || 0, usd: i.usd || 0, rap: i.rap || 0 });
      row.appendChild(t);
    }
    if (offer.robux > 0) {
      const r = el('span', 'routility-tp-thumb routility-tp-robux');
      r.append(el('span', 'icon-robux-16x16'));
      r.dataset.rtTip = ltn(offer.robux, '{n} Robux', '{n} Robux', { n: formatNumber(offer.robux) });
      row.appendChild(r);
    }
    if (!items.length && !(offer.robux > 0)) row.appendChild(el('span', 'text-body-small content-muted', lt('Nothing')));
    box.appendChild(row);
    return { node: box, missing, usd: usd + (Number(offer.robux) || 0) * robuxRate };
  }

  async function openPreview(row, entry) {
    closePreview();
    const pop = el('div', 'routility-injected routility-trade-preview bg-surface-100 stroke-muted stroke-standard radius-large shadow-transient-high');
    pop.setAttribute('role', 'tooltip');
    pop.appendChild(el('span', 'routility-sk routility-tp-sk'));
    preview = pop;
    document.body.appendChild(pop);
    const place = () => {
      const r = row.getBoundingClientRect();
      const vh = document.documentElement.clientHeight;
      pop.style.left = Math.round(r.right + 10) + 'px';
      pop.style.top = Math.round(Math.max(8, Math.min(vh - pop.offsetHeight - 8, r.top))) + 'px';
    };
    place();
    const [detail, map] = await Promise.all([rawDetail(entry.id), catalogMap()]);
    if (preview !== pop) return;
    if (!detail || !detail.participantAOffer) return closePreview();
    const me = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    const a = detail.participantAOffer;
    const b = detail.participantBOffer;
    const [mine, theirs] = String(b.user?.id) === me ? [b, a] : [a, b];
    pop.textContent = '';
    const give = previewSide(lt('You give'), mine, map);
    const get = previewSide(lt('You receive'), theirs, map);
    pop.append(give.node, get.node);
    const need = [...pop.querySelectorAll('[data-thumb-key]')];
    if (need.length) {
      window.RoUtilityUI.request({ type: 'getAssetThumbs', ids: need.map(n => n.dataset.thumbKey) }).then((thumbs) => {
        if (preview !== pop || !thumbs) return;
        for (const n of need) {
          const src = thumbs[n.dataset.thumbKey];
          if (!src || n.querySelector('img')) continue;
          const img = el('img');
          img.alt = '';
          img.src = src;
          n.appendChild(img);
        }
      });
    }
    const diff = get.usd - give.usd;
    if (give.usd > 0 || get.usd > 0) {
      const line = el('div', 'flex items-center justify-between gap-medium routility-tp-foot');
      line.appendChild(el('span', 'text-label-small content-muted', lt('Difference')));
      const unsure = give.missing + get.missing;
      if (unsure) line.firstChild.textContent += ', ' + ltn(unsure, '{n} unpriced', '{n} unpriced');
      line.appendChild(el('span', 'text-label-medium ' + (unsure || Math.abs(diff) < 0.005 ? 'content-emphasis' : diff > 0 ? 'content-system-success' : 'content-system-alert'), `${unsure ? '≈ ' : ''}${diff > 0 ? '+' : diff < 0 ? '-' : ''}${usdAmount(Math.abs(diff))}`));
      pop.appendChild(line);
    }
    place();
  }

  async function onRowOver(e) {
    if (!previewOn) return;
    const row = e.target.closest?.('.trade-row');
    if (!row || row === previewRow) return;
    previewRow = row;
    clearTimeout(previewTimer);
    previewTimer = setTimeout(async () => {
      if (!row.matches(':hover')) return;
      const rows = [...document.querySelectorAll('.trade-row')];
      const i = rows.indexOf(row);
      const entry = rowTrade(row) || (await rowEntries(rows, currentTradeType()))[i];
      if (!entry || !row.matches(':hover')) return;
      openPreview(row, entry);
    }, 450);
  }

  function onRowOut(e) {
    const row = e.target.closest?.('.trade-row');
    if (!row) return;
    if (e.relatedTarget && row.contains(e.relatedTarget)) return;
    if (row === previewRow) previewRow = null;
    closePreview();
  }

  function getsSpecialSerial(offer) {
    if (!skipSerials || !offer) return false;
    document.dispatchEvent(new CustomEvent('routility-offer-serials'));
    try {
      return JSON.parse(offer.dataset.rtSerials || '[]').some(([serial, name]) => !!window.RoUtilityUI.serialKind(serial, name));
    } catch {
      return false;
    }
  }

  function tradeWarning(offers, totals) {
    const offer = offers[0];
    if (!offer) return;
    const give = totals[0].usd;
    const get = totals[1].usd;
    const over = give > 0 && get >= 0 ? (give - get) / Math.max(get, 0.01) : 0;
    let banner = offer.querySelector('.routility-trade-warn');
    if (!warnOn || !(give > 0) || totals[0].missing || totals[1].missing || over < warnAt || lastRequest?.special) {
      banner?.remove();
      return;
    }
    const vars = { pct: Math.round(over * 100) > 999 ? '999+' : Math.round(over * 100), give: formatUSD(give), get: formatCash(get) };
    const text = get > 0 ? lt('You\'re giving {pct}% more value ({give} vs {get})', vars) : lt('You\'re giving value for nothing back ({give} vs {get})', vars);
    if (banner && banner.dataset.text === text) return;
    if (!banner) {
      banner = el('div', 'routility-injected routility-own-warning routility-trade-warn flex items-center gap-small radius-medium text-body-small');
      const icon = el('span', 'routility-own-icon content-system-alert');
      icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3.5 2.8 19.5h18.4L12 3.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/></svg>';
      banner.appendChild(icon);
      banner.appendChild(el('span', 'routility-own-text content-default'));
      const header = offer.querySelector(':scope > h2, :scope > h3');
      if (header) header.after(banner);
      else offer.prepend(banner);
    }
    banner.dataset.text = text;
    banner.querySelector('.routility-own-text').textContent = text;
  }

  function sendDialog() {
    return [...document.querySelectorAll('[role="dialog"][data-state="open"]')].find(d => d.querySelector('h2')?.textContent.trim() === 'Send offer') || null;
  }

  function reviewCheck(dialog) {
    const id = 'routility-send-review';
    const check = el('div', 'checkbox routility-send-check');
    const input = el('input');
    input.type = 'checkbox';
    input.id = id;
    const label = el('label', 'checkbox-label text-label', lt('I’ve reviewed this trade'));
    label.htmlFor = id;
    check.append(input, label);
    dialog.dataset.routilityLocked = '1';
    input.addEventListener('change', () => {
      if (input.checked) delete dialog.dataset.routilityLocked;
      else dialog.dataset.routilityLocked = '1';
    });
    return check;
  }

  function sendSummary() {
    const dialog = sendDialog();
    if (!dialog || !summaryOn) return;
    const head = dialog.querySelector('h2')?.parentElement;
    if (!head) return;
    const old = dialog.querySelector('.routility-send-summary');
    if (!old) {
      if (document.querySelectorAll('.trade-request-window-offer').length !== 2) return;
      const wait = el('div', 'routility-injected routility-send-summary padding-x-xlarge padding-bottom-large');
      wait.dataset.key = '';
      wait.appendChild(el('div', 'routility-send-verdict routility-send-even text-body-small', lt('Loading…')));
      if (warnOn) wait.appendChild(reviewCheck(dialog));
      head.after(wait);
      scanOffers();
      return;
    }
    const key = lastRequest ? JSON.stringify(lastRequest) : '';
    if (!key || old.dataset.key === key) return;
    old.remove();
    delete dialog.dataset.routilityLocked;
    const { totals, rap, items } = lastRequest;
    const rapFmt = window.RoUtilityUI.formatNumber;
    const missing = totals[0].missing + totals[1].missing;
    const anyPriced = totals[0].priced > 0 || totals[1].priced > 0;
    const usdKnown = anyPriced && !missing;
    const rapKnown = rap[0] !== null && rap[1] !== null;
    const give = usdKnown ? totals[0].usd : rap[0] || 0;
    const get = usdKnown ? totals[1].usd : rap[1] || 0;
    const fmt = usdKnown ? usdAmount : n => rapFmt(n) + ' RAP';
    const anyValued = show.value && (totals[0].valued || 0) + (totals[1].valued || 0) > 0;
    const box = el('div', 'routility-injected routility-send-summary padding-x-xlarge padding-bottom-large');
    box.dataset.key = key;
    const sides = el('div', 'routility-send-sides');
    const side = (label, i) => {
      const card = el('div', 'routility-send-side');
      card.appendChild(el('div', 'text-label-small content-muted routility-send-label', label));
      const line = (iconNode, name, value) => {
        const r = el('div', 'routility-send-line text-body-medium');
        const left = el('span', 'routility-send-key content-default');
        left.appendChild(iconNode);
        left.appendChild(document.createTextNode(name));
        r.appendChild(left);
        r.appendChild(el('span', 'content-emphasis routility-send-value', value));
        return r;
      };
      const logoIcon = window.RoUtilityUI.usdIcon('routility-send-icon');
      card.appendChild(line(logoIcon, lt('Price'), totals[i].priced ? formatUSD(totals[i].usd) + (totals[i].missing ? '+' : '') : (totals[i].missing ? lt('Unpriced') : formatCash(0))));
      if (anyValued) {
        const valIcon = el('img', 'routility-send-icon');
        valIcon.src = LOGO_URL;
        valIcon.alt = '';
        const v = line(valIcon, lt('Value'), '');
        v.querySelector('.routility-send-value').replaceWith(valueTag(totals[i].value, { className: 'routility-send-value', tip: false }));
        card.appendChild(v);
      }
      card.appendChild(line(el('span', 'icon-robux-16x16 routility-send-icon'), 'RAP', rap[i] === null ? '-' : rapFmt(rap[i])));
      return card;
    };
    sides.appendChild(side(ltn(items[0], 'You give, {n} item', 'You give, {n} items'), 0));
    sides.appendChild(side(ltn(items[1], 'You receive, {n} item', 'You receive, {n} items'), 1));
    box.appendChild(sides);
    const diff = get - give;
    const base = diff < 0 ? get : give;
    const pct = base > 0 ? Math.round(Math.abs(diff) / base * 100) : null;
    const amounts = { give: fmt(-diff), get: fmt(diff), pct: pct > 999 ? '>999' : pct };
    const overBy = (a, b) => (a > 0 ? (a - b) / Math.max(b, 0.01) : 0);
    const over = Math.max(overBy(give, get), anyPriced ? overBy(totals[0].usd, totals[1].usd) : 0);
    const tone = Math.abs(diff) < (usdKnown ? 0.005 : 1) ? 'even' : diff < 0 ? 'over' : 'win';
    const verdict = el('div', `routility-send-verdict routility-send-${tone} text-body-small`);
    verdict.textContent = tone === 'even' ? lt('Both sides are worth about the same')
      : tone === 'over' ? (pct === null ? lt('You’re giving {give} more', amounts) : lt('You’re giving {give} more ({pct}%)', amounts))
        : (pct === null ? lt('You’re getting {get} more', amounts) : lt('You’re getting {get} more ({pct}%)', amounts));
    if (usdKnown || rapKnown) box.appendChild(verdict);
    if (missing) box.appendChild(el('div', 'text-body-small content-muted', rapKnown ? ltn(missing, '{n} unpriced, so this compares RAP', '{n} unpriced, so this compares RAP') : ltn(missing, '{n} unpriced', '{n} unpriced')));
    if (anyValued) {
      const vd = totals[1].value - totals[0].value;
      const row = el('div', 'routility-send-valdiff text-body-small content-muted');
      row.appendChild(el('span', null, lt('Value difference')));
      row.appendChild(valueTag(Math.abs(vd), { sign: vd > 0 ? '+' : vd < 0 ? '−' : '', tip: false }));
      row.dataset.rtTip = lt('Only items with a RoUtility value are counted');
      box.appendChild(row);
    }
    if (warnOn && !lastRequest.special && over > 0 && over >= warnAt) box.appendChild(reviewCheck(dialog));
    head.after(box);
  }

  function onRowClick(e) {
    if (!e.target.closest?.('.trade-row')) return;
    setTimeout(schedule, 400);
    setTimeout(schedule, 1500);
  }

  function guardSend(e) {
    const btn = e.target.closest?.('[role="dialog"][data-routility-locked="1"] .foundation-web-button.bg-action-emphasis');
    if (!btn) return;
    const dialog = btn.closest('[role="dialog"]');
    const check = dialog.querySelector('.routility-send-check');
    if (!check?.getClientRects().length) {
      delete dialog.dataset.routilityLocked;
      return;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
    check.classList.remove('routility-send-nudge');
    void check.offsetWidth;
    check.classList.add('routility-send-nudge');
  }

  let dialogWatch = null;

  let pillRound = 0;

  async function scanRows() {
    const rows = [...document.querySelectorAll('.trade-row')];
    if (!rows.length) return;
    const type = currentTradeType();
    const entries = await rowEntries(rows, type);
    if (type !== currentTradeType()) return;
    const view = scrollParent(rows[0])?.getBoundingClientRect() || { top: 0, bottom: innerHeight };
    const plan = rows.map((row, i) => {
      const entry = entries[i];
      const old = row.querySelector('.routility-row-pills');
      const known = !!entry;
      const done = known && old && old.dataset.tradeId === entry.id && old.dataset.round === String(pillRound);
      const rect = known && !done && !tradeDetails.has(entry.id) ? row.getBoundingClientRect() : null;
      return { row, entry, known, done, rect };
    });
    for (const { row, entry, known, done, rect } of plan) {
      if (!known) {
        row.querySelectorAll('.routility-row-pills, .routility-row-decline').forEach(n => n.remove());
        continue;
      }
      dateRow(row, entry);
      declineRow(row, entry, type);
      if (!valuesOn) {
        row.querySelectorAll('.routility-row-pills').forEach(n => n.remove());
        continue;
      }
      if (done) continue;
      const near = !rect || (rect.bottom > view.top - 300 && rect.top < view.bottom + 600);
      if (near && row.dataset.rtPending !== entry.id) {
        row.dataset.rtPending = entry.id;
        annotateRow(row, entry).finally(() => { if (row.dataset.rtPending === entry.id) delete row.dataset.rtPending; });
      }
    }
  }

  let scrollTimer = 0;
  const onScrollRows = () => {
    if (scrollTimer) return;
    scrollTimer = setTimeout(() => {
      scrollTimer = 0;
      scanRows();
    }, 120);
  };

  let scroller = null;

  function scrollParent(node) {
    if (scroller && scroller.el.isConnected && scroller.el.contains(node)) return scroller.el;
    const found = findScrollParent(node);
    if (found) scroller = { el: found };
    return found;
  }

  function findScrollParent(node) {
    for (let n = node?.parentElement; n && n !== document.body; n = n.parentElement) {
      const oy = getComputedStyle(n).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight) return n;
    }
    return null;
  }

  let searchOn = true;
  const searchReady = new Promise((done) => {
    try {
      chrome.storage.local.get('routilitySettings', (st) => {
        searchOn = (st.routilitySettings || {}).tradeSearch !== false;
        done();
      });
    } catch {
      done();
    }
  });

  function initials(name) {
    return String(name || '').toLowerCase().replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean).map(w => w[0]).join('');
  }

  function tradeMatch(q, name, acr) {
    const n = String(name || '').toLowerCase();
    const a = String(acr || '').toLowerCase();
    if (!q) return 0;
    if (a && a === q) return 3;
    if (n.startsWith(q)) return 2;
    if (q.length >= 2 && a && a.startsWith(q)) return 2;
    if (q.length >= 2 && initials(name).startsWith(q)) return 1;
    return n.includes(q) ? 1 : 0;
  }

  async function matchList(q, items) {
    const map = await catalogMap();
    const query = String(q || '').trim().toLowerCase();
    return items.map((it, i) => {
      const k = offerItemKey(it || {});
      const c = map.lookup ? map.lookup(k) : map.get(k.targetId);
      const name = (it && it.itemName) || (c && c.name) || '';
      return { i, name, acr: (c && c.acr) || '', usd: c && c.usd > 0 ? c.usd : 0, key: (k.bundle ? 'b' : '') + k.targetId, score: tradeMatch(query, name, c && c.acr) };
    });
  }

  const matchAsked = new Set();
  window.addEventListener('message', async (e) => {
    if (e.source !== window || !e.data || e.data.type !== 'routility-trade-match') return;
    const { id, items, q } = e.data;
    if (typeof id !== 'string' || !Array.isArray(items) || matchAsked.has(id)) return;
    matchAsked.add(id);
    const reply = data => window.postMessage(Object.assign({ type: 'routility-trade-match-done', id }, data), location.origin);
    await searchReady;
    if (!searchOn) return reply({ on: false });
    if (!items.length) return reply({ on: true, keep: [] });
    const scored = await matchList(q, items);
    reply({ on: true, keep: scored.filter(x => x.score > 0).map(x => x.i) });
  });

  const invLists = new Map();

  function tradeList(userId) {
    if (!invLists.has(userId)) {
      invLists.set(userId, new Promise((resolve) => {
        const id = Math.random().toString(36).slice(2) + Date.now().toString(36);
        const done = (e) => {
          if (e.source !== window || !e.data || e.data.type !== 'routility-trade-list-done' || e.data.id !== id) return;
          window.removeEventListener('message', done);
          clearTimeout(timer);
          if (!Array.isArray(e.data.items)) invLists.delete(userId);
          resolve(Array.isArray(e.data.items) ? e.data.items : null);
        };
        const timer = setTimeout(() => {
          window.removeEventListener('message', done);
          invLists.delete(userId);
          resolve(null);
        }, 30000);
        window.addEventListener('message', done);
        window.postMessage({ type: 'routility-trade-list', id, userId }, location.origin);
      }));
    }
    return invLists.get(userId);
  }

  function panelUser(panel) {
    const panels = [...document.querySelectorAll('.trade-request-window .trade-inventory-panel')];
    const index = panels.indexOf(panel);
    if (index === 0) return document.querySelector('meta[name="user-data"]')?.dataset.userid || '';
    const path = RoUtilityPath().match(/^\/users\/(\d+)\/trade/i);
    if (path) return path[1];
    if (panel) {
      panel.dispatchEvent(new CustomEvent('routility-panel-user'));
      if (/^\d+$/.test(panel.dataset.rtUser || '')) return panel.dataset.rtUser;
    }
    const link = [...document.querySelectorAll('.trade-request-window a[href*="/users/"]')].map(a => (a.getAttribute('href') || '').match(/\/users\/(\d+)\//)).find(Boolean);
    return link ? link[1] : '';
  }

  let suggest = null;

  function closeSuggest() {
    suggest?.pop.remove();
    suggest = null;
  }

  function setSearch(input, value) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  async function showSuggest(input) {
    const panel = input.closest('.trade-inventory-panel');
    const q = input.value.trim().toLowerCase();
    if (!panel || q.length < 2) return closeSuggest();
    const userId = panelUser(panel);
    if (!userId) return closeSuggest();
    const items = await tradeList(userId);
    if (!items || input.value.trim().toLowerCase() !== q || document.activeElement !== input) return;
    const scored = (await matchList(q, items)).filter(x => x.score > 0);
    const seen = new Set();
    const list = scored.sort((a, b) => b.score - a.score || b.usd - a.usd).filter((x) => {
      if (seen.has(x.name)) return false;
      seen.add(x.name);
      return true;
    }).slice(0, 6);
    if (!list.length || (list.length === 1 && list[0].name.toLowerCase() === q)) return closeSuggest();
    if (!suggest || suggest.input !== input) {
      closeSuggest();
      const pop = el('ul', 'routility-injected routility-ts-pop bg-surface-100 stroke-muted stroke-standard radius-large shadow-transient-high');
      pop.setAttribute('role', 'listbox');
      document.body.appendChild(pop);
      suggest = { input, pop, rows: [], at: -1 };
    }
    const s = suggest;
    s.pop.textContent = '';
    s.rows = list;
    s.at = -1;
    list.forEach((x) => {
      const li = el('li', 'routility-ts-row');
      li.setAttribute('role', 'option');
      const thumb = el('span', 'thumbnail-2d-container routility-ts-thumb');
      thumb.dataset.thumbKey = x.key;
      const text = el('span', 'routility-ts-text');
      text.appendChild(el('span', 'text-body-medium content-emphasis text-overflow', x.name));
      if (x.acr) text.appendChild(el('span', 'routility-ts-acr text-label-small', x.acr));
      li.append(thumb, text);
      if (x.usd) li.appendChild(el('span', 'text-body-small content-muted routility-ts-usd', formatUSD(x.usd)));
      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        setSearch(input, x.name);
        closeSuggest();
      });
      s.pop.appendChild(li);
    });
    const r = input.closest('.foundation-web-input').getBoundingClientRect();
    s.pop.style.left = Math.round(r.left) + 'px';
    s.pop.style.top = window.RoUtilityUI.dropTop(r, s.pop);
    s.pop.style.width = Math.round(r.width) + 'px';
    const keys = list.map(x => x.key);
    window.RoUtilityUI.request({ type: 'getAssetThumbs', ids: keys }).then((thumbs) => {
      if (suggest !== s || !thumbs) return;
      s.pop.querySelectorAll('[data-thumb-key]').forEach((n) => {
        if (!thumbs[n.dataset.thumbKey] || n.querySelector('img')) return;
        const img = el('img');
        img.alt = '';
        img.src = thumbs[n.dataset.thumbKey];
        n.appendChild(img);
      });
    });
  }

  let suggestTimer = 0;

  function onSearchInput(e) {
    const input = e.target;
    if (input instanceof HTMLInputElement && input.closest('.trade-request-window .robux-input-group')) {
      lastRequest = null;
      clearTimeout(suggestTimer);
      suggestTimer = setTimeout(schedule, 250);
      return;
    }
    if (!(input instanceof HTMLInputElement) || !searchOn || !input.closest('.trade-request-window .inventory-search')) return;
    clearTimeout(suggestTimer);
    suggestTimer = setTimeout(() => showSuggest(input), 120);
  }

  function onSearchKey(e) {
    const s = suggest;
    if (!s || e.target !== s.input) return;
    const rows = [...s.pop.children];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      s.at = (s.at + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
      rows.forEach((n, i) => n.classList.toggle('routility-ts-on', i === s.at));
    } else if (e.key === 'Enter' && s.at >= 0) {
      e.preventDefault();
      setSearch(s.input, s.rows[s.at].name);
      closeSuggest();
    } else if (e.key === 'Escape') {
      closeSuggest();
    }
  }

  function onSearchBlur(e) {
    if (suggest && e.target === suggest.input) setTimeout(closeSuggest, 120);
  }

  let sortOn = true;
  let sortKnown = false;
  const sortReady = new Promise((done) => {
    try {
      chrome.storage.local.get('routilitySettings', (st) => {
        sortOn = (st.routilitySettings || {}).tradeSort !== false;
        done();
      });
    } catch {
      done();
    }
  });
  sortReady.then(() => {
    sortKnown = true;
    schedule();
  });

  const sortDirs = new Map();
  const SORT_CHIP = 'bg-shift-300 content-action-utility relative clip group/interactable focus-visible:outline-focus disabled:outline-none cursor-pointer relative flex justify-center items-center radius-circle stroke-none padding-left-medium padding-right-medium height-800 text-label-medium filter-dropdown-chip routility-injected routility-sort-chip';
  const SORT_ITEM = 'relative clip group/interactable focus-visible:outline-focus disabled:outline-none foundation-web-menu-item flex items-center content-default text-truncate-split focus-visible:hover:outline-none cursor-pointer stroke-none bg-none text-align-x-left width-full text-body-medium padding-x-medium padding-y-small gap-x-medium radius-medium';
  const SORTS = [['desc', LT('Highest Value')], ['asc', LT('Lowest Value')]];
  let sortMenu = null;

  function sortLabel(dir) {
    return lt((SORTS.find(x => x[0] === dir) || SORTS[0])[1]);
  }

  function closeSortMenu() {
    if (!sortMenu) return;
    const m = sortMenu;
    sortMenu = null;
    m.pop.remove();
    m.chip.setAttribute('aria-expanded', 'false');
    m.chip.dataset.state = 'closed';
    document.removeEventListener('mousedown', m.outside, true);
    document.removeEventListener('keydown', m.key, true);
    m.untrack();
  }

  function pickSort(chip, dir) {
    const user = chip.dataset.user;
    sortDirs.set(user, dir);
    document.querySelectorAll('.routility-sort-chip').forEach((c) => {
      if (c.dataset.user !== user) return;
      c.dataset.dir = dir;
      c.querySelector('.routility-sort-label').textContent = sortLabel(dir);
    });
    chip.dispatchEvent(new CustomEvent('routility-trade-order', { bubbles: true }));
  }

  function openSortMenu(chip) {
    if (sortMenu && sortMenu.chip === chip) return closeSortMenu();
    closeSortMenu();
    const pop = el('div', 'foundation-web-portal-zindex filter-dropdown-menu routility-injected routility-sort-menu');
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', lt('Sort'));
    pop.dataset.state = 'open';
    const menu = el('div', 'foundation-web-menu bg-surface-100 stroke-standard stroke-default shadow-transient-high radius-large');
    menu.setAttribute('role', 'menu');
    const group = el('div', 'padding-small');
    group.setAttribute('role', 'group');
    const items = SORTS.map(([dir]) => {
      const item = el('button', SORT_ITEM);
      item.type = 'button';
      item.setAttribute('role', 'menuitem');
      const layer = el('div', STATE);
      layer.setAttribute('aria-hidden', 'true');
      const text = el('div', 'grow-1 text-truncate-split flex flex-col gap-y-xsmall');
      text.appendChild(el('span', 'foundation-web-menu-item-title text-no-wrap text-truncate-split content-emphasis', sortLabel(dir)));
      item.append(layer, text);
      if (chip.dataset.dir === dir) {
        const check = el('span', 'grow-0 shrink-0 basis-auto icon icon-filled-check size-[var(--icon-size-small)]');
        check.setAttribute('aria-hidden', 'true');
        item.appendChild(check);
      }
      item.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeSortMenu();
        chip.focus({ preventScroll: true });
        if (chip.dataset.dir !== dir) pickSort(chip, dir);
      });
      group.appendChild(item);
      return item;
    });
    menu.appendChild(group);
    pop.appendChild(menu);
    document.body.appendChild(pop);
    const place = () => {
      const r = chip.getBoundingClientRect();
      pop.style.left = Math.round(r.left) + 'px';
      const h = pop.offsetHeight;
      pop.style.top = Math.round(r.bottom + 8 + h > innerHeight && r.top - 8 - h > 0 ? r.top - 8 - h : r.bottom + 8) + 'px';
    };
    place();
    chip.setAttribute('aria-expanded', 'true');
    chip.dataset.state = 'open';
    const outside = (e) => { if (!pop.contains(e.target) && !chip.contains(e.target)) closeSortMenu(); };
    const key = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSortMenu();
        chip.focus({ preventScroll: true });
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const i = items.indexOf(document.activeElement);
        items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus({ preventScroll: true });
      }
    };
    document.addEventListener('mousedown', outside, true);
    document.addEventListener('keydown', key, true);
    sortMenu = { pop, chip, outside, key, untrack: window.RoUtilityUI.trackPopover(pop, chip, place, closeSortMenu) };
    (items.find((b, i) => SORTS[i][0] === chip.dataset.dir) || items[0]).focus({ preventScroll: true });
  }

  function sortChip(user) {
    const chip = el('button', SORT_CHIP);
    chip.type = 'button';
    chip.dataset.user = user;
    chip.dataset.dir = sortDirs.get(user) || 'desc';
    chip.dataset.state = 'closed';
    chip.setAttribute('aria-haspopup', 'dialog');
    chip.setAttribute('aria-expanded', 'false');
    const layer = el('div', STATE);
    layer.setAttribute('aria-hidden', 'true');
    const label = el('span', 'padding-y-xsmall text-no-wrap text-truncate-end padding-right-small routility-sort-label', sortLabel(chip.dataset.dir));
    const icon = el('span', 'grow-0 shrink-0 basis-auto icon icon-filled-chevron-large-down size-[var(--icon-size-small)]');
    icon.setAttribute('aria-hidden', 'true');
    chip.append(layer, label, icon);
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openSortMenu(chip);
    });
    return chip;
  }

  function ensureSort() {
    if (!sortKnown) return;
    for (const row of document.querySelectorAll('.trade-request-window .trade-inventory-panel .inventory-filter-row')) {
      const has = row.querySelector(':scope > .routility-sort-chip');
      const filter = row.querySelector(':scope > .filter-dropdown-chip:not(.routility-sort-chip)');
      const user = sortOn && filter ? panelUser(row.closest('.trade-inventory-panel')) : '';
      if (!user) {
        has?.remove();
        continue;
      }
      if (has && has.dataset.user === user && has.previousElementSibling === filter) continue;
      has?.remove();
      filter.after(sortChip(user));
    }
  }
  const worthAsked = new Set();

  window.addEventListener('message', async (e) => {
    if (e.source !== window || !e.data || e.data.type !== 'routility-trade-worth') return;
    const { id, items } = e.data;
    if (typeof id !== 'string' || !Array.isArray(items) || worthAsked.has(id)) return;
    worthAsked.add(id);
    const reply = data => window.postMessage(Object.assign({ type: 'routility-trade-worth-done', id }, data), location.origin);
    await sortReady;
    if (!sortOn) return reply({ on: false });
    const keys = items.map(it => (it && typeof it === 'object' ? offerPriceKey(it) : null));
    let got = [];
    for (let tries = 0; tries < 4; tries++) {
      got = keys.some(Boolean) ? await prices(keys) : [];
      if (!got.some(p => p === undefined)) break;
      await new Promise(r => setTimeout(r, 1500));
    }
    reply({ on: true, worth: items.map((it, i) => (got[i] && Number.isFinite(got[i].usd) ? got[i].usd : (Number(it && it.recentAveragePrice) || 0) * robuxRate)) });
  });

  let cleanOn = true;
  let massOn = true;
  let quickOn = true;
  let dreamOn = true;
  let robuxRate = 0.0038;
  chrome.storage.local.get('routilitySettings', (st) => {
    const s = st.routilitySettings || {};
    cleanOn = s.tradeCleanup !== false;
    massOn = s.massSend !== false;
    quickOn = s.quickTrade !== false;
    dreamOn = s.dreamItem !== false;
    robuxRate = window.RoUtilityUI.robuxRate(s);
  });
  chrome.storage.onChanged.addListener((c, area) => {
    if (area !== 'local' || !c.routilitySettings) return;
    const s = c.routilitySettings.newValue || {};
    cleanOn = s.tradeCleanup !== false;
    massOn = s.massSend !== false;
    quickOn = s.quickTrade !== false;
    dreamOn = s.dreamItem !== false;
    robuxRate = window.RoUtilityUI.robuxRate(s);
    ensureTools();
  });

  const BROOM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 3.5 13 10"/><path d="M11.2 9.3l3.5 3.5c.6.6.6 1.4 0 2l-.9.9-5.5-5.5.9-.9c.6-.6 1.4-.6 2 0z"/><path d="M8.3 10.2 4 14.5c1.4 3.2 3.4 5.2 6.5 6.5l4.3-4.3"/><path d="M7.5 17.5l2-2"/></svg>';
  const CLEAN = [
    { type: 'inbound', kind: 'check', title: LT('Check All Inbound'), desc: LT('Rank every inbound trade from best to worst for you') },
    { type: 'inbound', kind: 'overpay', title: LT('Decline Overpays'), desc: LT('Trades where you’d give more value than you get') },
    { type: 'inbound', kind: 'unowned', title: LT('Decline Unowned Items'), desc: LT('Trades with an item either of you no longer owns') },
    { type: 'inbound', kind: 'all', title: LT('Decline All'), desc: LT('Every inbound trade') },
    { type: 'outbound', kind: 'overpay', title: LT('Cancel Overpays'), desc: LT('Trades where you’d give more value than you get') },
    { type: 'outbound', kind: 'unowned', title: LT('Cancel Unowned Items'), desc: LT('Trades with an item either of you no longer owns') },
    { type: 'outbound', kind: 'dropped', title: LT('Cancel Value Drops'), desc: LT('Trades that got worse for you since you sent them') },
    { type: 'outbound', kind: 'old', title: LT('Cancel Old Trades'), desc: LT('Trades you sent more than a day ago') },
    { type: 'outbound', kind: 'all', title: LT('Cancel All'), desc: LT('Every outbound trade') },
  ];
  const CLEAN_ICONS = {
    overpay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/></svg>',
    unowned: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/><path d="M3 3l18 18"/></svg>',
    all: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    dropped: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M3 7v4M3 7h4"/><path d="M15 21l3-3 3 3"/></svg>',
    old: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  };
  let csrf = '';

  const SEND_MANY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10.5 13.5"/><path d="M21 3l-6.5 18-4-7.5L3 9.5z"/><path d="M6.5 16.5 3 20"/><path d="M9 19l-1.5 1.5"/></svg>';
  const QUICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6 1.4 0 2.7.5 3.7 1.3"/><path d="M15 18h6M18.5 15.5 21 18l-2.5 2.5"/></svg>';
  const DOTS = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>';
  const STATE = 'absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)] group-disabled/interactable:bg-none';
  const DREAM_URL = 'https://www.roblox.com/dream-item';
  const MASS_URL = 'https://www.roblox.com/mass-send';

  let pastOn = true;
  chrome.storage.local.get('routilitySettings', (st) => { pastOn = (st.routilitySettings || {}).oldTradeSearch !== false; });

  function openDream(e) {
    if (e && (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1)) window.open(DREAM_URL, '_blank', 'noopener');
    else location.href = DREAM_URL;
  }

  function openMass(e) {
    if (e && (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1)) window.open(MASS_URL, '_blank', 'noopener');
    else location.href = MASS_URL;
  }

  function tools() {
    return [
      quickOn && { key: 'quick', label: lt('Quick Trade'), icon: QUICK, run: () => window.dispatchEvent(new CustomEvent('routility-quick-trade')) },
      massOn && { key: 'mass', label: lt('Mass Send'), icon: SEND_MANY, run: openMass, middle: true },
      dreamOn && { key: 'dream', label: lt('Dream Item'), icon: '<span class="icon icon-regular-hand-two-arrows-horizontal"></span>', run: openDream, middle: true },
      pastOn && { key: 'search', label: lt('Search Old Trades'), icon: '<span class="icon icon-regular-magnifying-glass"></span>', run: () => window.RoUtilityTradeSearch.open() },
      cleanOn && { key: 'clean', label: lt('Clean Up Trades'), icon: BROOM, run: openCleanup },
    ].filter(Boolean);
  }

  function closeTools() {
    document.querySelector('.routility-tools-menu')?.remove();
    document.querySelector('.routility-tools-btn')?.setAttribute('aria-expanded', 'false');
    document.removeEventListener('mousedown', toolsOutside, true);
    document.removeEventListener('keydown', toolsKey, true);
  }

  function toolsOutside(e) {
    if (!e.target.closest('.routility-tools')) closeTools();
  }

  function toolsKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); closeTools(); document.querySelector('.routility-tools-btn')?.focus(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const items = [...document.querySelectorAll('.routility-tools-menu button')];
      if (!items.length) return;
      e.preventDefault();
      const at = items.indexOf(document.activeElement);
      items[(at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
    }
  }

  function openTools(wrap, btn) {
    if (wrap.querySelector('.routility-tools-menu')) return closeTools();
    const menu = el('div', 'foundation-web-menu bg-surface-100 stroke-standard stroke-default shadow-transient-high radius-large padding-small routility-tools-menu');
    menu.setAttribute('role', 'menu');
    for (const t of tools()) {
      const item = el('button', 'relative clip group/interactable focus-visible:outline-focus foundation-web-menu-item flex items-center content-default cursor-pointer stroke-none bg-none text-align-x-left width-full text-body-medium padding-x-medium padding-y-small gap-x-medium radius-medium');
      item.type = 'button';
      item.setAttribute('role', 'menuitem');
      const layer = el('div', STATE);
      layer.setAttribute('aria-hidden', 'true');
      const icon = el('span', 'size-500 content-emphasis routility-tools-icon');
      icon.innerHTML = t.icon;
      item.append(layer, icon, el('span', null, t.label));
      item.addEventListener('click', (e) => { closeTools(); t.run(e); });
      if (t.middle) item.addEventListener('auxclick', (e) => { if (e.button === 1) { closeTools(); t.run(e); } });
      menu.appendChild(item);
    }
    wrap.appendChild(menu);
    btn.setAttribute('aria-expanded', 'true');
    document.addEventListener('mousedown', toolsOutside, true);
    document.addEventListener('keydown', toolsKey, true);
    menu.querySelector('button')?.focus();
  }

  function ensureTools() {
    const actions = document.querySelector('.trades-header .trades-header-actions');
    const list = tools();
    const sig = list.map(t => t.key).join(',');
    const has = actions && actions.querySelector('.routility-tools');
    if (!actions || !list.length) { has?.remove(); return; }
    if (has && has.dataset.sig === sig) return;
    has?.remove();
    const wrap = el('span', 'routility-injected routility-tools');
    wrap.dataset.sig = sig;
    const b = el('button', 'foundation-web-icon-button relative clip group/interactable focus-visible:outline-focus disabled:outline-none cursor-pointer relative flex items-center justify-center padding-none stroke-none select-none size-1000 radius-medium bg-action-link routility-tools-btn');
    b.type = 'button';
    const layer = el('div', STATE);
    layer.setAttribute('aria-hidden', 'true');
    const icon = el('span', 'size-600 content-emphasis routility-clean-icon');
    const one = list.length === 1 ? list[0] : null;
    icon.innerHTML = one ? one.icon : DOTS;
    const label = one ? one.label : lt('Trade Tools');
    b.setAttribute('aria-label', label);
    b.dataset.rtTip = label;
    if (!one) {
      b.setAttribute('aria-haspopup', 'menu');
      b.setAttribute('aria-expanded', 'false');
    }
    b.append(layer, icon);
    b.addEventListener('click', (e) => { if (one) one.run(e); else openTools(wrap, b); });
    if (one && one.middle) b.addEventListener('auxclick', (e) => { if (e.button === 1) one.run(e); });
    wrap.appendChild(b);
    actions.prepend(wrap);
  }

  async function listAll(type) {
    const out = [];
    let cursor = '';
    for (let page = 0; page < 30; page++) {
      const d = await robloxJson(`https://trades.roblox.com/v1/trades/${type}?sortOrder=Desc&limit=100&cursor=${encodeURIComponent(cursor)}`);
      if (!d || !Array.isArray(d.data)) return page ? out : null;
      for (const t of d.data) out.push({ id: String(t.id), name: t.user?.displayName || t.user?.name || '', user: t.user?.name || '', userId: t.user?.id, created: Date.parse(t.created) || 0 });
      cursor = d.nextPageCursor || '';
      if (!cursor) break;
    }
    return out;
  }

  async function offerValue(offer) {
    const items = offer.items || [];
    const keys = items.map(offerPriceKey);
    const got = keys.some(Boolean) ? await prices(keys) : [];
    if (got.some(p => p === undefined)) return null;
    let guessed = 0;
    let usd = (Number(offer.robux) || 0) * robuxRate;
    items.forEach((it, i) => {
      const p = got[i];
      const priced = !!p && Number.isFinite(p.usd);
      if (!priced) guessed++;
      usd += priced ? p.usd : (Number(it.recentAveragePrice) || 0) * robuxRate;
    });
    return { usd, guessed };
  }

  const histories = new Map();

  function history(id) {
    if (!histories.has(id)) histories.set(id, window.RoUtilityUI.request({ type: 'getHistory', id }, r => !!(r && 'points' in r)).then(r => (r && r.points) || []).catch(() => []));
    return histories.get(id);
  }

  async function offerThenNow(offer, at) {
    const items = offer.items || [];
    const keys = items.map(offerPriceKey);
    const got = keys.some(Boolean) ? await prices(keys) : [];
    if (got.some(p => p === undefined)) return null;
    const robux = (Number(offer.robux) || 0) * robuxRate;
    let now = robux;
    let then = robux;
    await Promise.all(items.map(async (it, i) => {
      const p = got[i];
      const cur = p && Number.isFinite(p.usd) ? p.usd : (Number(it.recentAveragePrice) || 0) * robuxRate;
      now += cur;
      let past = cur;
      const k = keys[i];
      if (k && k.startsWith('id:')) {
        const pts = await history(k.slice(3));
        const before = pts.filter(x => x.ts * 1000 <= at).sort((a, b) => a.ts - b.ts).pop();
        if (before && before.usd > 0) past = before.usd;
      }
      then += past;
    }));
    return { now, then };
  }

  async function offerStats(offer) {
    const items = offer.items || [];
    const keys = items.map(offerPriceKey);
    const got = keys.some(Boolean) ? await prices(keys) : [];
    if (got.some(p => p === undefined)) return null;
    const robux = Number(offer.robux) || 0;
    const out = { value: afterFee(robux), usd: robux * robuxRate, rap: 0, count: items.length, projected: [], weak: [] };
    items.forEach((it, i) => {
      const p = got[i];
      const rap = Number(it.recentAveragePrice) || (p && Number(p.rap)) || 0;
      out.value += (p && itemValue(p)) || rap;
      out.usd += p && Number.isFinite(p.usd) ? p.usd : rap * robuxRate;
      out.rap += rap;
      const name = it.name || (p && p.name) || '';
      const f = p || (keys[i] && window.RoUtilityUI.flagNow(keys[i]));
      if (f && f.projected) out.projected.push(name);
      if (f && /^(Low|Very Low)$/i.test(String(f.demand || ''))) out.weak.push(name);
    });
    return out;
  }

  const VERDICTS = [
    [0.1, 'great', LT('Great, you win by a lot')],
    [0.03, 'good', LT('Good, you come out ahead')],
    [-0.03, 'fair', LT('Fair, the values are close')],
    [-0.1, 'meh', LT('Slight loss')],
    [-Infinity, 'bad', LT('Overpay, you’d lose value')],
  ];

  function verdict(give, get) {
    const big = Math.max(give.value, get.value, 1);
    let rel = (get.value - give.value) / big;
    if (get.projected.length) rel -= 0.05;
    const v = VERDICTS.find(([min]) => rel >= min);
    const notes = [];
    if (get.projected.length) notes.push(lt('You’d get a projected item: {items}', { items: get.projected.join(', ') }));
    if (get.weak.length) notes.push(lt('Low demand, harder to trade later: {items}', { items: get.weak.join(', ') }));
    if (get.count && give.count && get.count < give.count && get.value >= give.value * 0.97) notes.push(lt('Upgrade, fewer items for the same value or more'));
    if (get.count > give.count && give.count && get.value <= give.value * 1.03) notes.push(lt('Downgrade, more items for the same value or less'));
    return { score: rel, tier: v[1], text: lt(v[2]), notes };
  }

  async function judge(entry, kind) {
    if (kind === 'all') return { hit: true };
    if (kind === 'old') return { hit: entry.created > 0 && Date.now() - entry.created > 86400000, age: entry.created };
    const d = await rawDetail(entry.id);
    if (!d || !d.participantAOffer || !d.participantBOffer) return { hit: false, failed: true };
    const me = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    const [mine, theirs] = String(d.participantBOffer.user?.id) === me ? [d.participantBOffer, d.participantAOffer] : [d.participantAOffer, d.participantBOffer];
    if (kind === 'dropped') {
      const at = entry.created || Date.parse(d.created) || 0;
      if (!at) return { hit: false };
      const [give, get] = await Promise.all([offerThenNow(mine, at), offerThenNow(theirs, at)]);
      if (!give || !get) return { hit: false, failed: true };
      const drop = (get.then - give.then) - (get.now - give.now);
      return { hit: drop >= 0.5 && drop >= 0.03 * Math.max(give.now, get.now), drop };
    }
    if (kind === 'check') {
      const [give, get] = await Promise.all([offerStats(mine), offerStats(theirs)]);
      if (!give || !get) return { hit: false, failed: true };
      return { hit: true, give, get, ...verdict(give, get) };
    }
    if (kind === 'overpay') {
      const [give, get] = await Promise.all([offerValue(mine), offerValue(theirs)]);
      if (!give || !get) return { hit: false, failed: true };
      return { hit: give.usd > get.usd * 1.005 && give.usd - get.usd >= 0.01, give: give.usd, get: get.usd, guess: give.guessed + get.guessed > 0 };
    }
    const [a, b] = await Promise.all([missingFor(mine), missingFor(theirs)]);
    const lost = [...a, ...b].map(m => m.name).filter(Boolean);
    return { hit: lost.length > 0, lost };
  }

  async function declineTrade(id) {
    for (let i = 0; i < 6; i++) {
      try {
        const r = await fetch(`https://trades.roblox.com/v1/trades/${id}/decline`, { method: 'POST', credentials: 'include', headers: csrf ? { 'x-csrf-token': csrf } : {} });
        if (r.status === 403 && r.headers.get('x-csrf-token')) { csrf = r.headers.get('x-csrf-token'); continue; }
        if (r.status === 429) {
          const wait = Number(r.headers.get('Retry-After'));
          await new Promise(res => setTimeout(res, Number.isFinite(wait) && wait > 0 ? wait * 1000 : 5000 * (i + 1)));
          continue;
        }
        return r.ok;
      } catch {
        await new Promise(res => setTimeout(res, 1500));
      }
    }
    return false;
  }

  function openCleanup() {
    document.querySelector('.routility-clean-backdrop')?.remove();
    const backdrop = el('div', 'routility-modal-backdrop routility-injected routility-clean-backdrop');
    const modal = el('div', 'routility-modal routility-clean-modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    const head = el('div', 'routility-modal-head');
    const titleBox = el('div', 'routility-clean-titlebox');
    const title = el('h2', 'routility-modal-title', lt('Clean Up Trades'));
    const sub = el('span', 'text-body-medium content-muted', lt('Decline or cancel a batch of trades at once.'));
    titleBox.append(title, sub);
    const close = el('button', 'routility-modal-icon routility-modal-close');
    close.type = 'button';
    close.setAttribute('aria-label', lt('Close'));
    close.appendChild(el('span', 'icon icon-regular-x'));
    head.append(titleBox, close);
    const body = el('div', 'routility-modal-body routility-clean-body');
    const foot = el('div', 'routility-clean-foot');
    modal.append(head, body, foot);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    document.documentElement.classList.add('routility-modal-open');
    let job = null;
    let declining = false;
    let changed = false;
    const stopJob = () => {
      if (job) job.stop = true;
      job = null;
    };
    const shut = () => {
      stopJob();
      backdrop.remove();
      document.documentElement.classList.remove('routility-modal-open');
      document.removeEventListener('keydown', onKey, true);
      if (changed && !declining) location.reload();
    };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } };
    document.addEventListener('keydown', onKey, true);
    close.addEventListener('click', shut);
    backdrop.addEventListener('mousedown', (e) => { if (e.target === backdrop) shut(); });

    const lists = { inbound: listAll('inbound'), outbound: listAll('outbound') };
    const btn = (text, cls, onClick) => {
      const b = el('button', cls, text);
      b.type = 'button';
      b.addEventListener('click', onClick);
      return b;
    };

    function menu() {
      title.textContent = lt('Clean Up Trades');
      sub.textContent = lt('Decline or cancel a batch of trades at once.');
      body.textContent = '';
      foot.textContent = '';
      foot.hidden = true;
      for (const type of ['inbound', 'outbound']) {
        const sec = el('section', 'routility-clean-section');
        const h = el('div', 'routility-clean-section-head');
        const count = el('span', 'text-caption-medium content-muted routility-clean-count');
        count.appendChild(el('span', 'routility-clean-count-sk'));
        h.append(el('span', 'text-label-large content-emphasis', type === 'inbound' ? lt('Inbound') : lt('Outbound')), count);
        sec.appendChild(h);
        const rows = [];
        for (const a of CLEAN.filter(x => x.type === type)) {
          const row = el('button', 'routility-clean-row');
          row.type = 'button';
          const tile = el('span', 'routility-clean-tile' + (a.kind === 'all' ? ' routility-clean-tile-alert' : ''));
          const glyph = el('span', 'routility-clean-glyph');
          if (CLEAN_ICONS[a.kind]) glyph.innerHTML = CLEAN_ICONS[a.kind];
          else glyph.appendChild(el('span', 'icon icon-regular-magnifying-glass size-500'));
          tile.appendChild(glyph);
          const txt = el('span', 'routility-clean-row-text');
          txt.append(el('span', 'text-label-medium content-emphasis', lt(a.title)), el('span', 'text-caption-medium content-muted', lt(a.desc)));
          row.append(tile, txt, el('span', 'icon icon-regular-chevron-large-right size-400 content-muted'));
          row.addEventListener('click', () => run(a));
          rows.push(row);
          sec.appendChild(row);
        }
        lists[type].then(l => {
          count.textContent = l ? ltn(l.length, '{n} trade', '{n} trades', { n: formatNumber(l.length) }) : lt('Couldn’t load');
          if (!l || !l.length) rows.forEach(r => { r.disabled = true; });
        });
        body.appendChild(sec);
      }
    }

    async function run(a) {
      const verb = a.type === 'inbound' ? 'Decline' : 'Cancel';
      title.textContent = lt(a.title);
      sub.textContent = lt(a.desc) + '.';
      body.textContent = '';
      foot.textContent = '';
      foot.hidden = false;
      const status = el('div', 'text-body-medium content-default routility-clean-status', lt('Loading your trades'));
      const bar = el('div', 'routility-clean-bar');
      const fill = el('span');
      bar.appendChild(fill);
      body.append(status, bar);
      const back = btn(lt('Back'), 'btn-secondary-md btn-min-width', () => {
        if (declining) return;
        stopJob();
        menu();
      });
      foot.appendChild(back);
      const me = { stop: false };
      job = me;
      const list = await lists[a.type];
      if (me.stop) return;
      if (!list) { job = null; status.textContent = lt('Roblox didn’t send your trades. Try again in a moment.'); bar.remove(); return; }
      const hits = [];
      let failed = 0;
      let done = 0;
      const queue = list.slice();
      const progress = () => {
        status.textContent = lt('Checking trades, {done} of {total}', { done: formatNumber(done), total: formatNumber(list.length) });
        fill.style.width = (done / Math.max(1, list.length)) * 100 + '%';
      };
      const cool = async () => {
        while (!me.stop && Date.now() < robloxCooldown) {
          status.textContent = lt('Roblox asked us to slow down, {done} of {total} checked, going again in {s}s', { done: formatNumber(done), total: formatNumber(list.length), s: Math.ceil((robloxCooldown - Date.now()) / 1000) });
          await new Promise(res => setTimeout(res, 1000));
        }
        if (!me.stop) progress();
      };
      const worker = async () => {
        while (queue.length && !me.stop) {
          if (Date.now() < robloxCooldown) await cool();
          if (me.stop) return;
          const t = queue.shift();
          if (!t) return;
          const r = await judge(t, a.kind);
          if (me.stop) return;
          if (r.failed && (t.tries = (t.tries || 0) + 1) < 4) {
            queue.push(t);
            if (Date.now() >= robloxCooldown) await new Promise(res => setTimeout(res, 1500 * t.tries));
            continue;
          }
          if (r.failed) failed++;
          if (r.hit) hits.push({ ...t, ...r });
          done++;
          progress();
        }
      };
      await Promise.all([worker(), worker(), worker()]);
      if (me.stop) return;
      job = null;
      bar.remove();
      hits.sort((x, y) => list.indexOf(list.find(t => t.id === x.id)) - list.indexOf(list.find(t => t.id === y.id)));
      if (!hits.length) {
        const inbound = a.type === 'inbound';
        const total = { n: formatNumber(list.length) };
        const skipped = failed ? ' ' + ltn(failed, '{n} couldn’t be checked.', '{n} couldn’t be checked.', { n: formatNumber(failed) }) : '';
        status.textContent = a.kind === 'all' || a.kind === 'check'
          ? (inbound ? lt('You have no inbound trades.') : lt('You have no outbound trades.'))
          : (list.length === 1
            ? (inbound ? lt('Your inbound trade doesn’t match.') : lt('Your outbound trade doesn’t match.'))
            : (inbound ? ltn(list.length, 'None of your {n} inbound trades match.', 'None of your {n} inbound trades match.', total) : ltn(list.length, 'None of your {n} outbound trades match.', 'None of your {n} outbound trades match.', total))) + skipped;
        return;
      }
      let checkUl = null;
      if (a.kind === 'check') {
        hits.sort((x, y) => y.score - x.score);
        const signed = (n, fmt) => (n < 0 ? '− ' : '+ ') + fmt(Math.abs(n));
        const best = hits[0];
        const bad = hits.filter(h => h.tier === 'bad');
        const good = hits.filter(h => h.tier === 'great' || h.tier === 'good');
        const skipped = failed ? ' ' + ltn(failed, '{n} couldn’t be checked.', '{n} couldn’t be checked.', { n: formatNumber(failed) }) : '';
        status.textContent = (good.length
          ? lt('Best trade: {name}, {gain} Value.', { name: best.name || '@' + best.user, gain: signed(Math.round(best.get.value - best.give.value), formatNumber) })
          : lt('None of these trades come out ahead for you.'))
          + ' ' + ltn(hits.length, '{good} good, {bad} overpay, out of {n} trade.', '{good} good, {bad} overpays, out of {n} trades.', { good: formatNumber(good.length), bad: formatNumber(bad.length), n: formatNumber(hits.length) })
          + skipped;
        checkUl = el('ul', 'routility-clean-list routility-check-list');
        for (const h of hits) {
          const li = el('li', 'routility-clean-item routility-check-item routility-check-' + h.tier);
          li.dataset.id = h.id;
          const names = el('span', 'routility-clean-item-names');
          names.append(el('span', 'text-label-medium content-emphasis text-truncate-end', h.name), el('span', 'text-caption-medium content-muted text-truncate-end', h.user ? '@' + h.user : ''));
          const right = el('span', 'routility-check-right');
          right.append(el('span', 'text-label-medium routility-check-verdict', h.text), el('span', 'text-caption-medium content-muted', lt('{value} Value, {price}', { value: signed(Math.round(h.get.value - h.give.value), formatNumber), price: signed(h.get.usd - h.give.usd, formatUSD) })));
          li.append(names, right);
          if (h.notes.length) li.appendChild(el('div', 'text-caption-medium content-muted routility-check-notes', h.notes.join('. ') + '.'));
          checkUl.appendChild(li);
        }
        body.appendChild(checkUl);
        hits.splice(0, hits.length, ...bad);
        if (!hits.length) return;
      }
      const matchVars = { hits: formatNumber(hits.length), n: formatNumber(list.length) };
      if (!checkUl) status.textContent = (a.type === 'inbound'
        ? ltn(list.length, '{hits} of {n} inbound trade matches.', '{hits} of {n} inbound trades match.', matchVars)
        : ltn(list.length, '{hits} of {n} outbound trade matches.', '{hits} of {n} outbound trades match.', matchVars))
        + (failed ? ' ' + ltn(failed, '{n} couldn’t be checked.', '{n} couldn’t be checked.', { n: formatNumber(failed) }) : '');
      const ul = checkUl || el('ul', 'routility-clean-list');
      const picked = new Set(hits.filter(h => !h.guess).map(h => h.id));
      let paintGo = () => {};
      for (const h of checkUl ? [] : hits) {
        const li = el('li', 'routility-clean-item');
        li.dataset.id = h.id;
        const tick = el('input', 'routility-cm-check routility-clean-tick');
        tick.type = 'checkbox';
        tick.checked = !h.guess;
        li.classList.toggle('routility-clean-skip', !!h.guess);
        tick.setAttribute('aria-label', lt('Select {name}', { name: h.name }));
        tick.addEventListener('change', () => {
          if (tick.checked) picked.add(h.id);
          else picked.delete(h.id);
          li.classList.toggle('routility-clean-skip', !tick.checked);
          paintGo();
        });
        li.addEventListener('click', (e) => {
          if (e.target === tick || declining || tick.disabled) return;
          tick.checked = !tick.checked;
          tick.dispatchEvent(new Event('change'));
        });
        li.appendChild(tick);
        const names = el('span', 'routility-clean-item-names');
        names.append(el('span', 'text-label-medium content-emphasis text-truncate-end', h.name), el('span', 'text-caption-medium content-muted text-truncate-end', h.user ? '@' + h.user : ''));
        let info = '';
        if (a.kind === 'overpay') info = lt('{give} vs {get}', { give: formatUSD(h.give), get: formatUSD(h.get) });
        if (a.kind === 'unowned') info = h.lost.join(', ');
        if (a.kind === 'dropped') info = lt('{drop} worse since you sent it', { drop: formatUSD(h.drop) });
        if (a.kind === 'old') info = lt('Sent {when}', { when: relative(Date.now() - h.age) });
        const infoEl = el('span', 'text-caption-medium content-default routility-clean-item-info' + (a.kind === 'overpay' || a.kind === 'dropped' ? ' routility-clean-loss' : ''), (h.guess ? '≈ ' : '') + info);
        if (h.guess) infoEl.dataset.rtTip = lt('Some items have no price, so this uses their RAP');
        li.append(names, infoEl);
        ul.appendChild(li);
      }
      if (!checkUl) body.appendChild(ul);
      const goLabel = (n) => {
        const count = { n: formatNumber(n) };
        return a.kind === 'check' ? ltn(n, 'Decline {n} Overpay', 'Decline {n} Overpays', count) : verb === 'Decline' ? ltn(n, 'Decline {n} Trade', 'Decline {n} Trades', count) : ltn(n, 'Cancel {n} Trade', 'Cancel {n} Trades', count);
      };
      const ticks = () => [...ul.querySelectorAll('.routility-clean-tick')];
      const go = btn(goLabel(hits.length), 'btn-alert-md btn-min-width routility-clean-go', async () => {
        const todo = hits.filter(h => picked.has(h.id));
        if (!todo.length) return;
        const run = { stop: false };
        job = run;
        declining = true;
        go.disabled = true;
        back.disabled = true;
        all?.remove();
        for (const t of ticks()) t.disabled = true;
        let ok = 0;
        let i = 0;
        for (const h of todo) {
          if (run.stop) break;
          i++;
          const step = { i: formatNumber(i), total: formatNumber(todo.length) };
          go.textContent = verb === 'Decline' ? lt('Declining {i} of {total}', step) : lt('Canceling {i} of {total}', step);
          const li = ul.querySelector(`[data-id="${h.id}"]`);
          li?.classList.add('routility-clean-working');
          const done = await declineTrade(h.id);
          li?.classList.remove('routility-clean-working');
          li?.classList.add(done ? 'routility-clean-done' : 'routility-clean-failed');
          if (done) { ok++; changed = true; }
          await new Promise(res => setTimeout(res, 350));
        }
        declining = false;
        if (run.stop) {
          if (changed) location.reload();
          return;
        }
        job = null;
        lists[a.type] = listAll(a.type);
        const result = { ok: formatNumber(ok), n: formatNumber(todo.length) };
        status.textContent = (verb === 'Decline'
          ? ltn(todo.length, 'Declined {ok} of {n} trade.', 'Declined {ok} of {n} trades.', result)
          : ltn(todo.length, 'Canceled {ok} of {n} trade.', 'Canceled {ok} of {n} trades.', result))
          + (ok < todo.length ? ' ' + lt('Roblox refused the rest, try them again in a minute.') : '');
        go.remove();
        back.disabled = false;
        foot.appendChild(btn(lt('Done'), 'btn-primary-md btn-min-width', shut));
      });
      const all = checkUl || hits.length < 2 ? null : btn(lt('Clear'), 'btn-control-md routility-clean-all', () => {
        const on = picked.size < hits.length;
        for (const t of ticks()) {
          if (t.checked === on) continue;
          t.checked = on;
          t.dispatchEvent(new Event('change'));
        }
      });
      paintGo = () => {
        go.textContent = goLabel(picked.size);
        go.disabled = !picked.size;
        if (all) all.textContent = picked.size < hits.length ? lt('Select All') : lt('Clear');
      };
      if (all) foot.appendChild(all);
      foot.appendChild(go);
      paintGo();
    }

    menu();
  }

  function scan() {
    ensureTools();
    ensureSort();
    ensureProof();
    ensureAnalyze();
    scanRows();
    scanOffers();
    checkOwnership();
    ensureAllowance();
    ensureFilter();
    if (filterQuery) {
      const rows = document.querySelectorAll('.trade-row').length;
      if (currentTradeType() !== filterType || (rows !== lastFilterRows && !filterBusy)) {
        lastFilterRows = rows;
        applyFilter();
      }
    }
  }

  window.addEventListener('routility-prices-updated', async (e) => {
    const changed = (e.detail && e.detail.changed) || {};
    catalog = null;
    catalogList = null;
    histories.clear();
    pillRound++;
    if (observer) schedule();
    if (!Object.keys(changed).length) return;
    const offers = () => [...document.querySelectorAll('.trade-list-detail-offer, .trade-request-window-offer')];
    const spots = (offer) => [
      ...offerCards(offer).flatMap((card, j) => [['u' + j, card.querySelector('.routility-card-usd'), changed[cardKey(card)]], ['w' + j, card.querySelector('.routility-card-worth'), changed[cardKey(card)]]]),
      ['tu', offer.querySelector('.routility-trade-usd .routility-usd-total') || offer.querySelector('.routility-trade-usd'), 0],
      ['tv', offer.querySelector('.routility-trade-val .routility-val') || offer.querySelector('.routility-trade-val'), 0],
    ];
    const before = offers().map(o => new Map(spots(o).map(([k, n]) => [k, n ? n.textContent : null])));
    await scanOffers();
    const flash = window.RoUtilityUI.flash;
    offers().forEach((offer, i) => {
      const was = before[i];
      if (!was) return;
      let sum = 0;
      const list = spots(offer);
      for (const [k, n, dir] of list) if (dir && n && was.get(k) !== n.textContent) { flash(n, dir); sum += dir; }
      for (const [k, n] of list) if (k[0] === 't' && n && was.get(k) !== n.textContent) flash(n, sum || 1);
    });
  });

  let lastFilterRows = 0;
  let proofOn = true;
  let analyzeOn = true;
  chrome.storage.local.get('routilitySettings', (st) => {
    proofOn = (st.routilitySettings || {}).tradeProof !== false;
    analyzeOn = (st.routilitySettings || {}).tradeAnalyze !== false;
    allowanceOn = (st.routilitySettings || {}).tradeAllowance !== false;
  });

  let allowanceOn = true;

  let allowance = null;
  let allowanceAt = 0;

  function allowanceText(a) {
    if (!a) return null;
    if (a.canTrade === false) return { text: lt('You can’t trade right now'), tip: lt('Roblox says your account can’t trade: {reason}', { reason: String(a.tradeEligibility || '').replace(/([a-z])([A-Z])/g, '$1 $2') }), tone: 'alert' };
    const f = a.freeTradesAllowance;
    if (!f || !(Number(f.limit) > 0)) return null;
    if (Number(f.remaining) < 0) return { text: lt('Unlimited'), tip: lt('Unlimited trades') + '. ' + lt('Included with Roblox Plus or Premium'), tone: 'plus' };
    const now = new Date();
    const reset = new Date(now.getFullYear(), now.getMonth() + 1, 1).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    return { text: lt('{left} of {limit} free trades left this month', { left: Math.max(0, Number(f.remaining)), limit: f.limit }), tip: lt('Resets {date}', { date: reset }), tone: Number(f.remaining) > 0 ? '' : 'alert' };
  }

  async function ensureAllowance() {
    const header = document.querySelector('.trades-header');
    if (!allowanceOn) document.documentElement.classList.remove('routility-trade-allow-wait');
    if (!allowanceOn || !header) return;
    if (!allowance || Date.now() - allowanceAt > 60000) {
      allowanceAt = Date.now();
      allowance = robloxJson('https://trades.roblox.com/v2/users/me/can-trade');
    }
    const v = allowanceText(await allowance);
    document.documentElement.classList.remove('routility-trade-allow-wait');
    let line = document.querySelector('.routility-trade-allowance');
    if (!v) {
      line?.remove();
      return;
    }
    const key = v.text + '|' + v.tone;
    if (line && line.dataset.key === key && line.previousElementSibling === header) return;
    line?.remove();
    line = el('div', 'routility-injected routility-trade-allowance text-body-small' + (v.tone ? ' routility-trade-allowance-' + v.tone : ''));
    line.dataset.key = key;
    const main = el('span', 'routility-trade-allowance-main');
    main.dataset.rtTip = v.tip;
    main.append(el('span', 'routility-trade-allowance-dot'), el('span', null, v.text));
    line.appendChild(main);
    header.after(line);
  }

  function ensureAnalyze() {
    const h2 = document.querySelector('.trades-list-detail > div > h2');
    if (!analyzeOn || !h2 || !document.querySelector('.trade-list-detail-offer') || !window.RoUtilityItemTrades) {
      document.querySelectorAll('.routility-analyze-btn').forEach(n => n.remove());
      return;
    }
    const row = !document.querySelector('.ropro-quick-decline, .ropro-quick-cancel') && document.querySelector('.trades-list-detail .trade-buttons');
    const ref = row && [...row.querySelectorAll(':scope > button')].filter(x => !x.classList.contains('routility-injected')).pop();
    const home = ref ? row : h2;
    const existing = document.querySelector('.routility-analyze-btn');
    if (existing && existing.parentElement === home) return;
    existing?.remove();
    const b = ref ? actionClone(ref, lt('Analyze')) : proofButtonEl(lt('Analyze'));
    b.classList.add('routility-injected', 'routility-analyze-btn');
    b.dataset.rtTip = lt('See how this trade stacks up, and how each item has been traded lately');
    b.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const job = (async () => {
        const id = await selectedTradeId();
        const [d, map] = id ? await Promise.all([rawDetail(id), catalogMap()]) : [];
        return d && d.participantAOffer && d.participantBOffer ? { d, map } : null;
      })();
      window.RoUtilityItemTrades.open(job.then((x) => {
        if (!x) return [];
        const { d, map } = x;
        const seen = new Set();
        const items = [];
        for (const offer of [d.participantAOffer, d.participantBOffer]) {
          for (const it of offer.items || []) {
            const k = offerItemKey(it);
            if (k.bundle || !k.targetId || seen.has(k.targetId)) continue;
            seen.add(k.targetId);
            const c = map && (map.lookup ? map.lookup(k) : map.get(k.targetId));
            items.push({ id: k.targetId, name: it.itemName || (c && c.name) || '', thumb: (c && c.thumb) || '' });
          }
        }
        return items;
      }), '7d', 0, 'confirmed', { title: lt('Trade Analysis'), overview: box => analysisView(box, job.then(analysisData)) });
    });
    if (ref) {
      b.classList.add('routility-action-inline');
      const proofIn = row.querySelector(':scope > .routility-proof-btn');
      if (proofIn) proofIn.before(b);
      else row.appendChild(b);
      return;
    }
    const proof = h2.querySelector('.routility-proof-btn');
    if (proof) proof.before(b);
    else h2.appendChild(b);
  }

  const DEMAND_SCORE = { 'Very High': 1, High: 0.8, Normal: 0.6, Low: 0.3, 'Very Low': 0.1 };

  function change30(points) {
    const pts = (points || []).filter(p => p.usd > 0).sort((a, b) => a.ts - b.ts);
    if (pts.length < 2) return null;
    const last = pts[pts.length - 1];
    const cut = last.ts - 30 * 86400;
    let from = pts[0];
    for (const p of pts) {
      if (p.ts <= cut) from = p;
      else break;
    }
    return from.ts <= cut + 3 * 86400 ? (last.usd - from.usd) / from.usd * 100 : null;
  }

  async function analysisData(job) {
    if (!job) return null;
    const { d, map } = job;
    const me = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    const [mine, theirs] = String(d.participantBOffer.user?.id) === me ? [d.participantBOffer, d.participantAOffer] : [d.participantAOffer, d.participantBOffer];
    const side = (offer) => {
      const items = (offer.items || []).map((it) => {
        const k = offerItemKey(it);
        const c = map && (map.lookup ? map.lookup(k) : map.get(k.targetId));
        const rap = Number(it.recentAveragePrice) || (c && Number(c.rap)) || 0;
        const valued = c ? itemValue(c) : 0;
        return {
          id: k.bundle ? '' : k.targetId,
          bundle: k.bundle ? k.targetId : '',
          name: it.itemName || (c && c.name) || '',
          thumb: (c && c.thumb) || '',
          value: valued || rap,
          valued: valued > 0,
          usd: c && c.usd > 0 ? c.usd : rap * robuxRate,
          rap,
          demand: (c && c.demand) || '',
          projected: !!(c && c.projected),
          hoarded: !!(c && c.hoarded),
          change: null,
        };
      });
      const robux = Number(offer.robux) || 0;
      const sum = key => items.reduce((n, i) => n + (i[key] || 0), 0);
      return { items, robux, value: sum('value') + afterFee(robux), usd: sum('usd') + robux * robuxRate, rap: sum('rap') };
    };
    const give = side(mine);
    const get = side(theirs);
    await Promise.all([...give.items, ...get.items].filter(i => i.id).map(async (i) => { i.change = change30(await history(i.id)); }));
    return { give, get };
  }

  function demandOf(items) {
    const rated = items.filter(i => DEMAND_SCORE[i.demand] !== undefined);
    if (!rated.length) return null;
    const weight = rated.reduce((n, i) => n + Math.max(i.value, 1), 0);
    const score = rated.reduce((n, i) => n + DEMAND_SCORE[i.demand] * Math.max(i.value, 1), 0) / weight;
    return { score, word: score >= 0.9 ? 'Very High' : score >= 0.7 ? 'High' : score >= 0.45 ? 'Normal' : score >= 0.2 ? 'Low' : 'Very Low' };
  }

  function tradeReasons(give, get) {
    const out = [];
    const pct = n => (Math.round(Math.abs(n) * 10) / 10) + '%';
    const gap = get.value - give.value;
    const big = Math.max(give.value, get.value, 1);
    if (give.items.length && get.items.length) {
      if (get.items.length < give.items.length && get.value >= give.value * 0.97) out.push(['good', lt('Upgrade, fewer items for the same value or more')]);
      if (get.items.length > give.items.length && get.value <= give.value * 1.03) out.push(['watch', lt('Downgrade, more items for the same value or less')]);
    }
    const rapGap = get.rap - give.rap;
    if (Math.abs(gap) >= 1 && rapGap && Math.sign(rapGap) !== Math.sign(gap) && Math.abs(rapGap) / Math.max(give.rap, get.rap, 1) >= 0.1) {
      out.push(['watch', rapGap > 0 ? lt('RAP points the other way: you get {n} more RAP.', { n: formatNumber(Math.abs(rapGap)) }) : lt('RAP points the other way: you give {n} more RAP.', { n: formatNumber(Math.abs(rapGap)) })]);
    }
    const dg = demandOf(give.items);
    const dt = demandOf(get.items);
    if (dg && dt && Math.abs(dt.score - dg.score) >= 0.2) {
      out.push(dt.score > dg.score
        ? ['good', lt('What you get is easier to trade later ({get} demand vs {give}).', { get: lt(dt.word), give: lt(dg.word) })]
        : ['bad', lt('What you get is harder to trade later ({get} demand vs {give}).', { get: lt(dt.word), give: lt(dg.word) })]);
    } else if (dt && dt.score < 0.2) {
      out.push(['watch', lt('What you get has {demand} demand, so it can be slow to trade away.', { demand: lt(dt.word) })]);
    } else if (dt && dt.score >= 0.7) {
      out.push(['good', lt('What you get has {demand} demand, so it should be easy to trade later.', { demand: lt(dt.word) })]);
    }
    const moved = (items, up) => {
      const hits = [...new Map(items.filter(i => i.change !== null && (up ? i.change >= 8 : i.change <= -8)).map(i => [i.name, i])).values()];
      return hits.length > 1 ? hits.map(i => i.name.trim() + ' ' + pct(i.change)).join(', ') : '';
    };
    const getUp = moved(get.items, true);
    const getDown = moved(get.items, false);
    const giveUp = moved(give.items, true);
    const giveDown = moved(give.items, false);
    if (getUp) out.push(['good', lt('Items you get are up over 30 days: {list}.', { list: getUp })]);
    if (getDown) out.push(['bad', lt('Items you get are down over 30 days: {list}.', { list: getDown })]);
    if (giveUp) out.push(['watch', lt('Items you give are up over 30 days: {list}. Make sure you aren’t selling them cheap.', { list: giveUp })]);
    if (giveDown) out.push(['good', lt('Items you give are down over 30 days: {list}.', { list: giveDown })]);
    const seen = new Set();
    for (const i of get.items) {
      if (seen.has('g' + i.name)) continue;
      seen.add('g' + i.name);
      if (i.projected) out.push(['bad', lt('{name} is projected: its RAP looks inflated and the price can fall.', { name: i.name })]);
      if (i.hoarded) out.push(['watch', lt('{name} is hoarded: a few owners hold most copies, so its price can swing.', { name: i.name })]);
      if (i.change !== null && Math.abs(i.change) >= 8 && !(i.change > 0 ? getUp : getDown)) out.push(i.change > 0 ? ['good', lt('{name} is up {pct} over 30 days.', { name: i.name, pct: pct(i.change) })] : ['bad', lt('{name} is down {pct} over 30 days.', { name: i.name, pct: pct(i.change) })]);
    }
    for (const i of give.items) {
      if (seen.has('y' + i.name)) continue;
      seen.add('y' + i.name);
      if (i.projected) out.push(['watch', lt('{name} is projected on your side. Its RAP looks inflated, so they may push back.', { name: i.name })]);
      if (i.change !== null && Math.abs(i.change) >= 8 && !(i.change > 0 ? giveUp : giveDown)) out.push(i.change > 0 ? ['watch', lt('Your {name} is up {pct} over 30 days, so make sure you aren’t selling it cheap.', { name: i.name, pct: pct(i.change) })] : ['good', lt('Your {name} is down {pct} over 30 days.', { name: i.name, pct: pct(i.change) })]);
    }
    if (get.robux > 0) out.push(['watch', lt('Roblox keeps 30% of Robux in trades: their {robux} reaches you as {after}.', { robux: formatNumber(get.robux), after: formatNumber(afterFee(get.robux)) })]);
    if (give.robux > 0) out.push(['watch', lt('Roblox keeps 30% of the {robux} Robux you add, so they get {after}.', { robux: formatNumber(give.robux), after: formatNumber(afterFee(give.robux)) })]);
    const order = { bad: 0, watch: 1, good: 2 };
    out.sort((a, b) => order[a[0]] - order[b[0]]);
    const share = (a, b) => Math.min(999, Math.round(Math.abs(b - a) / Math.max(a, 1) * 100));
    const parts = { value: share(give.value, get.value), price: share(give.usd, get.usd) };
    if (parts.value && parts.price) {
      const more = gap > 0;
      const richer = get.usd > give.usd;
      const vars = { value: parts.value + '%', price: parts.price + '%' };
      out.unshift(more && richer ? ['good', lt('You gain {value} in value and {price} in market price.', vars)]
        : more ? ['watch', lt('You gain {value} in value but lose {price} in market price.', vars)]
          : richer ? ['watch', lt('You lose {value} in value but gain {price} in market price.', vars)]
            : ['bad', lt('You lose {value} in value and {price} in market price.', vars)]);
    }
    return { rel: gap / big, reasons: out };
  }

  function analysisView(box, job) {
    const sk = cls => el('span', 'routility-it-sk ' + cls);
    const skSide = () => {
      const s = el('div', 'routility-ta-side');
      s.appendChild(sk('routility-ta-sk-label'));
      for (let i = 0; i < 3; i++) {
        const r = el('div', 'routility-ta-row');
        r.append(sk('routility-ta-thumb'), sk('routility-ta-sk-line'));
        s.appendChild(r);
      }
      return s;
    };
    const verdictRow = el('div', 'routility-ta-verdict');
    verdictRow.appendChild(sk('routility-ta-sk-verdict'));
    const stats = el('div', 'routility-ta-stats');
    for (let i = 0; i < 3; i++) {
      const c = el('div', 'routility-ta-stat');
      c.append(sk('routility-ta-sk-label'), sk('routility-ta-sk-big'));
      stats.appendChild(c);
    }
    const sides = el('div', 'routility-ta-sides');
    sides.append(skSide(), skSide());
    const why = el('div', 'routility-ta-why');
    why.appendChild(el('h3', 'routility-ta-h', lt('Why')));
    for (let i = 0; i < 3; i++) why.appendChild(sk('routility-ta-sk-reason'));
    box.replaceChildren(verdictRow, stats, sides, why);

    job.then((data) => {
      if (!box.isConnected) return;
      if (!data) {
        box.replaceChildren(el('p', 'routility-modal-note', lt('Couldn’t load trades. Try again in a moment.')));
        return;
      }
      const { give, get } = data;
      const { rel, reasons } = tradeReasons(give, get);
      const score = rel - (get.items.some(i => i.projected) ? 0.05 : 0);
      const v = VERDICTS.find(([min]) => score >= min);
      verdictRow.replaceChildren(el('span', 'routility-ta-badge routility-ta-' + v[1], lt(v[2])));

      const signed = (n, fmt) => (n < 0 ? '−' : n > 0 ? '+' : '') + fmt(Math.abs(n));
      const stat = (label, a, b, fmt, round) => {
        const diff = round ? Math.round(b - a) : b - a;
        const c = el('div', 'routility-ta-stat');
        const big = el('span', 'routility-ta-big' + (Math.abs(diff) < 0.005 ? '' : diff > 0 ? ' routility-ta-up' : ' routility-ta-down'), signed(diff, fmt));
        const base = Math.max(a, 1);
        if (Math.abs(diff) >= 0.005) big.appendChild(el('span', 'routility-ta-pct', ' ' + (diff > 0 ? '+' : '−') + Math.min(999, Math.round(Math.abs(diff) / base * 100)) + '%'));
        c.append(el('span', 'routility-ta-label', label), big, el('span', 'routility-ta-small', fmt(a) + ' → ' + fmt(b)));
        return c;
      };
      stats.replaceChildren(
        stat(lt('Value difference'), give.value, get.value, n => formatNumber(Math.round(n)), true),
        stat(lt('Price difference'), give.usd, get.usd, formatUSD),
        stat(lt('RAP difference'), give.rap, get.rap, n => formatNumber(Math.round(n)), true),
      );

      const sideBox = (label, s) => {
        const wrap = el('div', 'routility-ta-side');
        const head = el('div', 'routility-ta-side-head');
        head.append(el('span', 'routility-ta-label', label), valueTag(Math.round(s.value), { short: true }));
        wrap.appendChild(head);
        for (const i of s.items) {
          const row = el(i.id || i.bundle ? 'a' : 'div', 'routility-ta-row');
          if (i.id) row.href = `https://www.roblox.com/catalog/${i.id}`;
          else if (i.bundle) row.href = `https://www.roblox.com/bundles/${i.bundle}`;
          const thumb = el('span', 'routility-ta-thumb');
          if (i.thumb) {
            const img = el('img');
            img.alt = '';
            img.src = i.thumb;
            thumb.appendChild(img);
          }
          const text = el('span', 'routility-ta-text');
          const name = el('span', 'routility-ta-name', i.name);
          const meta = el('span', 'routility-ta-meta');
          meta.appendChild(i.valued ? valueTag(i.value, { short: true }) : el('span', null, 'RAP ' + formatNumber(i.rap)));
          meta.appendChild(el('span', null, formatUSD(i.usd)));
          if (i.demand) meta.appendChild(el('span', null, /demand/i.test(i.demand) ? lt(i.demand) : lt('{demand} demand', { demand: lt(i.demand) })));
          text.append(name, meta);
          row.append(thumb, text);
          const tags = el('span', 'routility-ta-tags');
          if (i.projected) tags.appendChild(el('span', 'routility-ta-tag routility-ta-tag-bad', lt('Projected')));
          if (i.hoarded) tags.appendChild(el('span', 'routility-ta-tag', lt('Hoarded')));
          if (i.change !== null && Math.abs(i.change) >= 0.5) {
            const chip = el('span', 'routility-ta-tag ' + (i.change > 0 ? 'routility-ta-up' : 'routility-ta-down'), (i.change > 0 ? '+' : '−') + (Math.round(Math.abs(i.change) * 10) / 10) + '%');
            chip.dataset.rtTip = lt('Past 30 Days');
            tags.appendChild(chip);
          }
          row.appendChild(tags);
          wrap.appendChild(row);
        }
        if (s.robux > 0) {
          const row = el('div', 'routility-ta-row routility-ta-robux');
          const icon = el('span', 'icon icon-regular-robux');
          icon.setAttribute('aria-hidden', 'true');
          row.append(icon, el('span', 'routility-ta-name', formatNumber(s.robux)));
          wrap.appendChild(row);
        }
        if (!s.items.length && !(s.robux > 0)) wrap.appendChild(el('p', 'routility-ta-small', lt('Nothing')));
        return wrap;
      };
      sides.replaceChildren(sideBox(lt('You Give'), give), sideBox(lt('You Get'), get));

      const list = el('ul', 'routility-ta-reasons');
      for (const [tone, text] of reasons) list.appendChild(el('li', 'routility-ta-reason routility-ta-' + tone, text));
      if (!reasons.length) list.appendChild(el('li', 'routility-ta-reason', lt('Nothing stands out in this trade.')));
      why.replaceChildren(el('h3', 'routility-ta-h', lt('Why')), list);
    });
  }

  function proofButtonEl(label, primary) {
    const b = el('button', 'foundation-web-button relative clip group/interactable focus-visible:outline-focus cursor-pointer flex items-center justify-center stroke-none select-none radius-medium text-label-medium height-1000 padding-x-medium ' + (primary ? 'bg-action-emphasis content-action-emphasis' : 'bg-action-standard content-action-standard'));
    b.type = 'button';
    const layer = el('div', 'absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)]');
    layer.setAttribute('aria-hidden', 'true');
    b.label = el('span', 'text-no-wrap', label);
    b.append(layer, b.label);
    return b;
  }

  function ensureProof() {
    const h2 = document.querySelector('.trades-list-detail > div > h2');
    if (!proofOn || !h2 || !document.querySelector('.trade-list-detail-offer')) {
      document.querySelectorAll('.routility-proof-btn').forEach(n => n.remove());
      return;
    }
    const row = !document.querySelector('.ropro-quick-decline, .ropro-quick-cancel') && document.querySelector('.trades-list-detail .trade-buttons');
    const ref = row && [...row.querySelectorAll(':scope > button')].filter(x => !x.classList.contains('routility-injected')).pop();
    const home = ref ? row : h2;
    const existing = document.querySelector('.routility-proof-btn');
    if (existing && existing.parentElement === home) return;
    existing?.remove();
    const b = ref ? actionClone(ref, lt('Proof')) : proofButtonEl(lt('Proof'));
    b.classList.add('routility-injected', 'routility-proof-btn');
    if (ref) b.classList.add('routility-action-inline');
    b.dataset.rtTip = lt('A picture of this trade and the text for a value request, ready to paste');
    b.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openProof();
    });
    home.appendChild(b);
  }

  function actionClone(ref, label) {
    const b = ref.cloneNode(true);
    b.removeAttribute('id');
    b.disabled = false;
    const leaves = [...b.querySelectorAll('span')].filter(x => !x.children.length && x.textContent.trim());
    if (leaves.length) leaves[0].textContent = label;
    else b.textContent = label;
    return b;
  }

  async function proofData() {
    const id = await selectedTradeId();
    return id ? tradeInfo(id) : null;
  }

  async function tradeInfo(id) {
    const [d, map] = await Promise.all([rawDetail(id), catalogMap()]);
    if (!d || !d.participantAOffer || !d.participantBOffer) return null;
    const me = document.querySelector('meta[name="user-data"]')?.dataset.userid;
    const side = (offer) => {
      const items = (offer.items || []).map((it) => {
        const k = offerItemKey(it);
        const c = map.lookup ? map.lookup(k) : map.get(k.targetId);
        const rap = Number(it.recentAveragePrice) || (c ? c.rap : 0) || 0;
        return { name: it.itemName || (c && c.name) || '', acr: (c && c.acr) || '', usd: c && c.usd > 0 ? c.usd : 0, priced: !!(c && c.usd > 0), rap, worth: (c && Number(c.value) > 0 ? Number(c.value) : 0) || rap, serial: Number(it.serialNumber) || 0, thumbKey: (k.bundle ? 'b' : '') + k.targetId };
      });
      const robux = Number(offer.robux) || 0;
      return { user: offer.user || {}, items, robux, usd: items.reduce((n, i) => n + i.usd, 0) + robux * robuxRate, rap: items.reduce((n, i) => n + i.rap, 0), worth: items.reduce((n, i) => n + i.worth, 0) + afterFee(robux), missing: items.filter(i => !i.priced).length };
    };
    const a = side(d.participantAOffer);
    const b = side(d.participantBOffer);
    const mineIsB = String(b.user.id) === String(me);
    const entry = (tradeLists.get(currentTradeType())?.entries || []).find(e => e.id === String(id));
    return { id, status: String(d.status || ''), created: d.created || (entry && entry.created) || '', expiration: d.expiration || (entry && entry.expiration) || '', sender: a, receiver: b, mine: mineIsB ? b : a, theirs: mineIsB ? a : b };
  }

  function proofText(p, comment) {
    const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
    const label = (s) => {
      const parts = s.items.map(i => (i.acr && i.acr.toLowerCase() !== i.name.toLowerCase() ? `${i.name} (${i.acr})` : i.name)).filter(Boolean);
      if (s.robux > 0) parts.push(`R$ ${s.robux.toLocaleString('en-US')}`);
      return parts.join(' + ') || 'Nothing';
    };
    const short = (n) => {
      const a = Math.abs(n);
      const fmt = (v, u) => (Math.round(v * 10) / 10).toString() + u;
      return a >= 1e6 ? fmt(n / 1e6, 'm') : a >= 1e3 ? fmt(n / 1e3, 'k') : String(Math.round(n));
    };
    const d = p.sender.worth - p.receiver.worth;
    const tag = Math.abs(d) < 1 ? 'even' : `${short(Math.abs(d))} op`;
    const side = (s) => `${short(s.worth)} (${money(s.usd)}${s.missing ? '+' : ''})`;
    const at = new Date(p.created);
    const date = isNaN(at) ? '' : `${at.getMonth() + 1}/${at.getDate()}/${String(at.getFullYear()).slice(-2)}`;
    const lines = [
      `${label(p.sender)} / ${label(p.receiver)}`,
      `${side(p.sender)} v ${side(p.receiver)} (${tag})`,
      `S: ${p.sender.user.name || ''}`,
      `R: ${p.receiver.user.name || ''}`,
      `D: ${date}`,
    ];
    if (comment && comment.trim()) lines.push(`C: ${comment.trim().replace(/\s+/g, ' ')}`);
    return lines.join('\n');
  }

  function loadImg(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function proofImage(p, opts) {
    const keys = [...new Set([...p.mine.items, ...p.theirs.items].map(i => i.thumbKey))];
    const urls = (await window.RoUtilityUI.request({ type: 'getAssetThumbs', ids: keys })) || {};
    const imgs = new Map(await Promise.all(keys.map(async k => [k, await loadImg(urls[k])])));
    const logo = await loadImg(LOGO_URL);
    const dark = !document.body.classList.contains('light-theme');
    const C = dark
      ? { bg: '#121215', tile: '#24262c', text: '#f7f7f8', muted: '#a3a6ad', line: 'rgba(255,255,255,0.12)', price: '#3aa0ff', value: '#5cb2ff', win: '#3fc679', over: '#f35b5b' }
      : { bg: '#ffffff', tile: '#ececef', text: '#202227', muted: '#666a72', line: 'rgba(0,0,0,0.12)', price: '#0a79e0', value: '#0a72c2', win: '#178d4b', over: '#d23439' };
    const ROBUX_PATH = window.RoUtilityUI.robuxPath;
    const USD_PATH = new Path2D('M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z');
    const lines = (opts.rap ? 1 : 0) + (opts.value ? 1 : 0) + (opts.prices ? 1 : 0);
    const PAD = 28;
    const TILE = 140;
    const GAP = 18;
    const count = (s) => s.items.length + (s.robux > 0 ? 1 : 0);
    const COLS = Math.min(4, Math.max(1, count(p.mine), count(p.theirs)));
    const font = (w, s) => `${w} ${s}px "Builder Sans", "Gotham SSm", Arial, sans-serif`;
    const nf = (n) => Math.round(n).toLocaleString('en-US');
    const money = (n) => '$' + nf(n);
    const tileH = TILE + 10 + 36 + lines * 18;
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = font(700, 24);
    const them0 = p.theirs.user;
    const titleW = probe.measureText(lt('Trade with {name}', { name: them0.displayName || them0.name || '' })).width;
    probe.font = font(600, 20);
    const W = Math.ceil(Math.max(PAD * 2 + COLS * TILE + (COLS - 1) * GAP, PAD * 2 + titleW + 8 + probe.measureText('@' + (them0.name || '')).width, 560));
    const totals = 8 + lines * 26;
    const sectionH = (s) => 34 + Math.max(1, Math.ceil(count(s) / COLS)) * (tileH + GAP) + totals;
    const H = PAD + 46 + sectionH(p.mine) + 46 + sectionH(p.theirs) + 34 + PAD;
    const scale = 2;
    const cv = document.createElement('canvas');
    cv.width = W * scale;
    cv.height = H * scale;
    const g = cv.getContext('2d');
    g.scale(scale, scale);
    g.fillStyle = C.bg;
    g.fillRect(0, 0, W, H);
    g.textBaseline = 'alphabetic';
    const text = (s, x, y, f, color, align = 'left') => {
      g.font = f;
      g.fillStyle = color;
      g.textAlign = align;
      g.fillText(s, x, y);
      return g.measureText(s).width;
    };
    const fit = (s, max, f) => {
      g.font = f;
      if (g.measureText(s).width <= max) return s;
      let t = s;
      while (t.length > 1 && g.measureText(t + '…').width > max) t = t.slice(0, -1);
      return t + '…';
    };
    const wrap = (s, max, f) => {
      g.font = f;
      const words = s.split(/\s+/);
      const lines = [''];
      for (const w of words) {
        const next = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + w : w;
        if (g.measureText(next).width <= max || !lines[lines.length - 1]) lines[lines.length - 1] = next;
        else lines.push(w);
      }
      if (lines.length > 2) lines[1] = fit(lines.slice(1).join(' '), max, f);
      return lines.slice(0, 2).map((l, i) => (i === 0 ? fit(l, max, f) : l));
    };
    const tints = new Map();
    const icon = (kind, x, base, size, color) => {
      const top = base - size + Math.round(size * 0.12);
      if (kind === 'value') {
        if (logo) {
          if (!tints.has(color)) {
            const c = document.createElement('canvas');
            c.width = c.height = 64;
            const x2 = c.getContext('2d');
            x2.drawImage(logo, 0, 0, 64, 64);
            x2.globalCompositeOperation = 'source-in';
            x2.fillStyle = color;
            x2.fillRect(0, 0, 64, 64);
            tints.set(color, c);
          }
          g.drawImage(tints.get(color), x, top, size, size);
        }
        return size + 4;
      }
      g.save();
      g.translate(x, top);
      g.scale(size / 24, size / 24);
      if (kind === 'rap') {
        g.fillStyle = color;
        g.fill(ROBUX_PATH);
      } else {
        g.fillStyle = color;
        g.strokeStyle = color;
        g.lineWidth = 0.9;
        g.lineJoin = 'round';
        g.fill(USD_PATH);
        g.stroke(USD_PATH);
      }
      g.restore();
      return size + 4;
    };
    const splitSign = (kind, s) => {
      const m = kind === 'usd' && s.match(/^(MX\$|R\$|C\$|A\$|\$|€|£|¥|₩|₹|₺)/);
      return m ? [m[0], s.slice(m[0].length)] : [null, s];
    };
    const mark = (kind, sign, x, base, f, size, color) => {
      if (!sign) {
        icon(kind, x, base, size, color);
        return;
      }
      g.font = f;
      const sw = g.measureText(sign).width;
      text(sign, sw <= size ? x + (size - sw) / 2 : x + size - sw, base, f, color);
    };
    const iconText = (kind, s, x, base, f, color, size, align = 'left', iconColor = color) => {
      const lead = kind !== 'usd' && /^[+\-−]/.test(s) ? s[0] : '';
      const [sign, rest] = splitSign(kind, lead ? s.slice(1) : s);
      g.font = f;
      const w = g.measureText(rest).width;
      const lw = lead ? g.measureText(lead).width + 3 : 0;
      const start = align === 'right' ? x - w - size - 4 - lw : x;
      if (lead) text(lead, start, base, f, color);
      mark(kind, sign, start + lw, base, f, size, iconColor);
      text(rest, start + lw + size + 4, base, f, color);
      return lw + w + size + 4;
    };
    const round = (x, y, w, h, r) => {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    };
    let y = PAD + 26;
    const them = p.theirs.user;
    const w1 = text(lt('Trade with {name}', { name: them.displayName || them.name || '' }), PAD, y, font(700, 24), C.text);
    text('@' + (them.name || ''), PAD + w1 + 8, y, font(600, 20), C.muted);
    y += 20;
    const section = (title, s) => {
      y += 24;
      text(title, PAD, y, font(700, 17), C.text);
      y += 14;
      const cells = [...s.items.map(i => ({ item: i })), ...(s.robux > 0 ? [{ robux: s.robux }] : [])];
      if (!cells.length) {
        text(lt('Nothing'), PAD, y + 24, font(500, 14), C.muted);
        y += tileH + GAP;
      }
      cells.forEach((cell, i) => {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const x = PAD + col * (TILE + GAP);
        const top = y + row * (tileH + GAP);
        round(x, top, TILE, TILE, 10);
        g.fillStyle = C.tile;
        g.fill();
        if (cell.robux) {
          text('R$', x + TILE / 2, top + TILE / 2 + 4, font(800, 30), C.text, 'center');
          text(lt('Robux'), x, top + TILE + 24, font(700, 13), C.text);
          text('R$ ' + nf(cell.robux), x, top + TILE + 42, font(600, 12), C.muted);
          return;
        }
        const it = cell.item;
        const im = imgs.get(it.thumbKey);
        if (im) {
          g.save();
          round(x, top, TILE, TILE, 10);
          g.clip();
          g.drawImage(im, x + 6, top + 6, TILE - 12, TILE - 12);
          g.restore();
        }
        if (it.serial) {
          const tag = '#' + nf(it.serial);
          g.font = font(700, 11);
          const tw = g.measureText(tag).width + 12;
          round(x + 6, top + TILE - 24, tw, 18, 9);
          g.fillStyle = 'rgba(0,0,0,0.55)';
          g.fill();
          text(tag, x + 12, top + TILE - 11, font(700, 11), '#ffffff');
        }
        let ty = top + TILE + 22;
        for (const line of wrap(it.name, TILE, font(700, 13))) {
          text(line, x, ty, font(700, 13), C.text);
          ty += 16;
        }
        ty += 6;
        if (opts.rap) {
          iconText('rap', nf(it.rap), x, ty, font(600, 12), C.muted, 13);
          ty += 18;
        }
        if (opts.value) {
          iconText('value', nf(it.worth), x, ty, font(600, 12), C.muted, 13, 'left', C.value);
          ty += 18;
        }
        if (opts.prices) iconText('usd', it.priced ? money(it.usd) : lt('No price'), x, ty, font(600, 12), C.muted, 13, 'left', C.win);
      });
      y += Math.max(1, Math.ceil(cells.length / COLS)) * (tileH + GAP);
      const right = W - PAD;
      const rows = [];
      if (opts.rap) rows.push(['rap', nf(s.rap), C.text]);
      if (opts.value) rows.push(['value', nf(s.worth), C.value]);
      if (opts.prices) rows.push(['usd', money(s.usd) + (s.missing ? '+' : ''), C.win]);
      const tf = font(700, 15);
      g.font = tf;
      const widest = Math.max(0, ...rows.map(r => g.measureText(splitSign(r[0], r[1])[1]).width));
      rows.forEach(([kind, s2, iconColor], i) => {
        y += i ? 26 : 22;
        if (!i) text(lt('Total Value:'), PAD, y, font(600, 14), C.muted);
        const [sign, rest] = splitSign(kind, s2);
        mark(kind, sign, right - widest - 20, y, tf, 16, iconColor);
        text(rest, right - widest, y, tf, C.text);
      });
      y += 8;
    };
    section(lt('Items you gave'), p.mine);
    y += 24;
    g.fillStyle = C.line;
    g.fillRect(PAD, y, W - PAD * 2, 1);
    const parts = [];
    const pctOf = (d, base) => (base > 0 ? ` (${Math.round(Math.abs(d) / base * 1000) / 10}%)` : '');
    if (opts.rap) {
      const base = p.mine.rap;
      const d = p.theirs.rap - base;
      parts.push({ k: 'rap', s: `${d >= 0 ? '+' : '-'}${nf(Math.abs(d))}${pctOf(d, base)}`, c: d === 0 ? C.muted : d > 0 ? C.win : C.over });
    }
    if (opts.value) {
      const d = p.theirs.worth - p.mine.worth;
      parts.push({ k: 'value', s: `${d >= 0 ? '+' : '-'}${nf(Math.abs(d))}${pctOf(d, p.mine.worth)}`, c: d === 0 ? C.muted : d > 0 ? C.win : C.over });
    }
    if (opts.prices) {
      const d = p.theirs.usd - p.mine.usd;
      parts.push({ k: 'usd', s: `${d >= 0 ? '+' : '-'}${nf(Math.abs(d))}${pctOf(d, p.mine.usd)}`, c: Math.abs(d) < 1 ? C.muted : d > 0 ? C.win : C.over });
    }
    if (parts.length) {
      g.font = font(700, 13);
      const widths = parts.map(x => g.measureText(x.s).width + 18);
      const total = widths.reduce((a, b) => a + b, 0) + (parts.length - 1) * 18 + 24;
      let x = W / 2 - total / 2;
      g.fillStyle = C.bg;
      g.fillRect(x, y - 10, total, 20);
      x += 12;
      parts.forEach((part, i) => {
        iconText(part.k, part.s, x, y + 5, font(700, 13), part.c, 14);
        x += widths[i] + 18;
      });
    }
    y += 6;
    section(lt('Items you received'), p.theirs);
    y += 18;
    g.fillStyle = C.line;
    g.fillRect(PAD, y, W - PAD * 2, 1);
    y += 22;
    const at = new Date(p.created);
    let when = '';
    try { when = isNaN(at) ? '' : at.toLocaleDateString(window.RoUtilityI18n.locale(), { month: 'short', day: 'numeric', year: 'numeric' }); } catch { when = isNaN(at) ? '' : at.toDateString(); }
    text([p.status, when].filter(Boolean).join(', '), PAD, y, font(600, 12), C.muted);
    let lx = W - PAD;
    lx -= text('routility.io', lx, y, font(600, 12), C.muted, 'right');
    lx -= 6;
    lx -= text('RoUtility', lx, y, font(800, 13), C.text, 'right');
    if (logo) g.drawImage(logo, lx - 22, y - 13, 16, 16);
    return cv;
  }

  function proofChip(label, on, onChange) {
    const b = el('button', 'relative clip group/interactable cursor-pointer routility-proof-chip text-label-medium');
    b.type = 'button';
    const paint = () => {
      b.classList.toggle('bg-inverse-surface-0', on);
      b.classList.toggle('content-inverse-emphasis', on);
      b.classList.toggle('bg-shift-300', !on);
      b.classList.toggle('content-action-utility', !on);
      b.setAttribute('aria-pressed', String(on));
    };
    const layer = el('div', 'absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)]');
    layer.setAttribute('aria-hidden', 'true');
    b.append(layer, el('span', 'text-no-wrap', label));
    b.addEventListener('click', () => {
      on = !on;
      paint();
      onChange(on);
    });
    paint();
    return b;
  }

  async function openProof() {
    document.querySelector('.routility-proof-backdrop')?.remove();
    const backdrop = el('div', 'routility-modal-backdrop routility-injected routility-proof-backdrop');
    const modal = el('div', 'routility-modal routility-proof-modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    const head = el('div', 'routility-modal-head');
    const closeBtn = el('button', 'routility-modal-icon routility-modal-close');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', lt('Close'));
    closeBtn.appendChild(el('span', 'icon icon-regular-x'));
    head.append(el('h2', 'routility-modal-title', lt('Trade Proof')), closeBtn);
    const body = el('div', 'routility-proof-body');
    const shot = el('div', 'routility-proof-shot');
    shot.appendChild(el('span', 'routility-sk routility-proof-sk'));
    const side = el('div', 'routility-proof-side');
    const opts = { prices: true, rap: true, value: true };
    const chips = el('div', 'routility-proof-chips');
    const comment = el('input', 'routility-proof-comment text-body-medium');
    comment.type = 'text';
    comment.maxLength = 200;
    comment.placeholder = lt('Comment (optional)');
    comment.setAttribute('aria-label', comment.placeholder);
    const area = el('textarea', 'routility-proof-text');
    area.spellcheck = false;
    area.rows = 6;
    area.setAttribute('aria-label', lt('Value request text'));
    const actions = el('div', 'routility-proof-actions');
    const copyImg = proofButtonEl(lt('Copy Image'), true);
    const copyText = proofButtonEl(lt('Copy Text'));
    const save = proofButtonEl(lt('Download'));
    actions.append(copyImg, copyText, save);
    const note = el('p', 'text-body-small content-muted margin-none routility-proof-note');
    const link = el('a', 'text-link', lt('the RoUtility Discord'));
    link.href = 'https://discord.gg/util';
    link.target = '_blank';
    link.rel = 'noreferrer';
    note.append(document.createTextNode(lt('Paste the picture and the text together in #value-requests on') + ' '), link, document.createTextNode('.'));
    side.append(el('span', 'text-label-medium content-muted', lt('Show in the picture')), chips, el('span', 'text-label-medium content-muted', lt('Request text')), comment, area, actions, note);
    body.append(shot, side);
    modal.append(head, body);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    document.documentElement.classList.add('routility-modal-open');
    let alive = true;
    const shut = () => {
      alive = false;
      backdrop.remove();
      document.documentElement.classList.remove('routility-modal-open');
      document.removeEventListener('keydown', onKey, true);
    };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } };
    backdrop.routilityShut = shut;
    document.addEventListener('keydown', onKey, true);
    closeBtn.addEventListener('click', shut);
    backdrop.addEventListener('mousedown', (e) => { if (e.target === backdrop) shut(); });

    const data = await proofData();
    if (!alive) return;
    if (!data) {
      shot.textContent = '';
      shot.appendChild(el('p', 'text-body-medium content-muted', lt('Couldn’t load this trade. Try again in a moment.')));
      [copyImg, copyText, save].forEach(b => { b.disabled = true; });
      return;
    }
    let canvas = null;
    let drawing = 0;
    const redraw = async () => {
      const mine = ++drawing;
      const cv = await proofImage(data, opts);
      if (!alive || mine !== drawing) return;
      canvas = cv;
      const img = el('img', 'routility-proof-img');
      img.alt = lt('Trade Proof');
      img.src = cv.toDataURL('image/png');
      shot.textContent = '';
      shot.appendChild(img);
    };
    const retext = () => { area.value = proofText(data, comment.value); };
    chips.append(proofChip(lt('RAP'), true, (on) => { opts.rap = on; redraw(); }), proofChip(lt('Value'), true, (on) => { opts.value = on; redraw(); }), proofChip(lt('Prices'), true, (on) => { opts.prices = on; redraw(); }));
    comment.addEventListener('input', retext);
    retext();
    redraw();
    const flash = (b, words) => {
      if (b.dataset.label === undefined) b.dataset.label = b.label.textContent;
      clearTimeout(b.flashTimer);
      b.label.textContent = words;
      b.flashTimer = setTimeout(() => { b.label.textContent = b.dataset.label; }, 1600);
    };
    copyImg.addEventListener('click', () => {
      if (!canvas) return;
      const blob = new Promise((resolve, reject) => canvas.toBlob(x => (x ? resolve(x) : reject(new Error('blob'))), 'image/png'));
      navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
        .then(() => flash(copyImg, lt('Copied!')), () => flash(copyImg, lt('Couldn’t Copy')));
    });
    copyText.addEventListener('click', () => {
      navigator.clipboard.writeText(area.value).then(() => flash(copyText, lt('Copied!')), () => flash(copyText, lt('Couldn’t Copy')));
    });
    save.addEventListener('click', () => {
      if (!canvas) return;
      const a = el('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `trade-${data.id}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
  }

  const schedule = window.RoUtilityUI.onFrame(() => scan());

  function setup() {
    if (observer) return;
    observer = new MutationObserver(schedule);
    observer.observe(document.querySelector('#content') || document.body, { childList: true, subtree: true });
    document.addEventListener('scroll', onScrollRows, true);
    document.addEventListener('keydown', onTradeKeys);
    document.addEventListener('mouseover', onRowOver);
    document.addEventListener('mouseout', onRowOut);
    document.addEventListener('scroll', closePreview, true);
    document.addEventListener('click', guardSend, true);
    document.addEventListener('click', onRowClick);
    document.addEventListener('input', onSearchInput, true);
    document.addEventListener('keydown', onSearchKey, true);
    document.addEventListener('focusout', onSearchBlur, true);
    document.addEventListener('scroll', closeSuggest, true);
    dialogWatch = new MutationObserver(() => {
      sendSummary();
      setTimeout(sendSummary, 120);
    });
    dialogWatch.observe(document.body, { childList: true });
    schedule();
    backgroundOn = true;
    backgroundDetails(5000);
    window.RoUtilityTradeSearch.resume();
    let counter = null;
    try {
      counter = sessionStorage.getItem('routilityCounter');
      sessionStorage.removeItem('routilityCounter');
    } catch {}
    if (counter && /^\/trades\/?$/i.test(RoUtilityPath())) reopenCounter(counter);
  }

  async function reopenCounter(id) {
    const entries = await ensureList('Inbound', 100);
    const i = entries.findIndex(e => e.id === id);
    if (i < 0) return;
    const until = Date.now() + 15000;
    const pause = ms => new Promise(res => setTimeout(res, ms));
    let row = null;
    while (!row && Date.now() < until && /^\/trades\/?$/i.test(RoUtilityPath())) {
      const rows = [...document.querySelectorAll('.trade-row')];
      const own = rowTrades(rows);
      const found = own.some(Boolean) ? rows[own.findIndex(t => t && t.id === id)] : rows[i];
      if (currentTradeType() === 'Inbound' && found) row = found;
      else {
        if (rows.length) rows[rows.length - 1].scrollIntoView({ block: 'end' });
        await pause(300);
      }
    }
    if (!row) return;
    const name = row.querySelector('.text-lead')?.textContent.trim();
    if (name && !entries[i].names.includes(name)) return;
    let fresh = row.classList.contains('selected');
    const box = document.querySelector('.trades-list-detail');
    const watch = box && !fresh ? new MutationObserver(() => { fresh = true; }) : null;
    watch?.observe(box, { childList: true, subtree: true, characterData: true });
    if (!fresh) row.click();
    try {
      while (Date.now() < until && /^\/trades\/?$/i.test(RoUtilityPath())) {
        const head = document.querySelector('.trades-list-detail .trades-header-nowrap')?.textContent || '';
        const buttons = [...document.querySelectorAll('.trade-buttons > button')].filter(b => !b.className.includes('routility'));
        const counter = buttons.find(b => /^counter$/i.test(b.textContent.trim())) || (buttons.length === 3 ? buttons[1] : null);
        if (fresh && row.classList.contains('selected') && entries[i].names.some(n => head.includes(n)) && counter && !counter.disabled) {
          await pause(400);
          if (row.classList.contains('selected') && counter.isConnected) counter.click();
          return;
        }
        await pause(200);
      }
    } finally {
      watch?.disconnect();
    }
  }

  function teardown() {
    window.RoUtilityTradeSearch.stop();
    window.RoUtilityOldTrade.close();
    observer?.disconnect();
    observer = null;
    dialogWatch?.disconnect();
    dialogWatch = null;
    document.removeEventListener('click', guardSend, true);
    document.removeEventListener('click', onRowClick);
    lastRequest = null;
    document.removeEventListener('input', onSearchInput, true);
    document.removeEventListener('keydown', onSearchKey, true);
    document.removeEventListener('focusout', onSearchBlur, true);
    document.removeEventListener('scroll', closeSuggest, true);
    closeSuggest();
    document.querySelectorAll('.routility-send-summary').forEach(n => n.remove());
    document.querySelectorAll('[data-routility-locked]').forEach(n => delete n.dataset.routilityLocked);
    document.removeEventListener('scroll', onScrollRows, true);
    document.removeEventListener('keydown', onTradeKeys);
    document.removeEventListener('mouseover', onRowOver);
    document.removeEventListener('mouseout', onRowOut);
    document.removeEventListener('scroll', closePreview, true);
    closePreview();
    document.querySelectorAll('.routility-trade-filter, .routility-proof-btn, .routility-trade-allowance').forEach(n => n.remove());
    document.querySelectorAll('.routility-proof-backdrop').forEach(n => (n.routilityShut ? n.routilityShut() : n.remove()));
    filterToken++;
    filterBusy = false;
    backgroundOn = false;
    clearTimeout(backgroundTimer);
    document.documentElement.classList.remove('routility-trade-filtering');
    document.querySelectorAll('[data-routility-hidden], [data-routility-match]').forEach(n => { delete n.dataset.routilityHidden; delete n.dataset.routilityMatch; });
  }

  window.RoUtilityTrades = {
    setup,
    teardown,
    rowTrade,
    selectedTradeId,
    pill,
    pillIcon,
    worthPill,
    markUnsure,
    tradeInfo,
    ownership,
    catalogMap,
    offerItemKey,
    worthOf,
    relative,
    json: robloxJson,
    cooling: () => Math.max(0, robloxCooldown - Date.now()),
    busy: () => active > 0 || queue.length > 0,
  };
})();

(function () {
  'use strict';

  const { el, formatUSD, formatNumber, cardKey, prices, priceTitle, itemValue, shows } = window.RoUtilityUI;
  const showing = shows(() => (/^\/(catalog|bundles|marketplace)\b/i.test(RoUtilityPath()) ? 'Market' : /^\/users\/\d+\/profile/i.test(RoUtilityPath()) ? 'Profile' : 'Inventory'));
  const LOGO_URL = chrome.runtime.getURL('assets/icons/logo.png');
  let observer = null;

  function worthLine(card, anchor, price) {
    let line = card.querySelector('.routility-card-worth');
    const v = price && showing.value ? itemValue(price) : 0;
    if (!v) {
      line?.remove();
      return;
    }
    if (line && line.dataset.key === String(v)) return;
    if (!line) {
      line = el('div', (anchor ? anchor.className : 'text-overflow item-card-price font-header-2 text-subheader margin-top-none') + ' routility-injected routility-card-worth');
      if (anchor) anchor.after(line);
      else (card.querySelector('.item-card-caption') || card.querySelector('.item-card-container') || card).appendChild(line);
    }
    line.dataset.key = String(v);
    line.textContent = '';
    const tag = el('span', 'routility-val routility-val-r');
    const logo = el('img', 'routility-logo');
    logo.src = LOGO_URL;
    logo.alt = '';
    tag.append(logo, el('span', 'text-robux-tile', formatNumber(v)));
    line.appendChild(tag);
  }

  function usdLine(card, key, price) {
    const anchor = card.querySelector('.item-card-price:not(.routility-injected)');
    worthLine(card, anchor, price);
    let line = card.querySelector('.routility-card-usd');
    const text = price ? (showing.usd ? formatUSD(price.usd) : '') : '';
    if (line && line.dataset.key === (key || '') && line.dataset.text === text) return;
    if (!line) {
      line = el('div', (anchor ? anchor.className : 'text-overflow item-card-price font-header-2 text-subheader margin-top-none') + ' routility-injected routility-card-usd');
      const after = card.querySelector('.routility-card-worth') || anchor;
      if (after) after.after(line);
      else (card.querySelector('.item-card-caption') || card.querySelector('.item-card-container') || card).appendChild(line);
    }
    line.dataset.key = key || '';
    line.dataset.text = text;
    if (price && showing.usd && !showing.value) line.dataset.rtTip = priceTitle(price);
    else delete line.dataset.rtTip;
    line.textContent = '';
    if (price && showing.usd) {
      const icon = el('span', 'routility-usd-ic');
      icon.setAttribute('aria-hidden', 'true');
      line.append(icon, el('span', 'text-robux-tile', formatUSD(price.usd)));
    } else {
      line.appendChild(el('span', 'text-robux-tile', '\u00a0'));
    }
  }

  async function scan() {
    const units = new Set();
    for (const c of document.querySelectorAll('.list-item.item-card, .item-card-container')) {
      if (c.closest('.trade-request-window-offer, .trade-list-detail-offer')) continue;
      units.add(c.closest('.list-item.item-card, .catalog-item-container') || c);
    }
    const cards = [...units].filter((u) => {
      const up = u.parentElement && u.parentElement.closest('.list-item.item-card, .catalog-item-container, .item-card-container');
      return !(up && units.has(up));
    });
    if (cards.length) window.RoUtilityUI.mark('cards-dom');
    if (!cards.length) return;
    const shown = () => cards.forEach((c) => { if (!c.dataset.rtPriced) c.dataset.rtPriced = '1'; });
    const fallback = setTimeout(shown, 400);
    const keys = cards.map(cardKey);
    if (keys.some(Boolean)) window.RoUtilityUI.mark('cards-keyed');
    const found = await prices(keys);
    if (found.some(p => p === undefined)) setTimeout(schedule, 2500);
    const byCard = new Map(cards.map((c, i) => [c, { key: keys[i], price: found[i] }]));
    const lists = new Map();
    for (const c of cards) {
      const group = lists.get(c.parentElement);
      if (group) group.push(c);
      else lists.set(c.parentElement, [c]);
    }
    for (const listCards of lists.values()) {
      const anyPriced = listCards.some(c => byCard.get(c).price);
      const rows = !!listCards[0].closest('#assetsItems') && getComputedStyle(listCards[0].parentElement).display === 'flex';
      for (const card of listCards) {
        if (!card.isConnected) continue;
        const { key, price } = byCard.get(card);
        if (cardKey(card) !== key) continue;
        card.querySelectorAll('.text-robux-tile').forEach((n) => { const t = n.textContent.trim().toLowerCase(); n.classList.toggle('routility-inv-off', t === 'off sale' || t === window.RoUtilityI18n.lt('Off Sale').toLowerCase()); });
        if (anyPriced && (price || !rows)) { usdLine(card, key, price); window.RoUtilityUI.cardTags(card, price, key); window.RoUtilityUI.mark('cards'); }
        else { card.querySelectorAll('.routility-card-usd, .routility-card-worth').forEach(n => n.remove()); window.RoUtilityUI.cardTags(card, null, key); }
      }
    }
    clearTimeout(fallback);
    shown();
  }

  const schedule = window.RoUtilityUI.onFrame(() => scan());

  function setup() {
    if (observer) return;
    const avatar = /^\/my\/avatar\/?$/i.test(RoUtilityPath());
    document.documentElement.classList.toggle('routility-avlist-hold', avatar);
    observer = new MutationObserver((records) => { if (window.RoUtilityUI.foreign(records)) schedule(); });
    observer.observe((!avatar && document.querySelector('#content')) || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    schedule();
  }

  function teardown() {
    document.documentElement.classList.remove('routility-avlist-hold');
    observer?.disconnect();
    observer = null;
  }

  window.RoUtilityInventory = { setup, teardown, refresh: () => { if (observer) schedule(); } };
})();

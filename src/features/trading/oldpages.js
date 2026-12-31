(function () {
  'use strict';

  const { el, formatNumber } = window.RoUtilityUI;
  const { lt } = window.RoUtilityI18n;
  const root = document.documentElement;
  const TYPES = ['Inbound', 'Outbound', 'Completed', 'Inactive'];
  let on = false;
  let queued = false;
  let count = null;
  let countAt = 0;
  let counting = false;
  const opened = new WeakMap();

  const put = (node, key, value) => {
    if (node && node.dataset[key] !== value) node.dataset[key] = value;
  };

  function clear() {
    root.classList.remove('routility-old-send');
    document.querySelectorAll('.routility-ots-top, .routility-otl-bar, .routility-otl-head, .routility-otl-exp, .routility-otl-view').forEach(n => n.remove());
    document.querySelectorAll('[data-otl], [data-otl-text], [data-ots-label], [data-ots]').forEach((n) => {
      delete n.dataset.ots;
      delete n.dataset.otl;
      delete n.dataset.otlDates;
      delete n.dataset.otlText;
      delete n.dataset.otsLabel;
    });
  }

  function sendTop(win) {
    const title = win.querySelector('.trades-header-nowrap');
    const back = [...win.children].find(n => n.matches('button'));
    const user = (RoUtilityPath().match(/^\/users\/(\d+)\/trade/i) || [])[1];
    const name = title?.querySelector('.element')?.textContent.trim();
    if (!user || !name) return false;
    let top = win.querySelector(':scope > .routility-ots-top');
    if (top && top.dataset.name === name) return true;
    top?.remove();
    top = el('div', 'routility-injected routility-ots-top');
    top.dataset.name = name;
    const h = el('h2', 'routility-ots-title');
    for (const part of lt('TRADING with {name}').split(/(\{name\})/)) {
      if (part !== '{name}') { h.append(part); continue; }
      const a = el('a', null, name);
      a.href = `https://www.roblox.com/users/${user}/profile`;
      h.append(a);
    }
    const exit = el('button', 'routility-ots-exit');
    exit.type = 'button';
    exit.append(el('span', null, lt('Exit Trading')), el('span', 'routility-ots-x'));
    exit.addEventListener('click', () => {
      if (back && back.isConnected) back.click();
      else location.href = 'https://www.roblox.com/trades';
    });
    top.append(h, exit);
    win.prepend(top);
    return true;
  }

  function openSearch(panel) {
    const box = panel.querySelector('.inventory-search');
    if (!box) return;
    put(box, 'otsLabel', lt('Search:'));
    if (box.classList.contains('is-open')) return;
    const tries = opened.get(panel) || 0;
    const btn = box.querySelector('button');
    if (tries >= 12 || !btn || box.contains(document.activeElement)) return;
    opened.set(panel, tries + 1);
    const before = document.activeElement;
    const y = window.scrollY;
    btn.click();
    let left = 8;
    const settle = () => {
      const input = box.querySelector('input');
      if (input && document.activeElement === input && !input.value) {
        input.blur();
        if (before && before !== document.body && before.isConnected) before.focus({ preventScroll: true });
        if (window.scrollY !== y) window.scrollTo(0, y);
        return;
      }
      if (--left) setTimeout(settle, 50);
    };
    setTimeout(settle, 30);
  }

  function sendPage() {
    const win = /^\/users\/\d+\/trade\/?$/i.test(RoUtilityPath()) ? document.querySelector('.trade-request-window') : null;
    const ok = !!win && !!win.querySelector('.trade-request-window-body') && sendTop(win);
    root.classList.toggle('routility-old-send', ok);
    if (!ok) return;
    win.querySelectorAll('.trade-inventory-panel').forEach((panel) => {
      put(panel.querySelector('.inventory-filter-row'), 'otsLabel', lt('Category:'));
      openSearch(panel);
    });
    win.querySelectorAll('.robux-input-group').forEach(n => put(n, 'otsLabel', lt('Plus')));
    const sides = win.querySelectorAll('.trade-request-window-offers-parent');
    const last = sides[sides.length - 1];
    put(last, 'otsLabel', lt('* A 30% fee will be taken from the amount.'));
    put([...(last?.querySelectorAll('.trade-request-window-offers > button') || [])].pop(), 'otsLabel', window.RoUtilityI18n.locale() === 'en' ? 'Send Request' : lt('Send Trade'));
    win.querySelectorAll('.robux-line:not(.routility-injected)').forEach((line) => {
      put(line, 'ots', line.querySelector('.text-robux-lg') ? 'rap' : 'fee');
      if (line.dataset.ots === 'rap') put(line, 'otsLabel', lt('RAP:'));
    });
  }

  async function loadCount(force) {
    if (counting || (!force && Date.now() - countAt < 60000)) return;
    counting = true;
    countAt = Date.now();
    const d = await window.RoUtilityTrades.json('https://trades.roblox.com/v1/trades/inbound/count');
    counting = false;
    if (!d || !Number.isInteger(d.count) || d.count === count) return;
    count = d.count;
    schedule();
  }

  const typeName = (t) => ({
    Inbound: count === null ? lt('Inbound') : lt('Inbound ({n})', { n: formatNumber(count) }),
    Outbound: lt('Outbound'),
    Completed: lt('Completed'),
    Inactive: lt('Inactive'),
  }[t]);

  function typeBar(list, chips) {
    const buttons = [...chips.querySelectorAll('button[aria-pressed]')];
    let bar = list.querySelector(':scope > .routility-otl-bar');
    if (buttons.length !== TYPES.length) {
      bar?.remove();
      delete list.dataset.otl;
      return false;
    }
    if (!bar) {
      bar = el('div', 'routility-injected routility-otl-bar');
      const label = el('label', 'routility-otl-type');
      const pick = el('select');
      TYPES.forEach((t) => {
        const o = el('option', null, typeName(t));
        o.value = t;
        pick.append(o);
      });
      pick.addEventListener('change', () => {
        const now = [...document.querySelectorAll('.trade-filter-chips button[aria-pressed]')];
        now[TYPES.indexOf(pick.value)]?.click();
        loadCount(true);
      });
      label.append(el('span', null, lt('Trade Type:')), pick);
      const help = el('button', 'routility-otl-help', lt('How do I send a trade?'));
      help.type = 'button';
      help.addEventListener('click', () => document.querySelector('.trades-header-actions .icon-regular-circle-i')?.closest('button')?.click());
      bar.append(label, help);
      chips.before(bar);
    }
    const pick = bar.querySelector('select');
    const at = TYPES[buttons.findIndex(b => b.getAttribute('aria-pressed') === 'true')];
    if (at && document.activeElement !== pick && pick.value !== at) pick.value = at;
    [...pick.options].forEach((o) => {
      const text = typeName(o.value);
      if (o.textContent !== text) o.textContent = text;
    });
    put(list, 'otl', at || 'Inbound');
    return true;
  }

  const day = (iso) => {
    const d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleDateString(window.RoUtilityI18n.locale(), { year: '2-digit', month: 'numeric', day: 'numeric' });
  };

  function tableRow(row, type) {
    const t = window.RoUtilityTrades.rowTrade(row);
    const inner = row.querySelector('.trade-row-details > div');
    if (!t || !inner) return null;
    put(row.querySelector('.trade-sent-date'), 'otlText', day(t.created) || '-');
    const status = row.querySelector('.trade-row-details .text-date-hint:not(.trade-sent-date)');
    const waiting = t.active && !row.classList.contains('routility-row-gone');
    if (status) {
      if (waiting && type === 'Inbound') put(status, 'otlText', lt('Pending approval from you'));
      else if (waiting && type === 'Outbound') put(status, 'otlText', lt('Pending approval from {name}', { name: t.names[0] || '' }));
      else delete status.dataset.otlText;
    }
    const until = t.expiration ? day(t.expiration) : '';
    let exp = row.querySelector('.routility-otl-exp');
    if (!exp) {
      exp = el('span', 'routility-injected routility-otl-exp');
      inner.append(exp, el('span', 'routility-injected routility-otl-view', lt('View Details')));
    }
    if (exp.textContent !== until) exp.textContent = until;
    return until;
  }

  function listPage() {
    const list = document.querySelector('.trades-container .trade-row-list');
    const chips = list?.querySelector('.trade-filter-chips');
    if (!list || !chips || !typeBar(list, chips)) return;
    loadCount(false);
    const scroll = list.querySelector('#trade-row-scroll-container');
    const rows = [...list.querySelectorAll('.trade-row')];
    const dates = rows.map(r => tableRow(r, list.dataset.otl)).filter(x => x !== null);
    const noDates = dates.length > 0 && dates.every(x => !x);
    put(list, 'otlDates', noDates ? 'no' : 'yes');
    let head = list.querySelector('.routility-otl-head');
    if (!rows.length) {
      head?.remove();
      return;
    }
    if (!head && scroll) {
      head = el('div', 'routility-injected routility-otl-head');
      head.append(...[lt('Date'), lt('Expires'), lt('Trade Partner'), lt('Status'), lt('Action')].map(x => el('span', null, x)));
      scroll.before(head);
    }
  }

  function run() {
    queued = false;
    if (!on) return;
    sendPage();
    listPage();
  }

  function schedule() {
    if (queued || !on) return;
    queued = true;
    setTimeout(run, 80);
  }

  const watch = new MutationObserver(schedule);

  const apply = (s) => {
    const next = s.classicSite === true && s.classicSite2020 !== true && s.oldTradeWindow === true;
    if (next === on) return;
    on = next;
    if (on) {
      watch.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
      schedule();
    } else {
      watch.disconnect();
      clear();
    }
  };
  chrome.storage.local.get('routilitySettings', (st) => apply(st.routilitySettings || {}));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.routilitySettings) apply(changes.routilitySettings.newValue || {});
  });
})();

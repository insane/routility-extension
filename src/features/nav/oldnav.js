(function () {
  'use strict';

  if (location.hostname !== 'www.roblox.com') return;
  const { lt, LT } = window.RoUtilityI18n;
  const OURS = {
    calc: { href: '/trade-calculator', label: LT('Trade Calculator'), icon: 'routility-calc-nav-icon', flags: ['tradeCalculator', 'calcNav'], after: 'trade', page: /^\/(trades\/|trade-)calculator\/?$/i },
    ads: { href: '/trade-ads', label: LT('Trade Ads'), icon: 'routility-ads-nav-icon', flags: ['tradeAds', 'tradeAdsNav'], after: 'calc', page: /^\/trade-ads\/?$/i },
    forum: { href: '/forum', label: LT('Forum'), icon: 'routility-forum-nav-icon', flags: ['forum', 'forumNav'], after: 'communities', page: /^\/forum(\/|$)/i },
    sandbox: { href: '/my/avatar?sandbox', label: LT('Sandbox'), icon: 'routility-sb-nav-icon', flags: ['avatarSandbox'], after: 'avatar', page: /^$/ },
    servers: { href: '/private-servers', label: LT('Private Servers'), icon: 'routility-ps-nav-icon', flags: ['privateServers'], after: 'inventory', page: /^\/private-servers\/?$/i },
    history: { href: '/friend-history', label: LT('Friend History'), icon: 'routility-fh-nav-icon', flags: ['friendHistory', 'friendHistoryNav'], after: 'friends', page: /^\/friend-history\/?$/i },
  };
  const IDS = { home: 'nav-home', profile: 'nav-profile', messages: 'nav-message', friends: 'nav-friends', avatar: 'nav-character', inventory: 'nav-inventory', trade: 'nav-trade', communities: 'nav-group', newsroom: 'nav-blog', store: 'nav-shop', giftcards: 'nav-giftcards' };
  const DEFAULT_LAYOUT = { order: [], hidden: ['promo', 'store', 'newsroom', 'giftcards'] };
  let settings = {};
  let layout = null;

  function keyOf(li) {
    if (li.dataset.rtNav) return li.dataset.rtNav;
    if (li.classList.contains('rbx-upgrade-now')) return 'promo';
    const a = li.querySelector(':scope > a, :scope > button');
    return a ? Object.keys(IDS).find(k => IDS[k] === a.id) || null : null;
  }

  function make(template, key) {
    const it = OURS[key];
    const li = template.cloneNode(true);
    li.dataset.rtNav = key;
    delete li.dataset.rtCore;
    li.classList.remove('routility-old-core');
    li.classList.add('routility-injected', 'routility-oldnav-item');
    const a = li.querySelector(':scope > a');
    a.id = 'nav-routility-' + key;
    a.href = 'https://www.roblox.com' + it.href;
    a.target = '_self';
    a.querySelectorAll('.dynamic-width-item').forEach(n => n.remove());
    const holder = a.querySelector(':scope > div');
    if (holder) holder.replaceChildren(Object.assign(document.createElement('span'), { className: 'routility-oldnav-icon ' + it.icon }));
    const label = a.querySelector('.dynamic-ellipsis-item');
    if (label) {
      label.textContent = lt(it.label);
      label.title = lt(it.label);
    }
    return li;
  }

  const CORE = [
    ['home', 'icon-nav-home', () => '/home', LT('Home'), 'a:is([href$="roblox.com/home"], [href="/home"])'],
    ['profile', 'icon-nav-profile', (id) => '/users/' + id + '/profile', LT('Profile'), 'li:not(:first-child) > a:is([href$="/profile"], [data-rt-profile$="/profile"])'],
    ['messages', 'icon-nav-message', () => '/my/messages/#!/inbox', LT('Messages'), 'a[href*="/my/messages"]'],
    ['friends', 'icon-nav-friends', () => '/users/friends#!/friend-requests', LT('Friends'), 'a[href*="/users/friends"]'],
    ['avatar', 'icon-nav-charactercustomizer', () => '/my/avatar', LT('Avatar'), 'li:not(.routility-sb-nav) > a[href*="/my/avatar"]'],
    ['inventory', 'icon-nav-inventory', (id) => '/users/' + id + '/inventory', LT('Inventory'), 'a:is([href$="/inventory"], [data-rt-profile$="/inventory"])'],
    ['trade', 'icon-nav-trade', () => '/trades', LT('Trade'), 'a:is([href$="roblox.com/trades"], [href="/trades"])'],
    ['communities', 'icon-nav-group', () => '/communities', LT('Communities'), 'a[href$="/communities"]'],
    ['newsroom', 'icon-nav-blog', () => 'https://blog.roblox.com', LT('Newsroom'), 'a[href*="blog.roblox.com"]'],
    ['store', 'icon-nav-shop', () => 'https://www.amazon.com/roblox', LT('Official Store'), 'button:has(.icon-regular-building-store)'],
    ['giftcards', 'icon-nav-giftcards', () => '/giftcards', LT('Buy Gift Cards'), 'a[href*="/giftcards"]'],
  ];
  const PROMO = 'li > :is(a[href*="/plus?referrals"], a[href*="/plus?days"], a[href="/plus"]:not(.text-title-large))';

  const EVENT = ':scope > ul > li:not(:first-child) > a[href] > img';

  const node = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  function me() {
    const m = document.querySelector('meta[name="user-data"]');
    return m && m.dataset.userid ? { id: m.dataset.userid, name: m.dataset.name || '' } : null;
  }

  function badgeOf(a) {
    const b = a && a.querySelector(':is(.foundation-web-badge, .foundation-web-status-indicator):not(.routility-fh-badge)');
    return b ? b.textContent.trim() : '';
  }

  function setText(n, text) {
    if (n.textContent !== text) n.textContent = text;
  }

  function shell(user) {
    const host = document.getElementById('navigation-container') || (document.querySelector('main > .left-nav') ? document.body : null);
    if (!host) return null;
    let box = document.getElementById('navigation');
    if (box && !box.classList.contains('routility-old-left')) return null;
    if (!box) {
      box = node('div', 'rbx-left-col routility-injected routility-old-left');
      box.id = 'navigation';
      const top = node('ul');
      const head = node('li', 'text-lead');
      const a = node('a', 'text-overflow dynamic-overflow-container text-nav routility-old-me');
      a.href = 'https://www.roblox.com/users/' + user.id + '/profile';
      const pic = node('span', 'avatar avatar-headshot-xs');
      const img = pic.appendChild(node('span', 'thumbnail-2d-container avatar-card-image')).appendChild(node('img'));
      try {
        const saved = localStorage.getItem('routilityOldNavHead:' + user.id);
        if (saved) {
          img.src = saved;
          img.alt = user.name;
        }
      } catch {}
      a.append(pic, node('span', 'font-header-2 dynamic-ellipsis-item', user.name));
      head.appendChild(a);
      top.append(head, node('li', 'rbx-divider'));
      const scroll = node('div', 'rbx-scrollbar');
      scroll.appendChild(node('ul', 'left-col-list'));
      box.append(top, scroll);
      if (host === document.body) box.classList.add('routility-old-next');
      const anchor = document.getElementById('left-navigation-container');
      if (anchor) anchor.after(box);
      else host.appendChild(box);
    }
    return box;
  }

  function coreItem(key, icon, href, label) {
    const li = node('li', 'routility-old-core');
    li.dataset.rtCore = key;
    const a = node('a', 'dynamic-overflow-container text-nav');
    a.id = IDS[key];
    a.href = /^https?:/.test(href) ? href : 'https://www.roblox.com' + href;
    a.target = /^https?:/.test(href) ? '_blank' : '_self';
    const holder = node('div');
    holder.appendChild(node('span', icon));
    a.append(holder, node('span', 'font-header-2 dynamic-ellipsis-item', label));
    li.appendChild(a);
    return li;
  }

  function events(ul, fresh) {
    const found = fresh ? [...fresh.querySelectorAll(EVENT)].filter(n => n.currentSrc || n.src) : [];
    let box = ul.parentElement.querySelector(':scope > .routility-oldnav-events');
    if (!found.length) {
      box?.remove();
      return;
    }
    if (!box) box = node('div', 'routility-oldnav-events');
    if (ul.nextElementSibling !== box) ul.after(box);
    while (box.children.length > found.length) box.lastElementChild.remove();
    found.forEach((pic, i) => {
      let a = box.children[i];
      if (!a) {
        a = box.appendChild(node('a'));
        a.appendChild(node('img'));
      }
      const href = pic.parentElement.href;
      const img = a.firstElementChild;
      if (a.href !== href) a.href = href;
      if (img.src !== pic.src) img.src = pic.src;
      if (img.alt !== pic.alt) img.alt = pic.alt;
    });
  }

  function build() {
    const user = me();
    const box = user && shell(user);
    if (!box) return;
    const ul = box.querySelector('ul.left-col-list');
    const fresh = document.querySelector('.left-nav nav');
    const img = box.querySelector('.routility-old-me img');
    const src = fresh && fresh.querySelector(':scope > ul > li:first-child img');
    if (src && src.src && img.src !== src.src) {
      img.src = src.src;
      img.alt = user.name;
      try { localStorage.setItem('routilityOldNavHead:' + user.id, src.src); } catch {}
    }
    for (const [key, icon, href, label, pick] of CORE) {
      let li = ul.querySelector(`:scope > li[data-rt-core="${key}"]`);
      if (!li) {
        li = coreItem(key, icon, href(user.id), lt(label));
        const prev = [...ul.children].reverse().find(n => n.dataset.rtCore);
        if (prev) prev.after(li);
        else ul.prepend(li);
      }
      const a = li.firstElementChild;
      a.classList.toggle('active', key === 'home' ? /^\/home\/?$/i.test(RoUtilityPath()) : false);
      const count = badgeOf(fresh && fresh.querySelector(pick));
      let slot = a.querySelector(':scope > .dynamic-width-item');
      if (!count) {
        slot?.remove();
        continue;
      }
      if (!slot) {
        slot = node('div', 'dynamic-width-item align-right');
        slot.appendChild(node('span', 'notification-blue notification'));
        a.appendChild(slot);
      }
      const pill = slot.firstElementChild;
      setText(pill, count);
      if (pill.title !== count) pill.title = count;
    }
    const promo = fresh && fresh.querySelector(PROMO);
    let up = ul.querySelector(':scope > li.rbx-upgrade-now');
    if (!promo) {
      up?.remove();
      events(ul, fresh);
      return;
    }
    if (!up) {
      up = node('li', 'rbx-upgrade-now');
      const a = node('a', 'btn-growth-md btn-secondary-md');
      a.id = 'upgrade-now-button';
      up.appendChild(a);
      ul.appendChild(up);
    }
    const a = up.firstElementChild;
    if (a.getAttribute('href') !== promo.getAttribute('href')) a.setAttribute('href', promo.getAttribute('href'));
    setText(a, ((promo.querySelector('.text-truncate-end') || promo).textContent || '').trim() || 'Roblox Plus');
    events(ul, fresh);
  }

  function run() {
    if (settings.oldLeftNav === true) build();
    else document.querySelector('#navigation.routility-old-left')?.remove();
    const ul = document.querySelector('ul.left-col-list');
    if (!ul) return;
    const mine = [...ul.querySelectorAll(':scope > li.routility-oldnav-item')];
    if (settings.oldLeftNav !== true) {
      mine.forEach(n => n.remove());
      ul.querySelectorAll(':scope > .routility-oldnav-hidden').forEach(n => n.classList.remove('routility-oldnav-hidden'));
      return;
    }
    const template = ul.querySelector('#nav-trade')?.closest('li');
    if (!template) return;
    for (const [key, it] of Object.entries(OURS)) {
      const on = !it.flags.some(f => settings[f] === false);
      let li = ul.querySelector(`:scope > li[data-rt-nav="${key}"]`);
      if (!on) {
        li?.remove();
        continue;
      }
      if (!li) {
        li = make(template, key);
        const anchor = [...ul.children].find(n => keyOf(n) === it.after) || template;
        anchor.after(li);
      }
      li.querySelector(':scope > a').classList.toggle('active', it.page.test(RoUtilityPath()));
    }
    const lay = layout || DEFAULT_LAYOUT;
    const order = Array.isArray(lay.order) ? lay.order.map(String) : [];
    const hidden = new Set(Array.isArray(lay.hidden) ? lay.hidden.map(String) : []);
    const items = [...ul.children];
    if (order.length) {
      const ranked = items.map((li, i) => {
        const at = order.indexOf(keyOf(li));
        return { li, rank: at >= 0 ? at : 1000 + i };
      }).sort((a, b) => a.rank - b.rank).map(x => x.li);
      const at = ranked.findIndex(li => li.classList.contains('routility-nav-collapse'));
      if (at >= 0) {
        const [collapse] = ranked.splice(at, 1);
        const last = ranked[ranked.length - 1];
        ranked.splice(ranked.length - (last && last.classList.contains('rbx-upgrade-now') ? 1 : 0), 0, collapse);
      }
      if (ranked.some((li, i) => li !== items[i])) ul.append(...ranked);
    }
    for (const li of ul.children) {
      const key = keyOf(li);
      li.classList.toggle('routility-oldnav-hidden', !!key && !OURS[key] && hidden.has(key));
    }
  }

  let queued = false;
  const tick = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      run();
    });
  };

  chrome.storage.local.get(['routilitySettings', 'routilityNavLayout'], (st) => {
    settings = st.routilitySettings || {};
    rogoldNav();
    layout = st.routilityNavLayout || null;
    new MutationObserver(tick).observe(document.documentElement, { childList: true, subtree: true });
    tick();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes.routilitySettings) settings = changes.routilitySettings.newValue || {};
    if (changes.routilityNavLayout) layout = changes.routilityNavLayout.newValue || null;
    if (changes.routilitySettings || changes.routilityNavLayout) tick();
  });

  function rogoldNav() {
    const host = document.querySelector('#rgu-navigation .rgu-sidebar-content');
    if (!host || !settings) return;
    const keys = Object.keys(OURS).filter(k => OURS[k].flags.every(f => settings[f] !== false));
    let box = host.querySelector(':scope > .routility-rgu-nav');
    const sig = keys.join('|') + location.pathname + document.documentElement.lang;
    if (box && box.dataset.sig === sig && host.lastElementChild === box) return;
    box?.remove();
    box = node('div', 'routility-injected routility-rgu-nav');
    box.dataset.sig = sig;
    for (const k of keys) {
      const it = OURS[k];
      const item = node('div', 'rgu-sidebar-item' + (it.page.test(RoUtilityPath()) ? ' rgu-active' : ''));
      const a = node('a', 'rgu-sidebar-link');
      a.href = 'https://www.roblox.com' + it.href;
      a.target = '_self';
      const icon = node('div', 'rgu-sidebar-icon');
      icon.append(node('span', 'routility-rgu-icon ' + it.icon));
      a.append(icon, node('span', 'rgu-sidebar-text', lt(it.label)));
      item.append(a);
      box.append(item);
    }
    host.append(box);
  }

  let rogoldQueued = false;
  const rogoldTick = () => {
    if (rogoldQueued) return;
    rogoldQueued = true;
    setTimeout(() => { rogoldQueued = false; rogoldNav(); }, 300);
  };
  const rogoldWait = new MutationObserver(() => {
    const nav = document.querySelector('#rgu-navigation');
    if (!nav || nav.dataset.routilityWatch) return;
    nav.dataset.routilityWatch = '1';
    new MutationObserver(rogoldTick).observe(nav, { childList: true, subtree: true });
    rogoldTick();
  });
  rogoldWait.observe(document.documentElement, { childList: true, subtree: true });
})();

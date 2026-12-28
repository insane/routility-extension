(function () {
  'use strict';

  const { el, formatNumber, verifiedBadge, request, json, presence } = window.RoUtilityUI;
  const { lt, ltn } = window.RoUtilityI18n;
  const SKIP = '.routility-hovercard, #rgu-shell, .creator-preview, #header, .rbx-header, #navigation, .rbx-left-col, .friends-carousel-container, .friend-carousel-container, .navbar-search, [role="dialog"], .modal, .routility-search-menu';
  const OPEN_DELAY = 450;
  const TILE_DELAY = 120;
  const TTL = 2 * 60 * 1000;
  const cache = new Map();
  let on = true;
  let timer = null;
  let hideTimer = null;
  let pending = null;
  let card = null;
  let cardFor = null;

  chrome.storage.local.get('routilitySettings', (s) => { on = (s.routilitySettings || {}).profilePreviews !== false; });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes.routilitySettings) return;
    on = (changes.routilitySettings.newValue || {}).profilePreviews !== false;
    if (!on) close();
  });

  let insightCsrf = '';

  async function friendsSince(id) {
    const url = 'https://apis.roblox.com/profile-insights-api/v1/multiProfileInsights';
    const body = JSON.stringify({ userIds: [Number(id)], rankingStrategy: 'tc_info_boost', count: 8 });
    for (let i = 0; i < 2; i++) {
      try {
        const r = await fetch(url, { method: 'POST', credentials: 'include', headers: Object.assign({ 'content-type': 'application/json' }, insightCsrf ? { 'x-csrf-token': insightCsrf } : {}), body });
        if (r.status === 403 && r.headers.get('x-csrf-token')) { insightCsrf = r.headers.get('x-csrf-token'); continue; }
        if (!r.ok) return null;
        const d = await r.json();
        const u = (d.userInsights || []).find(x => String(x.targetUser) === String(id));
        const age = ((u && u.profileInsights) || []).map(p => p.friendshipAgeInsight).find(Boolean);
        const sec = Number(age && age.friendsSinceDateTime && age.friendsSinceDateTime.seconds);
        return sec > 0 ? new Date(sec * 1000).toISOString() : null;
      } catch {
        return null;
      }
    }
    return null;
  }

  function userId(a) {
    const m = (a.getAttribute('href') || '').match(/^(?:https:\/\/www\.roblox\.com)?\/users\/(\d+)\/profile/i);
    return m ? m[1] : null;
  }

  function me() {
    return document.querySelector('meta[name="user-data"]')?.dataset.userid || '';
  }

  function load(id) {
    const hit = cache.get(id);
    if (hit && Date.now() - hit.at < TTL) return hit.job;
    const job = (async () => {
      const [user, heads, pres, friends, followers, mine, bio] = await Promise.all([
        json(`https://users.roblox.com/v1/users/${id}`),
        request({ type: 'getHeadshots', ids: [id] }),
        presence([id]),
        json(`https://friends.roblox.com/v1/users/${id}/friends/count`),
        json(`https://friends.roblox.com/v1/users/${id}/followers/count`),
        window.RoUtilitySearch?.myFriends ? window.RoUtilitySearch.myFriends().catch(() => []) : [],
        Promise.race([window.RoUtilityUI.profileBio(id), new Promise(done => setTimeout(done, 2500))]),
      ]);
      if (!user || !user.id) return null;
      const friend = (mine || []).some(f => String(f.id) === String(id));
      const out = {
        since: null,
        sinceJob: null,
        bio: bio || user.description || '',
        user,
        head: (heads || {})[id] || '',
        presence: pres.get(String(id)) || null,
        friends: friends && typeof friends.count === 'number' ? friends.count : null,
        followers: followers && typeof followers.count === 'number' ? followers.count : null,
        friend,
      };
      if (friend) {
        out.sinceJob = friendsSince(id).then((since) => {
          out.since = since;
          out.sinceJob = null;
          return since;
        });
      }
      return out;
    })();
    const entry = { at: Date.now(), job, data: null };
    cache.set(id, entry);
    job.then((d) => {
      entry.data = d;
      if (!d) cache.delete(id);
    });
    return job;
  }

  function age(iso) {
    const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
    if (!(days >= 0)) return '';
    if (days < 31) return ltn(days, '{n} day', '{n} days');
    const years = Math.floor(days / 365.25);
    if (years < 1) {
      const months = Math.floor(days / 30.44);
      return ltn(months, '{n} month', '{n} months');
    }
    return ltn(years, '{n} year', '{n} years');
  }

  function joined(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return lt('Joined {date}, {age}', { date: d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }), age: age(iso) });
  }

  function status(p, banned) {
    if (banned) return { kind: 'banned', text: lt('Banned') };
    const type = p ? p.userPresenceType : 0;
    if (type === 2) return { kind: 'game', text: p.lastLocation ? lt('Playing {game}', { game: p.lastLocation }) : lt('In a game'), place: p.rootPlaceId || p.placeId };
    if (type === 3) return { kind: 'studio', text: p.lastLocation && !/^studio$/i.test(String(p.lastLocation).trim()) ? lt('In Studio, {game}', { game: p.lastLocation }) : lt('In Studio') };
    if (type === 1) return { kind: 'online', text: lt('Online') };
    return { kind: 'offline', text: lt('Offline') };
  }

  function skeleton() {
    const body = el('div', 'routility-hc-body');
    const top = el('div', 'routility-hc-top');
    top.appendChild(el('span', 'routility-sk routility-hc-sk-face'));
    const names = el('div', 'routility-hc-names');
    names.append(el('span', 'routility-sk routility-hc-sk-line'), el('span', 'routility-sk routility-hc-sk-line routility-hc-sk-short'));
    top.appendChild(names);
    body.append(top, el('span', 'routility-sk routility-hc-sk-line routility-hc-sk-wide'), el('span', 'routility-sk routility-hc-sk-line routility-hc-sk-mid'));
    return body;
  }

  function sinceLine(since) {
    const meta = el('div', 'routility-hc-meta routility-hc-since', lt('Friends since {date}, {age}', { date: new Date(since).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }), age: age(since) }));
    meta.dataset.rtTip = window.RoUtilityUI.exactTime(since);
    return meta;
  }

  function filled(id, d) {
    const u = d.user;
    const body = el('div', 'routility-hc-body routility-hc-in');
    const top = el('a', 'routility-hc-top');
    top.href = `https://www.roblox.com/users/${id}/profile`;
    const faceBox = el('span', 'routility-hc-face-box');
    const face = el('span', 'thumbnail-2d-container routility-hc-face');
    if (d.head) {
      const img = el('img');
      img.alt = '';
      img.src = d.head;
      face.appendChild(img);
    }
    faceBox.appendChild(face);
    const st = status(d.presence, u.isBanned);
    if (st.kind !== 'offline' && st.kind !== 'banned') faceBox.appendChild(el('span', `routility-hc-dot routility-hc-${st.kind}`));
    top.appendChild(faceBox);
    const names = el('div', 'routility-hc-names');
    const name = el('div', 'routility-hc-name');
    name.appendChild(el('span', 'text-truncate-end', u.displayName || u.name));
    if (u.hasVerifiedBadge) name.appendChild(verifiedBadge());
    names.appendChild(name);
    const handle = el('div', 'routility-hc-user');
    handle.appendChild(el('span', 'text-truncate-end', '@' + u.name));
    if (d.friend) handle.appendChild(el('span', 'routility-hc-tag', lt('Friend')));
    names.appendChild(handle);
    top.appendChild(names);
    body.appendChild(top);
    const line = st.place ? el('a', `routility-hc-status routility-hc-status-${st.kind}`) : el('div', `routility-hc-status routility-hc-status-${st.kind}`);
    if (st.place) line.href = `https://www.roblox.com/games/${st.place}`;
    line.textContent = st.text;
    body.appendChild(line);
    const counts = [];
    if (d.friends !== null) counts.push(ltn(d.friends, '{n} friend', '{n} friends', { n: formatNumber(d.friends) }));
    if (d.followers !== null) counts.push(ltn(d.followers, '{n} follower', '{n} followers', { n: formatNumber(d.followers) }));
    if (counts.length) body.appendChild(el('div', 'routility-hc-meta', counts.join(', ')));
    const j = joined(u.created);
    if (j) body.appendChild(el('div', 'routility-hc-meta', j));
    if (d.since) body.appendChild(sinceLine(d.since));
    else if (d.sinceJob) {
      const wait = el('span', 'routility-sk routility-hc-sk-line routility-hc-sk-mid');
      body.appendChild(wait);
      d.sinceJob.then(since => (since ? wait.replaceWith(sinceLine(since)) : wait.remove()));
    }
    const bio = d.bio.trim();
    if (bio) body.appendChild(el('div', 'routility-hc-bio', bio));
    return body;
  }

  function place(anchor) {
    if (!card) return;
    const r = anchor.getBoundingClientRect();
    const w = card.offsetWidth;
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    card.style.left = Math.round(Math.max(8, Math.min(vw - w - 8, r.left))) + 'px';
    if (card.dataset.side === 'above' || (!card.dataset.side && vh - r.bottom < 260 && r.top > vh - r.bottom)) {
      card.dataset.side = 'above';
      card.style.top = '';
      card.style.bottom = Math.round(vh - r.top + 6) + 'px';
    } else {
      card.dataset.side = 'below';
      card.style.bottom = '';
      card.style.top = Math.round(r.bottom + 6) + 'px';
    }
  }

  async function open(anchor, id) {
    close();
    if (!anchor.isConnected) return;
    cardFor = anchor;
    card = el('div', 'routility-injected routility-hovercard bg-surface-100 stroke-muted stroke-standard radius-large shadow-transient-high');
    card.setAttribute('role', 'tooltip');
    const job = load(id);
    const current = card;
    let ready = null;
    job.then(d => { ready = d; });
    await Promise.resolve();
    if (card !== current) return;
    if (ready) current.appendChild(filled(id, ready));
    else current.appendChild(skeleton());
    document.body.appendChild(current);
    place(anchor);
    if (ready) return;
    const d = await job;
    if (card !== current) return;
    if (!d) return close();
    current.textContent = '';
    current.appendChild(filled(id, d));
    place(anchor);
  }

  function close() {
    clearTimeout(hideTimer);
    card?.remove();
    card = null;
    cardFor = null;
  }

  function scheduleClose() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(close, 180);
  }

  document.addEventListener('mouseover', (e) => {
    if (!on) return;
    const t = e.target;
    if (card && card.contains(t)) {
      clearTimeout(hideTimer);
      return;
    }
    const a = t.closest?.('a[href*="/users/"]');
    if (a && a === cardFor) {
      clearTimeout(hideTimer);
      return;
    }
    if (!a || a === pending) return;
    const id = userId(a);
    if (!id || id === me() || a.closest(SKIP)) return;
    const here = RoUtilityPath().match(/^\/users\/(\d+)\/profile/i);
    if (here && here[1] === id && !a.closest('.routility-mutual-pop')) return;
    clearTimeout(timer);
    pending = a;
    const quick = !!card;
    if (quick) clearTimeout(hideTimer);
    timer = setTimeout(() => {
      pending = null;
      if (a.matches(':hover')) open(a, id);
      else if (quick) scheduleClose();
    }, quick ? 90 : OPEN_DELAY);
  });

  document.addEventListener('mouseout', (e) => {
    const from = e.target.closest?.('a[href*="/users/"], .routility-hovercard');
    if (!from) return;
    const to = e.relatedTarget;
    if (to && from.contains(to)) return;
    if (from === pending) {
      clearTimeout(timer);
      pending = null;
    }
    if (card && (from === cardFor || from === card) && !(to && (card.contains(to) || cardFor?.contains(to)))) scheduleClose();
  });

  function stat(label, value, tip) {
    const cell = el('div', 'routility-hc-stat');
    cell.append(el('span', 'text-caption-medium content-muted', label), el('span', 'text-label-medium content-emphasis text-truncate-end', value));
    if (tip) cell.dataset.rtTip = tip;
    return cell;
  }

  function stats(d) {
    const day = iso => new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    const cells = [];
    if (d.friends !== null) cells.push(stat(lt('Friends'), formatNumber(d.friends)));
    if (d.followers !== null) cells.push(stat(lt('Followers'), formatNumber(d.followers)));
    if (!isNaN(new Date(d.user.created))) cells.push(stat(lt('Joined'), day(d.user.created), age(d.user.created)));
    const since = v => stat(lt('Friends Since'), day(v), window.RoUtilityUI.exactTime(v));
    if (d.since) cells.push(since(d.since));
    else if (d.sinceJob) {
      const wait = skeletonStat();
      cells.push(wait);
      d.sinceJob.then(v => (v ? wait.replaceWith(since(v)) : wait.remove()));
    }
    return cells;
  }

  function skeletonStats() {
    return [0, 1, 2, 3].map(skeletonStat);
  }

  function skeletonStat() {
    const cell = el('div', 'routility-hc-stat');
    cell.append(el('span', 'routility-sk routility-hc-sk-label'), el('span', 'routility-sk routility-hc-sk-value'));
    return cell;
  }

  const onHome = () => /^\/(home)?\/?$/i.test(RoUtilityPath());
  let tileId = null;
  let tileTimer = 0;
  document.addEventListener('mouseover', (e) => {
    const tile = on && onHome() && e.target.closest?.('.friends-carousel-tile');
    const id = tile && tileUser(tile);
    if (!id || id === tileId) return;
    tileId = id;
    clearTimeout(tileTimer);
    tileTimer = setTimeout(() => { if (tile.matches(':hover')) load(id); }, TILE_DELAY);
    queueMicrotask(check);
  }, true);

  function tileUser(tile) {
    const a = tile.querySelector('a[href*="/users/"]');
    return a ? userId(a) : null;
  }

  function menuOwner(menu) {
    const r = menu.getBoundingClientRect();
    if (!r.width) return tileId;
    const mid = r.left + r.width / 2;
    let best = null;
    let gap = Infinity;
    for (const tile of document.querySelectorAll('.friends-carousel-tile')) {
      const t = tile.getBoundingClientRect();
      const center = t.left + t.width / 2;
      const off = Math.abs(center - mid);
      if (t.width && center >= r.left && center <= r.right && off < gap && t.top < r.top) {
        gap = off;
        best = tile;
      }
    }
    return (best && tileUser(best)) || tileId;
  }

  function embed(menu, id) {
    menu.dataset.routilityHc = id;
    const box = el('div', 'routility-injected routility-hc-embed');
    const fill = (d) => {
      box.textContent = '';
      box.append(...stats(d));
      box.classList.add('routility-hc-in');
    };
    const follow = () => load(id).then((d) => {
      if (!box.isConnected || menu.dataset.routilityHc !== id) return;
      if (d) return fill(d);
      menu.dataset.routilityHcFail = id;
      box.remove();
    });
    const hit = cache.get(id);
    if (hit && hit.data && Date.now() - hit.at < TTL) fill(hit.data);
    else {
      box.append(...skeletonStats());
      setTimeout(() => { if (box.isConnected) follow(); }, TILE_DELAY);
    }
    const actions = menu.querySelector('.in-game-friend-card--iarc > .in-game-friend-card-actions');
    if (actions) {
      box.classList.add('routility-hc-embed-game');
      actions.before(box);
    } else menu.prepend(box);
  }

  function check() {
    if (!on || !tileId || !onHome()) return;
    for (const menu of document.querySelectorAll('.friend-tile-dropdown')) {
      const id = menuOwner(menu);
      if (id && menu.dataset.routilityHcFail !== id && (menu.dataset.routilityHc !== id || !menu.querySelector('.routility-hc-embed'))) {
        menu.querySelector('.routility-hc-embed')?.remove();
        embed(menu, id);
      }
    }
  }

  const FRIEND = '.friends-carousel-tile, .friend-tile-dropdown';
  let lastTile = null;
  let resting = false;

  function nudge(type, target, related) {
    target.dispatchEvent(new MouseEvent(type, { bubbles: true, relatedTarget: related }));
  }

  function dropMenu() {
    const menu = document.querySelector('.friend-tile-dropdown');
    const row = menu && lastTile && lastTile.isConnected && lastTile.parentElement;
    if (!row) return false;
    nudge('mouseout', lastTile.querySelector('a, img') || lastTile, row);
    nudge('mouseout', menu, row);
    return true;
  }

  document.addEventListener('mouseover', (e) => {
    if (!e.isTrusted || !onHome()) return;
    const tile = e.target.closest?.('.friends-carousel-tile');
    if (tile) lastTile = tile;
    else if (lastTile && !e.target.closest?.(FRIEND)) {
      const gone = lastTile;
      setTimeout(() => { if (lastTile === gone && !document.querySelector('.friends-carousel-tile:hover, .friend-tile-dropdown:hover')) dropMenu(); }, 150);
    }
  }, true);
  document.addEventListener('mouseout', (e) => {
    if (e.isTrusted && !e.relatedTarget && onHome() && e.target.closest?.(FRIEND)) dropMenu();
  }, true);
  window.addEventListener('blur', (e) => {
    if (e.target === window && onHome() && dropMenu()) resting = true;
  });
  document.addEventListener('mousemove', (e) => {
    if (!resting || !e.isTrusted) return;
    resting = false;
    const tile = e.target.closest?.('.friends-carousel-tile');
    if (tile && tile.parentElement) nudge('mouseout', tile.parentElement, e.target);
  }, { capture: true, passive: true });

  new MutationObserver(window.RoUtilityUI.onFrame(check)).observe(document.documentElement, { childList: true, subtree: true });

  document.addEventListener('mousedown', (e) => {
    if (card && !card.contains(e.target)) close();
  }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  window.addEventListener('scroll', () => { if (card) close(); }, true);
  window.addEventListener('popstate', close);

  window.RoUtilityHoverCard = { close, age };
})();

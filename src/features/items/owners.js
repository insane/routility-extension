(function () {
  'use strict';

  const { el, dropdown } = window.RoUtilityUI;
  const { lt, ltn, LT } = window.RoUtilityI18n;
  const PAGE_SIZE = 10;
  const STATE_LAYER = 'absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)] group-disabled/interactable:bg-none';
  const FILTERS = [
    { value: 'all', name: LT('All') },
    { value: 'premium', name: LT('Plus/Premium') },
    { value: 'hoards', name: LT('Hoards') },
    { value: 'terminated', name: LT('Terminated') },
  ];

  let state = null;

  function send(msg) {
    return window.RoUtilityUI.request(msg);
  }

  function ago(ts) {
    const s = Math.max(0, Date.now() / 1000 - ts);
    const units = [
      [31536000, n => ltn(n, '{n} year ago', '{n} years ago')],
      [2592000, n => ltn(n, '{n} month ago', '{n} months ago')],
      [604800, n => ltn(n, '{n} week ago', '{n} weeks ago')],
      [86400, n => ltn(n, '{n} day ago', '{n} days ago')],
      [3600, n => ltn(n, '{n} hour ago', '{n} hours ago')],
      [60, n => ltn(n, '{n} minute ago', '{n} minutes ago')],
    ];
    for (const [size, text] of units) {
      const n = Math.floor(s / size);
      if (n >= 1) return text(n);
    }
    return lt('just now');
  }

  function presenceText(row) {
    if (row.presence === 'InStudio') return lt('In Studio');
    if (row.presence === 'InGame') return lt('In game');
    if (row.presence === 'Online') return lt('Online');
    return row.last_online ? lt('Online {time}', { time: ago(row.last_online) }) : null;
  }

  function myUserId() {
    return document.querySelector('meta[name="user-data"]')?.dataset.userid || null;
  }

  function filterOptions(counts) {
    return FILTERS.filter(f => f.value !== 'terminated' || (counts && counts.terminated > 0)).map(f => ({
      value: f.value,
      label: counts && counts[f.value] != null ? lt('{name} ({count})', { name: lt(f.name), count: window.RoUtilityUI.formatNumber(counts[f.value]) }) : lt(f.name),
    }));
  }

  function setFace(li, src) {
    const thumb = li.querySelector('.thumbnail-2d-container');
    if (!thumb || !src || thumb.firstChild) return;
    const img = el('img');
    img.src = src;
    img.alt = '';
    thumb.appendChild(img);
  }

  async function loadFaces(shown) {
    const known = shown.filter(x => x.row.owner_id != null && x.row.owner_name);
    if (!known.length) return;
    const heads = (await send({ type: 'getHeadshots', ids: [...new Set(known.map(x => String(x.row.owner_id)))] })) || {};
    for (const x of known) setFace(x.li, heads[String(x.row.owner_id)]);
  }

  async function markTerminated(shown) {
    const known = shown.filter(x => !x.row.terminated && /^\d+$/.test(String(x.row.owner_id ?? '')) && x.row.owner_name);
    if (!known.length) return;
    const ids = [...new Set(known.map(x => Number(x.row.owner_id)))];
    const r = await window.RoUtilityUI.robloxSend('https://users.roblox.com/v1/users', { userIds: ids, excludeBannedUsers: true }, 'POST');
    const res = r && r.ok ? await r.json() : null;
    if (!res || !Array.isArray(res.data)) return;
    const active = new Set(res.data.map(u => String(u.id)));
    for (const x of known) {
      if (active.has(String(x.row.owner_id)) || x.li.querySelector('.routility-owner-terminated')) continue;
      x.li.querySelector('.item-reseller-container')?.appendChild(el('span', 'routility-hc-tag routility-owner-terminated', lt('Terminated')));
      x.li.querySelector('.routility-trade-button')?.remove();
    }
  }

  async function nameFriends(s, hidden, me) {
    const copies = await friendCopies(s);
    if (state !== s) return;
    const named = [];
    for (const x of hidden) {
      const f = copies.get(String(x.row.uaid));
      if (!f || !x.li.isConnected) continue;
      const row = Object.assign({}, x.row, { owner_id: String(f.id), owner_name: f.name, friend: true });
      const li = ownerRow(row, me);
      x.li.replaceWith(li);
      named.push({ row, li });
    }
    await loadFaces(named);
  }

  function ownerRow(row, me) {
    const title = document.querySelector('.item-details-info-header h1, #item-container h1, .item-name-container h1')?.textContent || '';
    const medal = row.serial != null ? { one: 'gold', second: 'silver', third: 'bronze' }[window.RoUtilityUI.serialKind(row.serial, title)] : '';
    const li = el('li', 'reseller-item list-item routility-owner-row' + (medal ? ' routility-owner-medal routility-owner-' + medal : ''));
    const ownerId = row.owner_id != null ? String(row.owner_id) : '';
    const known = /^\d+$/.test(ownerId) && !!row.owner_name;
    const profile = known ? `https://www.roblox.com/users/${ownerId}/profile` : null;

    const avatar = el(known ? 'a' : 'span', 'list-header reseller-item-avatar');
    if (known) avatar.href = profile;
    const face = el('span', 'thumbnail-2d-container avatar-headshot-md');
    if (!known) {
      face.classList.add('routility-owner-noface');
      const x = el('span', 'icon icon-regular-x');
      x.setAttribute('aria-hidden', 'true');
      face.appendChild(x);
    }
    avatar.appendChild(face);
    li.appendChild(avatar);

    const info = el('div', 'resale-info');
    const nameWrap = el('div', 'item-reseller-container');
    if (known) {
      const a = el('a', 'text-name username', row.owner_name);
      a.href = profile;
      nameWrap.appendChild(a);
      if (row.friend) nameWrap.appendChild(el('span', 'routility-hc-tag routility-owner-friend', lt('Friend')));
    } else {
      nameWrap.appendChild(el('span', 'username routility-owner-private', lt('Private / Hidden')));
    }
    if (row.on_hold) nameWrap.append(...window.RoUtilityUI.tagIcons(null, true));
    if (row.terminated) nameWrap.appendChild(el('span', 'routility-hc-tag routility-owner-terminated', lt('Terminated')));
    const tags = Array.isArray(row.trade_tags) ? row.trade_tags : [{ tag: row.trade_tag, ask: row.trade_ask }];
    nameWrap.append(...tags.map(t => window.RoUtilityUI.tradeTag(t.tag, Number(t.ask), t.n)));
    info.appendChild(nameWrap);

    const details = [];
    if (row.hoard_count > 1) details.push(ltn(row.hoard_count, '{n} copy', '{n} copies'));
    const presence = known && presenceText(row);
    if (presence) details.push(presence);
    info.appendChild(el('span', 'separator', '-'));
    info.appendChild(el('span', 'font-caption-body serial-number'));
    const serial = el('span', row.serial != null ? 'routility-owner-serial' : '');
    serial.appendChild(window.RoUtilityUI.serialText(row.serial != null ? lt('Serial #{serial}', { serial: row.serial }) : lt('Serial N/A'), title));
    info.lastChild.append(serial, details.length ? ', ' + details.join(', ') : '');

    const since = el('div', 'reseller-price-container routility-owned-since');
    if (row.ts) since.appendChild(el('span', 'font-caption-body', lt('Owned {time}', { time: ago(row.ts) })));
    info.appendChild(since);
    li.appendChild(info);

    const buttons = el('div', 'reseller-buttons-container');
    if (known && ownerId !== me && !row.terminated) {
      const trade = el('button', 'btn-min-width btn-buy-md routility-trade-button', lt('Trade'));
      trade.type = 'button';
      trade.addEventListener('click', () => {
        location.href = `https://www.roblox.com/users/${ownerId}/trade`;
      });
      buttons.appendChild(trade);
    }
    li.appendChild(buttons);
    return li;
  }

  function friendCopies(s) {
    if (!s.friendJob) {
      s.friendJob = (async () => {
        const map = new Map();
        const friends = window.RoUtilityItemExtras?.friendOwners ? await window.RoUtilityItemExtras.friendOwners(s.itemId) : [];
        if (!friends.length) {
          s.friendJob = null;
          return map;
        }
        const list = friends.slice(0, 60);
        let next = 0;
        const worker = async () => {
          while (next < list.length && state === s) {
            const f = list[next++];
            try {
              const res = await fetch(`https://inventory.roblox.com/v1/users/${f.id}/items/Asset/${s.itemId}`, { credentials: 'include' });
              const d = res.ok ? await res.json() : null;
              for (const x of (d && d.data) || []) if (x.instanceId) map.set(String(x.instanceId), f);
            } catch {}
          }
        };
        await Promise.all(Array.from({ length: 6 }, worker));
        return map;
      })();
    }
    return s.friendJob;
  }

  async function load(reset) {
    const s = state;
    if (!s) return;
    if (!reset && s.loading) return;
    const token = ++s.token;
    s.loading = true;
    if (reset) {
      s.page = 0;
      s.list.textContent = '';
    }
    s.empty.hidden = true;
    s.more.hidden = true;
    s.spinner.hidden = false;
    if (s.page === 0 && !s.friendJob) friendCopies(s).catch(() => {});
    const data = await send({ type: 'getOwners', id: s.itemId, filter: s.filter, page: s.page });
    if (state !== s || token !== s.token) return;
    s.spinner.hidden = true;
    s.loading = false;
    if (!data) {
      s.empty.textContent = lt('Couldn’t load owners right now. Try again in a minute.');
      s.empty.hidden = false;
      s.more.hidden = s.list.children.length === 0;
      return;
    }
    if (data.counts) {
      s.counts = data.counts;
      s.filterDropdown.setOptions(filterOptions(s.counts));
      chipLabel(s);
    }
    const me = myUserId();
    const banned = s.filter === 'terminated';
    const shown = data.uaids.map(x => (banned ? { ...x, terminated: true } : x)).map(row => ({ row, li: ownerRow(row, me) }));
    s.list.append(...shown.map(x => x.li));
    loadFaces(shown).catch(() => {});
    markTerminated(shown).catch(() => {});
    const hidden = shown.filter(x => x.row.owner_id == null && !x.row.terminated);
    if (hidden.length) nameFriends(s, hidden, me).catch(() => {});
    s.page += 1;
    s.more.hidden = !data.hasMore;
    s.empty.textContent = lt('No owners to show.');
    s.empty.hidden = s.list.children.length > 0;
  }

  function chipLabel(s) {
    if (!s.chip) return;
    s.chip.lastChild.textContent = s.counts && s.counts.all ? ltn(s.counts.all, '{count} Owner', '{count} Owners', { count: window.RoUtilityUI.formatNumber(s.counts.all) }) : lt('Owners');
  }

  function placeChip(s) {
    const host = document.querySelector('.favorites-button-container')?.parentElement;
    if (!host || host.querySelector('.routility-owners-chip')) return;
    const chip = s.chip = el('button', 'relative clip group/interactable focus-visible:outline-focus cursor-pointer flex justify-center items-center radius-circle stroke-none padding-left-medium padding-right-medium height-800 text-label-medium bg-shift-300 content-action-utility routility-injected routility-owners-chip');
    chip.type = 'button';
    const layer = el('div', STATE_LAYER);
    layer.setAttribute('aria-hidden', 'true');
    chip.append(layer, el('span', 'padding-y-xsmall text-no-wrap'));
    chipLabel(s);
    chip.addEventListener('click', show);
    host.classList.add('routility-friendsown-host');
    const friends = host.querySelector('.routility-friendsown-chip');
    if (friends) friends.after(chip);
    else host.appendChild(chip);
  }

  function show() {
    const s = state;
    if (!s || !s.section) return;
    const changed = s.filter !== 'all';
    s.filter = 'all';
    s.filterDropdown?.setValue('all');
    s.mode = 'owners';
    s.modeDropdown?.setValue('owners');
    if (s.loadedOnce && changed) load(true);
    applyMode();
    s.section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function applyMode() {
    const s = state;
    if (!s || !s.section) return;
    const owners = s.mode === 'owners';
    s.section.classList.toggle('routility-owners-mode', owners);
    if (owners && !s.loadedOnce) {
      s.loadedOnce = true;
      load(true);
    }
  }

  function ensureInjected() {
    const s = state;
    if (!s) return;
    const section = document.querySelector('#resellers');
    const header = section?.querySelector('.container-header');
    const content = section?.querySelector('.section-content');
    if (!header || !content) return;
    placeChip(s);
    if (section === s.section && header.querySelector('.routility-owners-mode-dropdown') && content.contains(s.panel)) {
      if (section.classList.contains('routility-owners-mode') !== (s.mode === 'owners')) applyMode();
      return;
    }

    s.section = section;
    header.querySelectorAll('.routility-injected').forEach(n => n.remove());

    const modeDropdown = s.modeDropdown = dropdown(
      [{ value: 'resellers', label: lt('Resellers') }, { value: 'owners', label: lt('Owners') }],
      s.mode,
      (mode) => { s.mode = mode; applyMode(); },
      'routility-owners-mode-dropdown'
    );
    s.filterDropdown = dropdown(filterOptions(s.counts), s.filter, (filter) => { s.filter = filter; load(true); }, 'routility-owners-filter');
    header.prepend(s.filterDropdown, modeDropdown);
    header.appendChild(el('h2', 'routility-owners-title routility-injected', lt('Owners')));

    content.appendChild(s.panel);
    window.RoUtilityUI.mark('owners');
    applyMode();
  }

  function buildPanel(s) {
    s.panel = el('div', 'routility-owners routility-injected');
    const wrap = el('div', 'resellers');
    s.list = el('ul', 'vlist');
    wrap.appendChild(s.list);
    s.panel.appendChild(wrap);
    s.spinner = el('span', 'spinner spinner-default routility-owners-spinner');
    s.spinner.hidden = true;
    s.panel.appendChild(s.spinner);
    s.empty = el('p', 'section-content-off routility-owners-empty', lt('No owners to show.'));
    s.empty.hidden = true;
    s.panel.appendChild(s.empty);
    s.more = el('button', 'btn-control-sm routility-see-more', lt('See More'));
    s.more.type = 'button';
    s.more.hidden = true;
    s.more.addEventListener('click', () => load(false));
    s.panel.appendChild(s.more);
  }

  function teardown() {
    if (!state) return;
    state.observer?.disconnect();
    state.section?.classList.remove('routility-owners-mode');
    document.querySelectorAll('.routility-owners-chip').forEach(n => n.remove());
    state = null;
  }

  function setup(itemId) {
    teardown();
    const s = {
      itemId,
      mode: 'resellers',
      filter: 'premium',
      page: 0,
      counts: null,
      loading: false,
      loadedOnce: false,
      token: 0,
      section: null,
    };
    buildPanel(s);
    state = s;
    send({ type: 'getOwners', id: itemId, filter: 'premium', page: 0 }).then((data) => {
      if (state !== s || !data || !data.counts || s.counts) return;
      s.counts = data.counts;
      s.filterDropdown?.setOptions(filterOptions(s.counts));
      chipLabel(s);
    });
    s.observer = new MutationObserver(window.RoUtilityUI.onFrame(ensureInjected));
    s.observer.observe(document.querySelector('#item-details-container') || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    ensureInjected();
  }

  window.RoUtilityOwners = { setup, teardown };
})();

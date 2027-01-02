if (typeof importScripts === 'function') importScripts('../core/net.js');
const FIREFOX = typeof browser !== 'undefined' && typeof browser.runtime?.getBrowserInfo === 'function';
const API_BASE = 'https://routility.io/api/public';
const FORUM_API = 'https://routility.io/api/forum';
const SITE_API = 'https://routility.io/api';
const FORUM_PATH = /^\/(forums|search|forums\/[a-z0-9-]{1,40}\/threads|threads\/\d{1,20}|users\/\d{1,20})$/;
const FORUM_WRITE = /^\/(threads|threads\/\d{1,20}\/posts|posts\/\d{1,20}\/report)$/;
const FORUM_AUTH_KEY = 'routilityForumAuth';
const REPORT_REASONS = ['spam', 'inappropriate', 'personal-info', 'other'];

function forumAuth() {
  return new Promise(resolve => chrome.storage.local.get(FORUM_AUTH_KEY, st => {
    const a = st[FORUM_AUTH_KEY];
    if (!a || typeof a.token !== 'string' || !a.token) return resolve(null);
    if (a.expiresAt && Date.parse(a.expiresAt) <= Date.now()) {
      chrome.storage.local.remove(FORUM_AUTH_KEY);
      return resolve(null);
    }
    resolve(a);
  }));
}

const SOCIAL_API = SITE_API + '/social';
const SOCIAL_SYNC_KEY = 'routilitySocialAccounts';
const socialBadgeCache = new Map();

let socialKeyJob = Promise.resolve();

function socialKey(me) {
  const job = socialKeyJob.then(async () => {
    const st = await chrome.storage.local.get('routilitySocialKeys');
    const keys = st.routilitySocialKeys && typeof st.routilitySocialKeys === 'object' ? st.routilitySocialKeys : {};
    if (typeof keys[me] === 'string' && /^[0-9a-f]{64}$/.test(keys[me])) return keys[me];
    keys[me] = [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('');
    await chrome.storage.local.set({ routilitySocialKeys: keys });
    return keys[me];
  });
  socialKeyJob = job.catch(() => {});
  return job;
}

async function socialCall(path, method, body) {
  const me = await signedInUser();
  if (!me) return { status: 401, data: null };
  const headers = { 'x-routility-user': String(me), 'x-routility-key': await socialKey(String(me)) };
  const auth = await forumAuth();
  if (auth && String(auth.userId) === String(me)) headers.authorization = 'Bearer ' + auth.token;
  if (body) headers['content-type'] = 'application/json';
  try {
    const res = await fetch(SOCIAL_API + path, { method, credentials: 'omit', cache: 'no-store', headers, body: body ? JSON.stringify(body) : undefined });
    let data = null;
    try { data = await res.json(); } catch {}
    if (res.status === 401 && data && data.error === 'not_verified' && !headers.authorization) {
      const accounts = await socialAccounts();
      if (accounts[me]) {
        delete accounts[me];
        await chrome.storage.local.set({ [SOCIAL_SYNC_KEY]: { accounts } });
      }
    }
    const wait = Number(res.headers.get('Retry-After'));
    return { status: res.status, data, retryAfter: Number.isFinite(wait) && wait > 0 ? wait : 0 };
  } catch {
    return { status: 0, data: null, retryAfter: 0 };
  }
}

async function socialBadges(ids) {
  const now = Date.now();
  const out = {};
  const need = [];
  for (const id of ids) {
    const hit = socialBadgeCache.get(id);
    if (hit && now - hit.at < 600000) {
      if (hit.v) out[id] = hit.v;
    } else need.push(id);
  }
  const parts = [];
  for (let i = 0; i < need.length; i += 100) parts.push(need.slice(i, i + 100));
  const results = await Promise.all(parts.map(part => getJson(`${SOCIAL_API}/badges?ids=${part.join(',')}`).catch(() => null)));
  for (const [at, part] of parts.entries()) {
    const data = results[at];
    if (!data || !data.users || typeof data.users !== 'object') return null;
    for (const id of part) {
      const u = data.users[id];
      const v = u ? { messages: !!u.messages } : null;
      socialBadgeCache.set(id, { at: now, v });
      if (v) out[id] = v;
    }
  }
  if (socialBadgeCache.size > 5000) socialBadgeCache.clear();
  return out;
}

async function socialMinor() {
  const r = await authJson('https://users.roblox.com/v1/users/authenticated/age-bracket');
  if (!r || !r.data || typeof r.data.ageBracket !== 'number') return null;
  return r.data.ageBracket !== 0;
}

async function socialAccounts() {
  const st = (await chrome.storage.local.get(SOCIAL_SYNC_KEY))[SOCIAL_SYNC_KEY];
  return st && typeof st === 'object' && st.accounts && typeof st.accounts === 'object' ? st.accounts : {};
}

async function socialState() {
  const me = await signedInUser();
  const minor = me ? await socialMinor() : null;
  const accounts = await socialAccounts();
  return { me, minor, verified: !!me && !!accounts[me] };
}

async function socialSync(force) {
  const me = await signedInUser();
  if (!me) return { ok: false, reason: 'signedOut' };
  const minor = await socialMinor();
  if (minor === null) return { ok: false, reason: 'age' };
  const accounts = await socialAccounts();
  const prev = accounts[me];
  const auth = await forumAuth();
  const signed = !!auth && String(auth.userId) === String(me);
  if (!prev && !signed) return { ok: false, reason: 'unverified' };
  const s = (await chrome.storage.local.get('routilitySettings')).routilitySettings || {};
  const want = { showBadge: s.socialBadge !== false, allowMessages: s.socialBadge !== false && s.socialMessages !== false && !minor };
  const key = JSON.stringify(want);
  if (!force && prev && prev.key === key && Date.now() - prev.at < 864e5) return { ok: true };
  const r = await socialCall('/me', 'PUT', want);
  if (r.status === 401) {
    const next = await socialAccounts();
    delete next[me];
    await chrome.storage.local.set({ [SOCIAL_SYNC_KEY]: { accounts: next } });
    return { ok: false, status: 401, reason: 'unverified' };
  }
  if (r.status !== 200) return { ok: false, status: r.status };
  const next = await socialAccounts();
  next[me] = { key, at: Date.now() };
  await chrome.storage.local.set({ [SOCIAL_SYNC_KEY]: { accounts: next } });
  socialBadgeCache.delete(String(me));
  return { ok: true };
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  const a = changes.routilitySettings;
  const flip = a && ['socialBadge', 'socialMessages'].some(k => ((a.oldValue || {})[k] !== false) !== ((a.newValue || {})[k] !== false));
  if (flip || (changes[FORUM_AUTH_KEY] && changes[FORUM_AUTH_KEY].newValue)) socialSync(true);
});

const ADMIN_KEY = 'routilityAdminCache';
const ADMIN_TTL = 7 * 24 * 60 * 60 * 1000;
const adminInFlight = new Map();

let adminToken = '';
let adminPauseUntil = 0;
let classicFaceMap = null;
function classicFaces() {
  classicFaceMap = classicFaceMap || fetch(chrome.runtime.getURL('assets/data/classic-faces.json')).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
  return classicFaceMap;
}
async function localeDict(lang) {
  const get = (file) => fetch(chrome.runtime.getURL(file)).then(r => (r.ok ? r.json() : null));
  const data = await get(`locales/${lang}.json`);
  if (!Array.isArray(data)) return data;
  const keys = await get('locales/keys.json');
  if (!Array.isArray(keys)) return null;
  const dict = {};
  keys.forEach((k, i) => { if (data[i] != null) dict[k] = data[i]; });
  return dict;
}

async function robloxAdminAsk(id) {
  const body = JSON.stringify({ profileId: String(id), profileType: 'User', components: [{ component: 'UserProfileHeader' }] });
  for (let t = 0; t < 8; t++) {
    const wait = adminPauseUntil - Date.now();
    if (wait > 0) await new Promise(r => setTimeout(r, wait));
    const r = await fetch('https://apis.roblox.com/profile-platform-api/v1/profiles/get', { method: 'POST', credentials: 'include', headers: Object.assign({ 'content-type': 'application/json' }, adminToken ? { 'x-csrf-token': adminToken } : {}), body });
    if (r.status === 403 && r.headers.get('x-csrf-token')) {
      adminToken = r.headers.get('x-csrf-token');
      continue;
    }
    if (r.status === 429) {
      adminPauseUntil = Math.max(adminPauseUntil, Date.now() + (Number(r.headers.get('retry-after')) || 2) * 1000);
      continue;
    }
    if (!r.ok) return null;
    const d = await r.json().catch(() => null);
    const head = d && d.components && d.components.UserProfileHeader;
    return head && typeof head.isRobloxAdmin === 'boolean' ? head.isRobloxAdmin : null;
  }
  return null;
}

async function robloxAdmin(id) {
  if (adminInFlight.has(id)) return adminInFlight.get(id);
  const job = robloxAdminAsk(id)
    .catch(() => null)
    .finally(() => adminInFlight.delete(id));
  adminInFlight.set(id, job);
  return job;
}

async function robloxAdmins(ids) {
  const store = await new Promise(r => chrome.storage.local.get(ADMIN_KEY, s => r(s[ADMIN_KEY] || {})));
  const now = Date.now();
  const todo = ids.filter(id => !store[id] || now - store[id][1] > ADMIN_TTL);
  if (todo.length) {
    const res = new Array(todo.length);
    let next = 0;
    const worker = async () => {
      while (next < todo.length) {
        const k = next++;
        res[k] = await robloxAdmin(todo[k]);
      }
    };
    await Promise.all(Array.from({ length: Math.min(6, todo.length) }, worker));
    todo.forEach((id, k) => { if (res[k] !== null) store[id] = [res[k] ? 1 : 0, now]; });
    const keys = Object.keys(store);
    if (keys.length > 5000) keys.sort((a, b) => store[a][1] - store[b][1]).slice(0, keys.length - 5000).forEach(k => delete store[k]);
    await new Promise(r => chrome.storage.local.set({ [ADMIN_KEY]: store }, r));
  }
  return ids.filter(id => store[id] && store[id][0] === 1);
}

const FORUM_ROLES = ['moderator', 'admin'];
const signInWindows = new Map();
function robloxAuthorize(u) {
  try {
    let a = new URL(u);
    if (a.origin === 'https://www.roblox.com' && /^\/login$/i.test(a.pathname)) a = new URL(a.searchParams.get('returnUrl') || '');
    return a.origin === 'https://apis.roblox.com' && /^\/oauth\/v1\/authorize$/i.test(a.pathname) && a.searchParams.get('state') ? a.href : null;
  } catch (e) {
    return null;
  }
}

async function forumStart(url) {
  try {
    const res = await fetch(url, { credentials: 'omit', cache: 'no-store' });
    if (new URL(res.url).origin === new URL(url).origin) return { res };
    return { open: robloxAuthorize(res.url) || url };
  } catch (e) {}
  const res = await fetch(url, { credentials: 'omit', cache: 'no-store', redirect: 'manual' });
  if (res.type === 'opaqueredirect' || (res.status >= 300 && res.status < 400)) return { open: url };
  return { res };
}

let forumMeCheckedAt = 0;

function forumRole(r) {
  return FORUM_ROLES.includes(r) ? r : null;
}

function forumUser(a) {
  return a ? { userId: String(a.userId || ''), username: String(a.username || ''), displayName: String(a.displayName || a.username || ''), role: forumRole(a.role), expiresAt: a.expiresAt || null } : null;
}

async function forumMeFresh() {
  const a = await forumAuth();
  if (!a) return null;
  if (Date.now() - forumMeCheckedAt < 5 * 60 * 1000) return a;
  const res = await forumFetch('/auth/me', { headers: { authorization: 'Bearer ' + a.token } });
  if (res.status === 401) {
    await new Promise(r => chrome.storage.local.remove(FORUM_AUTH_KEY, r));
    return null;
  }
  if (res.status !== 200 || !res.data) return a;
  forumMeCheckedAt = Date.now();
  const d = res.data;
  const next = Object.assign({}, a, { username: String(d.username || a.username || ''), displayName: String(d.displayName || d.username || a.displayName || ''), role: forumRole(d.role) });
  if (next.username !== a.username || next.displayName !== a.displayName || next.role !== forumRole(a.role)) await new Promise(r => chrome.storage.local.set({ [FORUM_AUTH_KEY]: next }, r));
  return next;
}

async function forumFetch(path, opts) {
  try {
    const res = await fetch(FORUM_API + path, Object.assign({ credentials: 'omit', cache: 'no-store' }, opts));
    const data = await res.json().catch(() => null);
    const wait = Number(res.headers.get('Retry-After'));
    return { status: res.status, data, retryAfter: Number.isFinite(wait) && wait > 0 ? wait : 0 };
  } catch {
    return { status: 0, data: null, retryAfter: 0 };
  }
}

async function siteFetch(path, opts) {
  try {
    const res = await fetch(SITE_API + path, Object.assign({ credentials: 'omit', cache: 'no-store' }, opts));
    const data = await res.json().catch(() => null);
    const wait = Number(res.headers.get('Retry-After'));
    return { status: res.status, data, retryAfter: Number.isFinite(wait) && wait > 0 ? wait : 0 };
  } catch {
    return { status: 0, data: null, retryAfter: 0 };
  }
}

const AD_TAGS = ['any', 'adds', 'upgrade', 'downgrade', 'demand', 'lowballs', 'rares', 'serials', 'rap', 'wishlist', 'robux', 'projecteds'];

function adEntries(list, looking) {
  const out = [];
  let items = 0;
  let tags = 0;
  let asked = false;
  for (const e of Array.isArray(list) ? list : []) {
    if (!e || typeof e !== 'object' || out.length >= 16) continue;
    const id = String(e.asset_id || '');
    if (/^\d{1,20}$/.test(id) && items < 8) {
      out.push({ asset_id: id });
      items++;
    } else if (id.startsWith('robux-')) {
      const robux = Math.floor(Number(e.robux));
      if (robux > 0 && robux < 100000000) out.push({ asset_id: 'robux-1', robux });
    } else if (id.startsWith('usd-')) {
      const usd = Math.round(Number(e.usd) * 100) / 100;
      if (usd > 0 && usd < 10000000) out.push({ asset_id: 'usd-1', usd });
    } else if (looking && !asked && id.startsWith('value-')) {
      const value = Math.floor(Number(e.value));
      if (value > 0 && value < 1000000000) {
        out.push({ asset_id: 'value-1', value });
        asked = true;
      }
    } else if (looking && e.type === 'tag' && AD_TAGS.includes(e.tag) && tags < 4) {
      out.push({ type: 'tag', tag: e.tag });
      tags++;
    } else if (looking && e.type === 'text') {
      const text = String(e.text || '').trim().slice(0, 120);
      if (text) out.push({ type: 'text', text });
    }
  }
  return out;
}

function cleanAd(b) {
  const a = b && typeof b === 'object' ? b : {};
  const out = { offering: adEntries(a.offering, false), looking_for: adEntries(a.looking_for, true), note: String(a.note || '').slice(0, 400) };
  if (a.show_as === 'roblox' || a.show_as === 'discord') out.show_as = a.show_as;
  return out;
}

function cleanWriteBody(path, body) {
  const b = body && typeof body === 'object' ? body : {};
  if (path === '/threads') return { forumId: String(b.forumId || '').slice(0, 40), title: String(b.title || '').slice(0, 200), body: String(b.body || '').slice(0, 10000) };
  if (/\/posts$/.test(path)) return { body: String(b.body || '').slice(0, 10000) };
  return { reason: REPORT_REASONS.includes(b.reason) ? b.reason : 'other' };
}
const REFRESH_INTERVAL = 15 * 60 * 1000;
const RETRY_AFTER_FAILURE = 60 * 1000;
const LIVE_INTERVAL = 5 * 60 * 1000;

const inFlight = new Map();
const cooldownUntil = new Map();

function cooldownKey(url) {
  const u = new URL(url);
  return u.origin + u.pathname.split('/').slice(0, 4).join('/');
}

const PROPS_KEY = 'routilityItemProps';
const PROPS_MAX = 400;
let propsSave = Promise.resolve();

function cleanProps(list) {
  const text = (v) => (typeof v === 'string' ? v.trim().slice(0, 160) : '');
  return list.filter(Array.isArray).map(p => p.slice(0, 4).map(text)).filter(p => p[0] && p[1]).slice(0, 12);
}

async function itemProps(id) {
  const saved = (await chrome.storage.local.get(PROPS_KEY))[PROPS_KEY] || {};
  const hit = saved[id];
  if (hit && Date.now() - hit.at < 864e5) return hit.props;
  const items = await getItems().catch(() => ({}));
  const limited = !!items[id];
  const d = await getJson(limited ? `https://routility.io/item/${id}/details` : `https://routility.io/web/all-items/${id}`);
  const list = limited ? d && d.item_props : d && d.item && d.item.props;
  if (!Array.isArray(list)) return null;
  const props = cleanProps(list);
  propsSave = propsSave.then(async () => {
    const now = (await chrome.storage.local.get(PROPS_KEY))[PROPS_KEY] || {};
    now[id] = { at: Date.now(), props };
    const keep = Object.entries(now).filter(([, v]) => Date.now() - v.at < 864e5).sort((a, b) => b[1].at - a[1].at).slice(0, PROPS_MAX);
    await chrome.storage.local.set({ [PROPS_KEY]: Object.fromEntries(keep) });
  }).catch(() => {});
  return props;
}

function getJson(url) {
  const bucket = cooldownKey(url);
  if (Date.now() < (cooldownUntil.get(bucket) || 0)) return Promise.resolve(null);
  if (inFlight.has(url)) return inFlight.get(url);
  const request = fetch(url, { credentials: 'omit' })
    .then(res => {
      if (res.status === 429) {
        const wait = Number(res.headers.get('Retry-After'));
        cooldownUntil.set(bucket, Date.now() + (Number.isFinite(wait) && wait > 0 ? wait * 1000 : 60000));
        return null;
      }
      return res.ok ? res.json() : null;
    })
    .catch(() => null)
    .finally(() => inFlight.delete(url));
  inFlight.set(url, request);
  return request;
}

let itemsMemo = null;
let itemsInFlight = null;
let lastFailure = 0;
let failures = 0;
let bgDb = null;

function bgStore() {
  if (!bgDb) {
    bgDb = new Promise((resolve) => {
      try {
        const req = indexedDB.open('routility-bg', 1);
        req.onupgradeneeded = () => req.result.createObjectStore('kv');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }
  return bgDb;
}

async function kvGet(key) {
  const d = await bgStore();
  if (!d) return undefined;
  return new Promise((resolve) => {
    try {
      const q = d.transaction('kv').objectStore('kv').get(key);
      q.onsuccess = () => resolve(q.result);
      q.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

async function kvSet(key, value) {
  const d = await bgStore();
  if (!d) return false;
  return new Promise((resolve) => {
    try {
      const tx = d.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = tx.onabort = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function downloadAllItems() {
  const itemsPage = async (page) => {
    const url = `${API_BASE}/items?limit=200&page=${page}&sort=usd&dir=desc`;
    for (const wait of [700, 2000, 0]) {
      const data = await getJson(url);
      if (data && Array.isArray(data.items)) return data;
      if (!wait || Date.now() < (cooldownUntil.get(cooldownKey(url)) || 0)) break;
      await new Promise(r => setTimeout(r, wait));
    }
    throw new Error('items page ' + page);
  };
  const extraP = getJson(`${API_BASE}/values`).catch(() => null);
  const first = await itemsPage(0);
  const pages = [first.items];
  let next = 1;
  const worker = async () => {
    while (next < first.pages) {
      const page = next++;
      pages[page] = (await itemsPage(page)).items;
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  const allItems = pages.flat();
  const extra = await extraP;
  const ultra = new Set(((extra && extra.ultra) || []).map(String));
  const itemMap = {};
  for (const item of allItems) {
    if (ultra.has(String(item.id))) {
      item.ultra = true;
      item.rare = true;
    }
    itemMap[item.id] = item;
  }
  const meta = { routilityLastFetch: Date.now(), routilityItemCount: allItems.length };
  if (await kvSet('items', itemMap)) {
    await chrome.storage.local.set(meta);
    chrome.storage.local.remove('routilityItems');
  } else {
    await chrome.storage.local.set({ ...meta, routilityItems: itemMap });
  }
  itemsMemo = { ...meta, routilityItems: itemMap };
  return itemMap;
}

function fetchAllItems() {
  if (!itemsInFlight) {
    itemsInFlight = downloadAllItems()
      .then((items) => { failures = 0; lastFailure = 0; return items; }, () => { failures++; lastFailure = Date.now(); return null; })
      .finally(() => { itemsInFlight = null; });
  }
  return itemsInFlight;
}

function failureWait() {
  return itemsMemo && itemsMemo.routilityItems ? RETRY_AFTER_FAILURE : Math.min(RETRY_AFTER_FAILURE, 2500 * 2 ** failures);
}

async function getItems() {
  if (!itemsMemo) {
    const meta = await chrome.storage.local.get(['routilityItems', 'routilityLastFetch', 'routilityItemCount']);
    let items = await kvGet('items');
    if (!items && meta.routilityItems) {
      items = meta.routilityItems;
      if (await kvSet('items', items)) chrome.storage.local.remove('routilityItems');
    }
    itemsMemo = { routilityItems: items || meta.routilityItems, routilityLastFetch: meta.routilityLastFetch, routilityItemCount: meta.routilityItemCount };
  }
  const fresh = itemsMemo.routilityItems && Date.now() - itemsMemo.routilityLastFetch < REFRESH_INTERVAL;
  if (fresh || Date.now() - lastFailure < failureWait()) return itemsMemo.routilityItems || {};
  const updated = fetchAllItems();
  if (itemsMemo.routilityItems && itemsMemo.routilityItemCount > 0) return itemsMemo.routilityItems;
  return (await updated) || itemsMemo.routilityItems || {};
}

async function getHistory(id) {
  const key = 'history2:' + id;
  const stored = (await chrome.storage.session.get(key))[key];
  if (stored && Date.now() - stored.fetchedAt < REFRESH_INTERVAL) return stored.points;
  const data = await getJson(`${API_BASE}/item-usd-history/${encodeURIComponent(id)}`);
  if (!data) return stored ? stored.points : null;
  const points = (data.datapoints || [])
    .filter(p => Number.isFinite(p.usd) && Number.isFinite(p.ts))
    .map(p => ({ ts: p.ts, usd: p.usd, value: Number(p.value) > 0 ? Number(p.value) : 0 }));
  await chrome.storage.session.set({ [key]: { points, fetchedAt: Date.now() } });
  return points;
}

function brief(item) {
  return { usd: item.usd, rap: item.rap, value: Number(item.value) > 0 ? Number(item.value) : 0, demand: item.demand || '', trend: item.trend || '', projected: !!item.projected, rare: !!item.rare, ultra: !!item.ultra, status: item.status || '', status_label: item.status_label || '', hoarded: !!item.hoarded, hoardShare: Number(item.hoardShare) || 0 };
}

let bundleIndexFor = null;
let bundleIndexMap = null;

function bundleIndex(items) {
  if (bundleIndexFor === items) return bundleIndexMap;
  bundleIndexMap = new Map();
  for (const item of Object.values(items)) if (item.bundleId) bundleIndexMap.set(String(item.bundleId), item);
  bundleIndexFor = items;
  return bundleIndexMap;
}

const ownersCache = new Map();
const playerTradesCache = new Map();
const OWNERS_TTL = 5 * 60 * 1000;
const FILTERS = new Set(['premium', 'all', 'hoards', 'terminated']);

async function getOwners(id, filter, page) {
  if (!FILTERS.has(filter) || !Number.isInteger(page) || page < 0) return null;
  const url = `${API_BASE}/item-uaids/${encodeURIComponent(id)}?page=${page}&limit=10&filter=${filter}&sort=since&dir=desc`;
  const hit = ownersCache.get(url);
  if (hit && Date.now() - hit.at < OWNERS_TTL) return hit.data;
  const data = await getJson(url);
  if (!data || !Array.isArray(data.uaids) || (data.filter && data.filter !== filter)) return null;
  ownersCache.set(url, { data, at: Date.now() });
  if (ownersCache.size > 200) ownersCache.delete(ownersCache.keys().next().value);
  return data;
}

let datacentersLoading = null;

function cleanDatacenters(data) {
  const list = Array.isArray(data) ? data : data && Array.isArray(data.datacenters) ? data.datacenters : [];
  return list.filter(d => d && Number.isFinite(Number(d.id)) && Number.isFinite(Number(d.lat)) && Number.isFinite(Number(d.lon)))
    .map(d => ({ id: Number(d.id), city: String(d.city || ''), region: String(d.region || ''), country: String(d.country || ''), lat: Number(d.lat), lon: Number(d.lon) }))
    .slice(0, 500);
}

function getDatacenters(force) {
  if (datacentersLoading) return datacentersLoading;
  datacentersLoading = (async () => {
    const stored = (await chrome.storage.local.get('routilityDatacentersV2')).routilityDatacentersV2;
    const maxAge = force ? 1800000 : stored && stored.list && stored.list.length ? 86400000 : 300000;
    const fresh = stored && Date.now() - (stored.at || 0) < maxAge;
    if (fresh) return { list: stored.list || [], attribution: stored.attribution || '' };
    const data = await getJson(`${API_BASE}/datacenters`);
    const list = cleanDatacenters(data);
    const attribution = data && typeof data.attribution === 'string' ? data.attribution.slice(0, 200) : '';
    if (!list.length && stored && stored.list && stored.list.length) return { list: stored.list, attribution: stored.attribution || '' };
    await chrome.storage.local.set({ routilityDatacentersV2: { list, attribution, at: Date.now() } });
    chrome.storage.local.remove('routilityDatacenters');
    return { list, attribution };
  })().finally(() => { datacentersLoading = null; });
  return datacentersLoading;
}

async function getHeadshots(ids) {
  const clean = [...new Set(ids.map(String))].filter(id => /^\d+$/.test(id)).slice(0, 100);
  if (!clean.length) return {};
  const data = await getJson(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${clean.join(',')}&size=150x150&format=Webp&isCircular=false`);
  const map = {};
  for (const t of (data && data.data) || []) if ((t.state === 'Completed' || t.state === 'Blocked') && t.imageUrl) map[String(t.targetId)] = t.imageUrl;
  return map;
}

chrome.runtime.onInstalled.addListener((details) => {
  if (details && details.reason === 'install') {
    chrome.storage.local.set({ routilityWelcome: true });
    chrome.tabs.create({ url: 'https://www.roblox.com/my/account#!/routility' });
  }
  chrome.storage.local.get(null, (all) => {
    const old = Object.keys(all).filter(k => k.startsWith('routilityHistory:') || k.startsWith('routilityProfileValues') || k.startsWith('routilityScans'));
    if (old.length) chrome.storage.local.remove(old);
    const s = all.routilitySettings;
    if (s && s.calcRobux === 'none') chrome.storage.local.set({ routilitySettings: Object.assign({}, s, { calcRobux: 'devex', calcRobuxRap: false }) });
  });
  fetchAllItems();
});
chrome.runtime.onStartup.addListener(() => fetchAllItems());

const STATUS_URL = 'https://api.status.io/1.0/status/59db90dbcdeb2f04dadcf16d';
const STATUS_NAMES = { 200: LT('Planned Maintenance'), 300: LT('Degraded Performance'), 400: LT('Partial Disruption'), 500: LT('Service Disruption'), 600: LT('Security Event') };
let statusCache = null;

async function robloxStatus() {
  if (statusCache && Date.now() - statusCache.at < 120000) return statusCache.data;
  let data = null;
  try {
    const res = await fetch(STATUS_URL, { cache: 'no-store' });
    if (res.ok) {
      const r = (await res.json()).result || {};
      const code = Number(r.status_overall?.status_code) || 100;
      const hit = new Map();
      for (const group of r.status || []) for (const c of group.containers || []) {
        if (Number(c.status_code) > 100 && Number(c.status_code) > (hit.get(c.name) || 0)) hit.set(c.name, Number(c.status_code));
      }
      const incidents = (r.incidents || []).map(i => ({ id: String(i._id || i.id || i.name), name: String(i.name || '').trim() })).filter(i => i.name);
      const maintenance = (r.maintenance?.active || []).map(m => ({ id: String(m._id || m.id || m.name), name: String(m.name || '').trim() })).filter(m => m.name);
      const top = Math.max(code, ...hit.values(), incidents.length ? 300 : 100, maintenance.length ? 200 : 100);
      data = {
        code: top,
        label: STATUS_NAMES[top] || STATUS_NAMES[Math.floor(top / 100) * 100] || LT('Operational'),
        parts: [...hit.keys()],
        incident: incidents[0]?.name || maintenance[0]?.name || '',
        key: [top, ...incidents.map(i => i.id), ...maintenance.map(m => m.id)].join('|'),
      };
    }
  } catch {}
  statusCache = { at: Date.now(), data };
  return data;
}

let botFeatureMemo = null;
let settingsText = null;

function settingsSource() {
  if (!settingsText) settingsText = fetch(chrome.runtime.getURL('src/settings/settings.js')).then(r => r.text()).catch((e) => { settingsText = null; throw e; });
  return settingsText;
}

function botFeatures() {
  if (!botFeatureMemo) {
    botFeatureMemo = settingsSource().then((src) => {
      const str = (s) => { try { return JSON.parse('"' + s.replace(/\\'/g, "'").replace(/"/g, '\\"') + '"'); } catch { return s; } };
      const defaults = {};
      const dm = src.match(/const DEFAULTS = \{([^}]*)\}/);
      if (dm) for (const m of dm[1].matchAll(/(\w+):\s*(true|false|'[^']*')/g)) defaults[m[1]] = m[2] === 'true' ? true : m[2] === 'false' ? false : m[2].slice(1, -1);
      const tabs = {};
      for (const m of src.matchAll(/\{ key: '(\w+)', hash: '([^']+)', label: (?:LT\()?'([^']+)'/g)) tabs[m[1]] = { hash: m[2], label: m[3] };
      const start = src.indexOf('const PAGES = {');
      const marks = [...src.slice(start).matchAll(/\r?\n {4}(\w+): \{\r?\n {6}intro:/g)].map(m => ({ at: start + m.index, tab: m[1] }));
      const out = [];
      for (const m of src.slice(start).matchAll(/\{ key: '(\w+)',(?: parent: '(\w+)',)? title: (?:LT\()?'((?:[^'\\]|\\.)*)'\)?, desc: (?:LT\()?'((?:[^'\\]|\\.)*)'/g)) {
        const at = start + m.index;
        const tab = [...marks].reverse().find(x => x.at < at)?.tab || 'general';
        if (typeof defaults[m[1]] !== 'boolean') continue;
        out.push({ key: m[1], parent: m[2] || '', title: str(m[3]), desc: str(m[4]), tab, tabLabel: tabs[tab]?.label || '', hash: tabs[tab]?.hash || '#!/routility', def: defaults[m[1]] });
      }
      const byKey = Object.fromEntries(out.map(f => [f.key, f]));
      for (const f of out) if (f.parent && byKey[f.parent]) f.parentTitle = byKey[f.parent].title, f.parentDesc = byKey[f.parent].desc;
      return out;
    }).catch(() => { botFeatureMemo = null; return []; });
  }
  return botFeatureMemo;
}

const PRESET_VALUES = new Set(['itemPrices', 'itemUsd', 'itemDemand', 'itemCopies', 'itemChange', 'itemOwnedRow', 'itemTags', 'usdChart', 'owners', 'resellerDeals', 'inventoryValues', 'tradeValues', 'tradeOwnership', 'tradeItemCard', 'marketplaceValues', 'robuxUsd', 'exactPrices', 'txUsd', 'tradeCalculator', 'calcNav', 'calcLinks', 'calcRemember', 'calcEven', 'calcPercents', 'calcRobuxRap', 'tradeWarning', 'tradeSendSummary', 'purchaseLock', 'buyBalance', 'menuLink', 'hoverTips']);
const PRESET_INERT = /^(streamer(?!Mode$)|classic(Games|Catalog|Develop|Groups|Packages)$|forumStat|show(Usd|Values|Rap)$|(profile|trade|market|card|inventory|ads|search|calc|avatar|bot)(Usd|Value|Rap)$|itemValue$)/;
const PRESET_NEVER = new Set(['badgeAutoDelete', 'streamerMode', 'hideChat', 'customTheme', 'classicNames', 'classicPremium', 'classicVerified', 'classicAdmin', 'classicSite', 'classicSite2020', 'studioStatus', 'fakeRobux', 'fakeBuy', 'catalogRobloxOnly', 'skipR6Warning', 'keepR6', 'avoidFriends', 'notifyUgc', 'fakeRequests', 'fakeBadges', 'oldLeftNav', 'oldTradeWindow', 'oldAds']);
const VALUE_KEYS = ['showValues', 'itemPrices', 'itemSimilar', 'itemTags', 'marketplaceValues', 'usdChart', 'inventoryValues', 'tradeValues', 'tradeItemCard', 'tradePreview', 'tradeSendSummary', 'tradeWarning', 'tradeCalculator', 'calcNav', 'calcLinks', 'searchItems', 'avatarWearingValues', 'robuxUsd', 'txUsd', 'createUsd', 'forumStatValue', 'forumStatRap'];
let defaultsMemo = null;

function settingsDefaults() {
  if (!defaultsMemo) {
    defaultsMemo = settingsSource().then((src) => {
      const out = {};
      const dm = src.match(/const DEFAULTS = \{([^}]*)\}/);
      if (dm) for (const m of dm[1].matchAll(/(\w+):\s*(true|false)\b/g)) out[m[1]] = m[2] === 'true';
      return out;
    }).catch(() => { defaultsMemo = null; return {}; });
  }
  return defaultsMemo;
}

function presetMap(name, defs) {
  const out = {};
  for (const [k, def] of Object.entries(defs)) {
    if (name === 'recommended' || PRESET_INERT.test(k)) out[k] = def;
    else if (name === 'values') out[k] = PRESET_VALUES.has(k);
    else if (name === 'everything') out[k] = PRESET_NEVER.has(k) ? def : true;
  }
  return out;
}

async function presetState() {
  const defs = await settingsDefaults();
  const st = await chrome.storage.local.get(['routilitySettings', 'routilityPresetBackup', 'routilityWelcome']);
  const cur = st.routilitySettings || {};
  const effective = (k) => (typeof cur[k] === 'boolean' ? cur[k] : defs[k]);
  let current = null;
  for (const name of ['values', 'recommended', 'everything']) {
    const map = presetMap(name, defs);
    if (Object.keys(map).every(k => effective(k) === map[k])) { current = name; break; }
  }
  const valuesOff = VALUE_KEYS.every(k => effective(k) === false);
  return { current, valuesOff, canUndo: !!st.routilityPresetBackup, undoAll: !!st.routilityPresetBackup && !undoParts(st.routilityPresetBackup), welcome: !!st.routilityWelcome };
}

function undoParts(b) {
  return b && b.v === 2 && b.was && b.now ? b : null;
}

async function patchWithUndo(patch) {
  const st = await chrome.storage.local.get('routilitySettings');
  const cur = st.routilitySettings || {};
  const was = {};
  const now = {};
  for (const [k, v] of Object.entries(patch)) {
    if (cur[k] === v) continue;
    now[k] = v;
    if (k in cur) was[k] = cur[k];
  }
  await chrome.storage.local.set({ routilitySettings: { ...cur, ...patch }, routilityPresetBackup: { v: 2, was, now }, routilityWelcome: false });
}

async function setValues(on) {
  const defs = await settingsDefaults();
  if (!Object.keys(defs).length) return { ok: false };
  await patchWithUndo(Object.fromEntries([...VALUE_KEYS, 'showUsd', 'showRap'].map(k => [k, on ? defs[k] !== false : false])));
  return { ok: true };
}

async function applyPreset(name) {
  if (!['values', 'recommended', 'everything'].includes(name)) return { ok: false };
  const defs = await settingsDefaults();
  if (!Object.keys(defs).length) return { ok: false };
  await patchWithUndo(presetMap(name, defs));
  return { ok: true };
}

async function undoPreset(sure) {
  const st = await chrome.storage.local.get(['routilitySettings', 'routilityPresetBackup']);
  if (!st.routilityPresetBackup) return { ok: false };
  const parts = undoParts(st.routilityPresetBackup);
  if (!parts && !sure) return { ok: false };
  let next = st.routilityPresetBackup;
  if (parts) {
    next = { ...(st.routilitySettings || {}) };
    for (const [k, v] of Object.entries(parts.now)) {
      if (next[k] !== v) continue;
      if (k in parts.was) next[k] = parts.was[k];
      else delete next[k];
    }
  }
  await chrome.storage.local.set({ routilitySettings: next });
  await chrome.storage.local.remove('routilityPresetBackup');
  return { ok: true };
}

let i18nDict = null;
let i18nRules = new Intl.PluralRules('en');

function LT(text) {
  return text;
}

function loadI18n() {
  return new Promise(done => chrome.storage.local.get('routilityI18nDict', (st) => {
    const c = st.routilityI18nDict;
    const s = c && c.data && c.lang ? c : null;
    i18nDict = s ? s.data : null;
    try { i18nRules = new Intl.PluralRules(s ? (s.lang === 'zh-cn' ? 'zh-CN' : s.lang === 'zh-tw' ? 'zh-TW' : s.lang) : 'en'); } catch { i18nRules = new Intl.PluralRules('en'); }
    done();
  }));
}

let i18nLoaded = loadI18n();

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && (changes.routilityI18nDict || changes.routilitySettings)) i18nLoaded = loadI18n();
});

function i18nFill(text, vars) {
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : m)) : text;
}

function lt(text, vars) {
  const v = i18nDict ? i18nDict[text] : null;
  return i18nFill(typeof v === 'string' && v ? v : v && typeof v === 'object' ? v.other || text : text, vars);
}

function ltn(n, one, other, vars) {
  const all = Object.assign({ n }, vars || {});
  const v = i18nDict ? i18nDict[other] : null;
  if (typeof v === 'string' && v) return i18nFill(v, all);
  if (v && typeof v === 'object') return i18nFill(v[i18nRules.select(Number(n))] || v.other || other, all);
  return i18nFill(Number(n) === 1 ? one : other, all);
}

chrome.tabs.onUpdated.addListener((tabId, info) => {
  const m = info.url && info.url.match(/^https:\/\/www\.roblox\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(catalog|bundles)\/(\d+)/i);
  if (m) chrome.storage.session.set({ ['routilityItemNav:' + tabId]: { kind: m[1].toLowerCase(), id: m[2], t: Date.now() } }).catch(() => {});
});

chrome.webRequest.onBeforeRedirect.addListener((d) => {
  const m = d.url.match(/^https:\/\/www\.roblox\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?users\/(\d+)\/profile/i);
  if (m && /\/request-error/.test(d.redirectUrl)) chrome.storage.local.set({ routilityLastProfile: { id: m[1], t: Date.now() } });
}, { urls: ['https://www.roblox.com/*'], types: ['main_frame'] });

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'itemNav') {
    const key = 'routilityItemNav:' + (sender.tab && sender.tab.id);
    chrome.storage.session.get(key).then((st) => {
      chrome.storage.session.remove(key).catch(() => {});
      sendResponse(st[key] || null);
    }, () => sendResponse(null));
    return true;
  }
  if (msg.type === 'playtimeSyncState') {
    Promise.all([forumAuth(), chrome.storage.local.get(PLAY_SYNC_KEY)]).then(([auth, st]) => sendResponse({ signedIn: !!auth, userId: auth ? auth.userId : null, sync: st[PLAY_SYNC_KEY] || null }), () => sendResponse(null));
    return true;
  }
  if (msg.type === 'playtimeSyncNow') {
    playtimeSync('full').then(sendResponse, () => sendResponse({ ok: false }));
    return true;
  }
  if (msg.type === 'friendLogSync') {
    friendLogSync(!!msg.force).then(sendResponse, () => sendResponse({ ok: false }));
    return true;
  }
  if (msg.type === 'notesSync') {
    notesSync(!!msg.force).then(sendResponse, () => sendResponse({ ok: false }));
    return true;
  }
  if (msg.type === 'notesSyncState') {
    Promise.all([forumAuth(), signedInUser(), chrome.storage.local.get(NOTES_SYNC_KEY)]).then(([auth, me, st]) => sendResponse({ signedIn: !!auth && String(auth.userId) === String(me), sync: ((st[NOTES_SYNC_KEY] || {})[me]) || null }), () => sendResponse(null));
    return true;
  }
  if (msg.type === 'rotatorState') {
    rotatorState().then(sendResponse, () => sendResponse(null));
    return true;
  }
  if (msg.type === 'rotatorSave') {
    rotatorSave(msg).then(sendResponse, () => sendResponse(null));
    return true;
  }
  if (msg.type === 'recentServers') {
    signedInUser().then(async (me) => {
      if (!me) return sendResponse([]);
      const key = RECENT_KEY(me);
      const all = (await chrome.storage.local.get(key))[key] || {};
      sendResponse(Array.isArray(all[String(msg.universeId)]) ? all[String(msg.universeId)] : []);
    }, () => sendResponse([]));
    return true;
  }
  if (msg.type === 'serverBlocks') {
    signedInUser().then(async (me) => {
      const u = String(msg.universeId);
      if (!me) return sendResponse({ blocked: [], last: '' });
      const v = await serverBlocks(me);
      let last = (v.last[u] && v.last[u].id) || '';
      if (!last) {
        const all = (await chrome.storage.local.get(RECENT_KEY(me)))[RECENT_KEY(me)] || {};
        const top = Array.isArray(all[u]) ? all[u][0] : null;
        if (top && Date.now() - top.last < BLOCK_KEEP) last = top.id;
      }
      sendResponse({ blocked: Object.keys(v.blocked).filter(id => v.blocked[id].u === u), last });
    }, () => sendResponse({ blocked: [], last: '' }));
    return true;
  }
  if (msg.type === 'blockServer') {
    const id = String(msg.gameId || '');
    if (!/^[0-9a-f-]{36}$/i.test(id) || !/^\d{1,20}$/.test(String(msg.universeId))) { sendResponse(false); return; }
    signedInUser().then((me) => (me ? editServerBlocks(me, (v) => {
      if (msg.on) v.blocked[id] = { u: String(msg.universeId), at: Date.now() };
      else delete v.blocked[id];
    }) : false)).then(sendResponse, () => sendResponse(false));
    return true;
  }
  if (msg.type === 'forgetServer') {
    signedInUser().then(async (me) => {
      if (!me) return sendResponse(false);
      const key = RECENT_KEY(me);
      const all = (await chrome.storage.local.get(key))[key] || {};
      const u = String(msg.universeId);
      if (Array.isArray(all[u])) all[u] = all[u].filter(x => x.id !== String(msg.gameId));
      await chrome.storage.local.set({ [key]: all });
      sendResponse(true);
    }, () => sendResponse(false));
    return true;
  }
  if (msg.type === 'groupJoined') {
    groupJoined(String(msg.groupId || '')).then(sendResponse, () => sendResponse(null));
    return true;
  }
  if (msg.type === 'fiatRates') {
    fiatRates().then(sendResponse, () => sendResponse(null));
    return true;
  }
  if (msg.type === 'classicFace') {
    classicFaces().then(map => sendResponse({ face: map[String(msg.bundle)] || null }), () => sendResponse({ face: null }));
    return true;
  }
  if (msg.type === 'changelog') {
    fetch(chrome.runtime.getURL('changelog.json')).then(r => r.json()).then(sendResponse, () => sendResponse(null));
    return true;
  }
  if (msg.type === 'presetState') {
    presetState().then(sendResponse, () => sendResponse(null));
    return true;
  }
  if (msg.type === 'applyPreset') {
    applyPreset(String(msg.name || '')).then(sendResponse, () => sendResponse({ ok: false }));
    return true;
  }
  if (msg.type === 'setValues') {
    setValues(!!msg.on).then(sendResponse, () => sendResponse({ ok: false }));
    return true;
  }
  if (msg.type === 'undoPreset') {
    undoPreset(msg.sure === true).then(sendResponse, () => sendResponse({ ok: false }));
    return true;
  }
  if (msg.type === 'dismissWelcome') {
    chrome.storage.local.set({ routilityWelcome: false });
    sendResponse(true);
    return false;
  }
  if (msg.type === 'i18nDict') {
    const lang = String(msg.lang || '');
    if (!/^[a-z]{2}(-[a-z]{2})?$/.test(lang)) {
      sendResponse(null);
      return false;
    }
    localeDict(lang).then(sendResponse, () => sendResponse(null));
    return true;
  }
  if (msg.type === 'botFeatures') {
    botFeatures().then(sendResponse);
    return true;
  }


  if (msg.type === 'searchItems') {
    const q = String(msg.query || '').trim().toLowerCase().slice(0, 60);
    if (q.length < 2) { sendResponse([]); return; }
    getItems().then((items) => {
      const rank = (i) => {
        const name = (i.name || '').toLowerCase();
        const acr = (i.acr || '').toLowerCase();
        if (acr === q || name === q) return 0;
        if (name.startsWith(q)) return 1;
        if (name.split(/\s+/).some(w => w.startsWith(q))) return 2;
        if (name.includes(q)) return 3;
        return 9;
      };
      const hits = Object.values(items).map(i => [rank(i), i]).filter(([r]) => r < 9)
        .sort((a, b) => a[0] - b[0] || (b[1].usd || 0) - (a[1].usd || 0))
        .slice(0, Math.min(5, Number(msg.limit) || 2))
        .map(([, i]) => ({ id: i.id, name: i.name, usd: i.usd, rap: i.rap, value: Number(i.value) > 0 ? Number(i.value) : 0, demand: i.demand || '', thumb: i.thumb || '', bundleId: i.bundleId ? String(i.bundleId) : '' }));
      sendResponse(hits);
    });
    return true;
  }

  if (msg.type === 'acronymItems') {
    const q = String(msg.query || '').toLowerCase().replace(/\s+/g, '').slice(0, 30);
    if (q.length < 2) { sendResponse([]); return; }
    getItems().then(items => {
      sendResponse(Object.values(items).filter(i => i.acr && String(i.acr).toLowerCase() === q).slice(0, 3).map(i => ({ id: String(i.id), name: i.name || '', bundleId: i.bundleId ? String(i.bundleId) : '' })));
    });
    return true;
  }

  if (msg.type === 'recentUpdates') {
    recentUpdates().then(sendResponse);
    return true;
  }

  if (msg.type === 'itemTrades') {
    const id = String(msg.id || '');
    const range = ['7d', '30d', 'all'].includes(msg.range) ? msg.range : 'all';
    const page = Math.max(1, Math.floor(Number(msg.page) || 1));
    const limit = Math.min(50, Math.max(1, Math.floor(Number(msg.limit) || 20)));
    const kind = msg.kind === 'likely' ? '&kind=likely&lopsided=show' : msg.kind === 'lopsided' ? '&lopsided=only' : '';
    if (!/^\d+$/.test(id)) { sendResponse(null); return; }
    fetch(`https://routility.io/web/item-trades/${id}?range=${range}&page=${page}&limit=${limit}${kind}`)
      .then(r => (r.ok ? r.json() : null))
      .then(d => sendResponse(d && Array.isArray(d.trades) ? d : null))
      .catch(() => sendResponse(null));
    return true;
  }

  if (msg.type === 'itemAcronyms') {
    getItems().then(items => {
      const out = {};
      for (const i of Object.values(items)) if (i.acr) out[String(i.id)] = String(i.acr).toLowerCase();
      sendResponse(out);
    });
    return true;
  }

  if (msg.type === 'calcItems') {
    getItems().then(items => {
      sendResponse(Object.values(items).map(i => ({ id: String(i.id), name: i.name || '', acr: i.acr || '', usd: Number.isFinite(i.usd) ? i.usd : 0, rap: i.rap || 0, value: Number(i.value) > 0 ? Number(i.value) : 0, bundleId: i.bundleId ? String(i.bundleId) : '', demand: i.demand || '', trend: i.trend || '', rare: !!i.rare, ultra: !!i.ultra, projected: !!i.projected, status: i.status || '', status_label: i.status_label || '', hoarded: !!i.hoarded, hoardShare: Number(i.hoardShare) || 0, thumb: i.thumb || '', type: Number(i.type) || 0 })));
    });
    return true;
  }

  if (msg.type === 'similarItems') {
    const id = String(msg.id || '');
    const target = Number(msg.usd);
    if (!(target > 0)) { sendResponse([]); return; }
    getItems().then(items => {
      const all = Object.values(items);
      sendResponse(all.length ? all.filter(i => String(i.id) !== id && Number.isFinite(i.usd) && i.usd > 0)
        .map(i => [Math.abs(Math.log(i.usd / target)), i]).sort((a, b) => a[0] - b[0]).slice(0, 7)
        .map(([, i]) => ({ id: String(i.id), name: i.name || '', usd: i.usd, rap: i.rap || 0, value: Number(i.value) > 0 ? Number(i.value) : 0, thumb: i.thumb || '' }))
        .sort((a, b) => b.usd - a.usd) : null);
    });
    return true;
  }

  if (msg.type === 'getItem') {
    getItems().then(items => {
      const item = msg.bundle ? bundleIndex(items).get(String(msg.bundle)) : items[msg.id];
      sendResponse({ item: item || null, ready: Object.keys(items).length > 0 });
    });
    return true;
  }

  if (msg.type === 'pricesVersion') {
    getItems().then(async () => {
      const age = Date.now() - ((itemsMemo && itemsMemo.routilityLastFetch) || 0);
      if (age > LIVE_INTERVAL && Date.now() - lastFailure > failureWait()) await fetchAllItems();
      sendResponse({ at: (itemsMemo && itemsMemo.routilityLastFetch) || 0 });
    });
    return true;
  }

  if (msg.type === 'warm') {
    getItems().then(() => sendResponse(true));
    return true;
  }

  if (msg.type === 'getPrices') {
    Promise.all([getItems(), msg.bundles && msg.bundles.length ? classicFaces() : {}]).then(([items, faces]) => {
      const ids = {};
      const flags = {};
      for (const id of (msg.ids || []).slice(0, 10000)) {
        const item = items[id];
        if (item && Number.isFinite(item.usd)) ids[id] = brief(item);
        else if (item && (item.projected || item.rare || item.ultra || item.hoarded || (item.status && item.status !== 'normal'))) flags[id] = brief(item);
      }
      const bundles = {};
      if (msg.bundles && msg.bundles.length) {
        const byBundle = bundleIndex(items);
        for (const b of msg.bundles.slice(0, 1000)) {
          const s = String(b);
          const id = s.split(':')[0];
          const match = byBundle.get(id) || items[faces[id]];
          if (match && Number.isFinite(match.usd)) bundles[s] = brief(match);
        }
      }
      sendResponse({ ids, names: {}, bundles, flags, ready: Object.keys(items).length > 0 });
    });
    return true;
  }

  if (msg.type === 'priceWarNow') {
    warTick();
    sendResponse(true);
    return;
  }

  if (msg.type === 'getOwners') {
    getOwners(msg.id, msg.filter, msg.page).then(sendResponse);
    return true;
  }

  if (msg.type === 'playerTrades') {
    const id = String(msg.id || '');
    const page = Number(msg.page);
    if (!/^\d{1,20}$/.test(id) || !Number.isInteger(page) || page < 1 || page > 1000) { sendResponse(null); return; }
    const url = `https://routility.io/web/player-trades/${id}?range=all&limit=20&page=${page}&lopsided=show`;
    const hit = playerTradesCache.get(url);
    if (hit && Date.now() - hit.at < 180000) { sendResponse(hit.data); return; }
    getJson(url)
      .then(d => (d && Array.isArray(d.trades) && !d.trades.length && page === 1
        ? fetch(url, { credentials: 'omit', cache: 'no-cache' }).then(r => (r.ok ? r.json() : d), () => d)
        : d))
      .then(d => {
        const data = d && Array.isArray(d.trades) && d.meta ? d : null;
        if (data) {
          playerTradesCache.set(url, { data, at: Date.now() });
          if (playerTradesCache.size > 60) playerTradesCache.delete(playerTradesCache.keys().next().value);
        }
        sendResponse(data);
      })
      .catch(() => sendResponse(null));
    return true;
  }

  if (msg.type === 'itemProps') {
    const id = String(msg.id || '');
    if (!/^\d{1,20}$/.test(id)) { sendResponse(null); return; }
    itemProps(id).then(sendResponse, () => sendResponse(null));
    return true;
  }

  if (msg.type === 'playerTags') {
    const id = String(msg.id || '');
    if (!/^\d{1,20}$/.test(id)) { sendResponse(null); return; }
    getJson(`https://routility.io/web/inventory/${id}`).then(d => {
      if (!d || !d.tradeStatus || !Array.isArray(d.assetsField)) return sendResponse(null);
      const out = {};
      for (const a of d.assetsField) {
        for (const x of Array.isArray(a.uaids) ? a.uaids : []) {
          const t = d.tradeStatus[x.uaid] || d.tradeStatus[x.ciid];
          if (t && t.s) (out[a.asset_id] ||= []).push({ tag: String(t.s), ask: Number(t.v) || 0 });
        }
      }
      sendResponse(out);
    });
    return true;
  }

  if (msg.type === 'playerWants') {
    const id = String(msg.id || '');
    if (!/^\d{1,20}$/.test(id)) { sendResponse(null); return; }
    getJson(`https://routility.io/web/looking-for/${id}`).then(d => {
      if (!d || !Array.isArray(d.items)) return sendResponse(null);
      const items = d.items.filter(x => x && /^\d{1,20}$/.test(String(x.id || ''))).map(x => ({
        id: String(x.id), name: String(x.name || ''), thumb: /^https:\/\/[a-z0-9.-]+\.rbxcdn\.com\//.test(x.thumb || '') ? x.thumb : '',
        value: Number(x.value) || 0, rap: Number(x.rap) || 0, usd: Number(x.usd) || 0,
      }));
      const tags = (Array.isArray(d.tags) ? d.tags : []).filter(t => typeof t === 'string' && /^[a-z0-9_-]{1,40}$/.test(t));
      sendResponse({ items, tags, total: Number(d.total) || items.length });
    });
    return true;
  }

  if (msg.type === 'playerDays') {
    const id = String(msg.id || '');
    if (!/^\d{1,20}$/.test(id)) { sendResponse(null); return; }
    getJson(`https://routility.io/web/player-history-dates/${id}`).then(d => {
      if (!d || !Array.isArray(d.dates)) return sendResponse(null);
      const days = new Map();
      for (const x of d.dates) {
        const ts = Number(x && x.ts);
        if (!(ts > 0) || !/^\d{4}-\d\d-\d\d$/.test(String(x.date))) continue;
        const old = days.get(x.date);
        if (!old || old.ts < ts) days.set(x.date, { date: x.date, ts, value: Number(x.value) || 0, rap: Number(x.rap) || 0, usd: Number(x.usd) || 0 });
      }
      sendResponse([...days.values()].sort((a, b) => a.ts - b.ts));
    });
    return true;
  }

  if (msg.type === 'playerDay') {
    const id = String(msg.id || '');
    const ts = Number(msg.ts);
    if (!/^\d{1,20}$/.test(id) || !Number.isInteger(ts) || ts < 1) { sendResponse(null); return; }
    getJson(`https://routility.io/web/player-history/${id}?ts=${ts}`).then(d => {
      const then = d && d.then;
      if (!then || !Array.isArray(then.items)) return sendResponse(null);
      sendResponse({
        value: Number(then.value) || 0, rap: Number(then.rap) || 0, usd: Number(then.usd) || 0, partial: !!then.itemsIncomplete,
        items: then.items.filter(i => i && /^\d+$/.test(String(i.asset_id))).map(i => ({ id: String(i.asset_id), name: String(i.name || ''), value: Number(i.value) || 0, rap: Number(i.rap) || 0, usd: Number(i.usd) || 0, amount: Math.max(1, Number(i.amount) || 1) })),
      });
    });
    return true;
  }

  if (msg.type === 'massOwners') {
    const id = String(msg.id || '');
    const page = Number(msg.page);
    if (!/^\d{1,20}$/.test(id) || !Number.isInteger(page) || page < 0 || page > 5000) { sendResponse(null); return; }
    getJson(`${API_BASE}/item-uaids/${id}?page=${page}&limit=50&filter=all&sort=since&dir=desc`)
      .then(d => sendResponse(d && Array.isArray(d.uaids) ? { owners: d.uaids.filter(u => u && u.owner_id).map(u => ({ id: String(u.owner_id), name: String(u.owner_name || ''), active: Math.max(Number(u.last_online) || 0, Number(u.last_active) || 0, Number(u.ts) || 0), since: Number(u.ts) || 0 })), more: !!d.hasMore, total: Number(d.total) || 0 } : null))
      .catch(() => sendResponse(null));
    return true;
  }

  if (msg.type === 'getAssetThumbs') {
    const all = [...new Set((msg.ids || []).map(String))];
    const ids = all.filter(id => /^\d+$/.test(id)).slice(0, 100);
    const bundles = all.filter(id => /^b\d+$/.test(id)).map(id => id.slice(1)).slice(0, 100);
    if (!ids.length && !bundles.length) { sendResponse({}); return; }
    const size = msg.size === '420x420' ? '420x420' : '150x150';
    const fill = (map, data, prefix) => {
      for (const t of (data && data.data) || []) if ((t.state === 'Completed' || t.state === 'Blocked') && t.imageUrl) map[prefix + String(t.targetId)] = t.imageUrl;
    };
    Promise.all([
      ids.length ? getJson(`https://thumbnails.roblox.com/v1/assets?assetIds=${ids.join(',')}&size=${size}&format=Webp&isCircular=false`) : null,
      bundles.length ? getJson(`https://thumbnails.roblox.com/v1/bundles/thumbnails?bundleIds=${bundles.join(',')}&size=${size}&format=Webp&isCircular=false`) : null,
    ]).then(([a, b]) => {
      const map = {};
      fill(map, a, '');
      fill(map, b, 'b');
      sendResponse(map);
    });
    return true;
  }

  if (msg.type === 'serverRegions') {
    const placeId = String(msg.placeId || '');
    const ids = (Array.isArray(msg.ids) ? msg.ids : []).map(String).filter(id => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)).slice(0, 30);
    if (!/^\d{1,20}$/.test(placeId) || !ids.length) { sendResponse({ regions: {} }); return; }
    fetch(`${API_BASE}/servers/regions?placeId=${placeId}&ids=${ids.join(',')}`, { credentials: 'omit' })
      .then(async res => {
        if (res.status === 429) {
          const wait = Number(res.headers.get('Retry-After'));
          return { retryAfter: Number.isFinite(wait) && wait > 0 ? wait : 30 };
        }
        const data = res.ok ? await res.json() : null;
        const regions = {};
        for (const [id, dc] of Object.entries((data && data.regions) || {})) regions[id] = Number.isFinite(dc) ? dc : null;
        const details = {};
        for (const [id, d] of Object.entries((data && data.details) || {})) {
          if (!d || typeof d !== 'object') continue;
          details[id] = { placeVersion: Number.isFinite(d.placeVersion) ? d.placeVersion : null, startedAt: typeof d.startedAt === 'string' ? d.startedAt : null };
        }
        return { regions, details };
      })
      .catch(() => null)
      .then(sendResponse);
    return true;
  }

  if (msg.type === 'serverCounts' || msg.type === 'serverRegionList') {
    const placeId = String(msg.placeId || '');
    if (!/^\d{1,20}$/.test(placeId)) { sendResponse(null); return; }
    let url = `${API_BASE}/servers/counts?placeId=${placeId}`;
    if (msg.type === 'serverRegionList') {
      const ids = (Array.isArray(msg.ids) ? msg.ids : []).map(Number).filter(n => Number.isFinite(n) && n > 0).slice(0, 20);
      if (!ids.length) { sendResponse(null); return; }
      url = `${API_BASE}/servers/region?placeId=${placeId}&datacenterIds=${ids.join(',')}${msg.cursor ? `&cursor=${encodeURIComponent(String(msg.cursor).slice(0, 500))}` : ''}`;
    }
    fetch(url, { credentials: 'omit' })
      .then(async res => {
        if (res.status === 429) {
          const wait = Number(res.headers.get('Retry-After'));
          return { retryAfter: Number.isFinite(wait) && wait > 0 ? wait : 30 };
        }
        const data = await res.json().catch(() => null);
        if (res.status === 202 || (data && data.scanning)) {
          const wait = Number(res.headers.get('Retry-After'));
          return { scanning: true, listed: Number(data && data.listed) || 0, resolved: Number(data && data.resolved) || 0, retryAfter: Number.isFinite(wait) && wait > 0 ? wait : 0 };
        }
        if (!res.ok || !data) return null;
        if (msg.type === 'serverCounts') {
          return {
            total: Number(data.total) || 0,
            located: Number(data.located) || 0,
            updatedAt: data.updatedAt || null,
            latestVersion: Number.isFinite(data.latestVersion) ? data.latestVersion : null,
            regions: (Array.isArray(data.regions) ? data.regions : []).map(r => ({ datacenterId: Number(r.datacenterId), servers: Number(r.servers) || 0, players: Number(r.players) || 0 })).filter(r => Number.isFinite(r.datacenterId)),
          };
        }
        return {
          servers: (Array.isArray(data.servers) ? data.servers : []).filter(sv => sv && typeof sv.id === 'string').map(sv => ({ id: sv.id, playing: Number(sv.playing) || 0, maxPlayers: Number(sv.maxPlayers) || 0, ping: Number.isFinite(sv.ping) ? sv.ping : null, fps: Number.isFinite(sv.fps) ? sv.fps : null, datacenterId: Number(sv.datacenterId), placeVersion: Number.isFinite(sv.placeVersion) ? sv.placeVersion : null, startedAt: typeof sv.startedAt === 'string' ? sv.startedAt : null, playerTokens: (Array.isArray(sv.playerTokens) ? sv.playerTokens : []).filter(t => typeof t === 'string').slice(0, 5) })),
          nextCursor: typeof data.nextCursor === 'string' && data.nextCursor ? data.nextCursor : null,
        };
      })
      .catch(() => null)
      .then(sendResponse);
    return true;
  }

  if (msg.type === 'loadDraco') {
    if (!sender.tab) { sendResponse(false); return; }
    chrome.scripting.executeScript({ target: { tabId: sender.tab.id, frameIds: [sender.frameId || 0] }, files: [msg.script ? 'vendor/draco_decoder.js' : 'vendor/draco_wasm_wrapper.js', 'src/preview/draco.js'] })
      .then(() => sendResponse(true), () => sendResponse(false));
    return true;
  }

  if (msg.type === 'assetFile') {
    const id = String(msg.id || '');
    const format = ['avatar_meshpart_accessory', 'avatar_meshpart_head'].includes(msg.format) ? msg.format : '';
    if (!/^\d{1,20}$/.test(id)) { sendResponse({ status: 400 }); return; }
    const tryFetch = async (attempt) => {
      const res = await fetch(`https://assetdelivery.roblox.com/v2/asset/?id=${id}`, { credentials: 'include', headers: format ? { 'Roblox-AssetFormat': format } : {} });
      if ((res.status === 429 || res.status >= 500) && attempt < 1) {
        await new Promise(r => setTimeout(r, 700 * Math.pow(2, attempt) + Math.random() * 300));
        return tryFetch(attempt + 1);
      }
      return res;
    };
    tryFetch(0)
      .then(async res => {
        const data = await res.json().catch(() => null);
        const loc = data && Array.isArray(data.locations) && data.locations[0] && data.locations[0].location;
        sendResponse(res.ok && typeof loc === 'string' && /^https:\/\/([a-z0-9.-]+\.rbxcdn\.com|contentdelivery\.roblox\.com)\//.test(loc) ? { status: 200, location: loc, assetTypeId: Number(data.assetTypeId) || 0 } : { status: res.status || 0 });
      })
      .catch(() => sendResponse({ status: 0 }));
    return true;
  }

  if (msg.type === 'robloxAdmins') {
    const ids = [...new Set((Array.isArray(msg.ids) ? msg.ids : []).map(String).filter(id => /^\d{1,20}$/.test(id)))].slice(0, 200);
    if (!ids.length) { sendResponse({ admins: [] }); return; }
    robloxAdmins(ids).then(admins => sendResponse({ admins }), () => sendResponse({ admins: [] }));
    return true;
  }

  if (msg.type === 'forumMe') {
    forumMeFresh().then(a => sendResponse({ user: forumUser(a) }));
    return true;
  }

  if (msg.type === 'forumSignInClose') {
    const w = signInWindows.get(String(msg.pairing || ''));
    signInWindows.delete(String(msg.pairing || ''));
    if (w && w.windowId != null) chrome.windows.remove(w.windowId).catch(() => {});
    if (w && w.tabId != null) {
      chrome.tabs.update(w.tabId, { active: true }).catch(() => {});
      if (w.openerWindow != null) chrome.windows.update(w.openerWindow, { focused: true }).catch(() => {});
    }
    sendResponse(true);
    return;
  }

  if (msg.type === 'forumSignIn') {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    const pairing = [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
    const url = `${FORUM_API}/auth/start?pairing=${pairing}`;
    forumStart(url)
      .then(async ({ res, open }) => {
        if (open) {
          const opener = sender.tab ? await chrome.windows.get(sender.tab.windowId).catch(() => null) : null;
          const width = Math.min(760, opener ? opener.width - 40 : 760);
          const height = Math.min(860, opener ? opener.height - 40 : 860);
          const left = opener ? Math.round(opener.left + (opener.width - width) / 2) : undefined;
          const top = opener ? Math.round(opener.top + (opener.height - height) / 2) : undefined;
          const win = await chrome.windows.create({ url: open, type: 'popup', width, height, left, top, focused: true }).catch(() => null);
          if (!win) await chrome.tabs.create({ url: open, active: true });
          signInWindows.set(pairing, { windowId: win ? win.id : null, tabId: sender.tab ? sender.tab.id : null, openerWindow: sender.tab ? sender.tab.windowId : null });
          return { pairing };
        }
        const data = await res.json().catch(() => null);
        return { status: res.status, message: data && typeof data.message === 'string' ? data.message : '' };
      })
      .catch(() => ({ status: 0, message: '' }))
      .then(sendResponse);
    return true;
  }

  if (msg.type === 'forumClaim') {
    const pairing = String(msg.pairing || '');
    if (!/^[0-9a-f]{32}$/.test(pairing)) { sendResponse({ status: 400 }); return; }
    forumFetch('/auth/claim', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pairing }) }).then(res => {
      const d = res.data;
      if (res.status === 200 && d && typeof d.token === 'string' && d.token && /^\d+$/.test(String(d.userId))) {
        const auth = { token: d.token, userId: String(d.userId), username: String(d.username || ''), displayName: String(d.displayName || d.username || ''), role: forumRole(d.role), expiresAt: d.expiresAt || null };
        forumMeCheckedAt = Date.now();
        chrome.storage.local.set({ [FORUM_AUTH_KEY]: auth }, () => {
          sendResponse({ status: 200, user: forumUser(auth) });
          playtimeSync('full').catch(() => {});
          notesSync(true);
          friendLogSync(true);
        });
        return;
      }
      sendResponse({ status: res.status, message: d && typeof d.message === 'string' ? d.message : '' });
    });
    return true;
  }

  if (msg.type === 'forumSignOut') {
    forumAuth().then(async a => {
      if (a) await forumFetch('/auth/logout', { method: 'POST', headers: { authorization: 'Bearer ' + a.token } });
      forumMeCheckedAt = 0;
      chrome.storage.local.remove(FORUM_AUTH_KEY, () => sendResponse({ ok: true }));
    });
    return true;
  }

  if (msg.type === 'forumWrite') {
    const path = String(msg.path || '');
    if (!FORUM_WRITE.test(path)) { sendResponse({ status: 400, data: null }); return; }
    forumAuth().then(async a => {
      if (!a) return sendResponse({ status: 401, data: { message: lt('Sign in to post.') } });
      const res = await forumFetch(path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + a.token }, body: JSON.stringify(cleanWriteBody(path, msg.body)) });
      if (res.status === 401) chrome.storage.local.remove(FORUM_AUTH_KEY);
      sendResponse(res);
    });
    return true;
  }

  if (msg.type === 'forumApi') {
    const path = String(msg.path || '');
    if (!FORUM_PATH.test(path)) { sendResponse({ status: 400, data: null }); return; }
    const p = msg.params && typeof msg.params === 'object' ? msg.params : {};
    const params = new URLSearchParams();
    if (path === '/search') params.set('q', String(p.q || '').trim().slice(0, 50));
    if (path === '/search' && /^[a-z0-9-]{1,40}$/.test(String(p.forumId || ''))) params.set('forumId', p.forumId);
    if (/\/threads$/.test(path) && [1, 3, 7, 14, 30, 90, 180, 360].includes(Number(p.days))) params.set('days', String(Number(p.days)));
    const page = Number(p.page);
    if (Number.isInteger(page) && page > 1 && page < 100000) params.set('page', String(page));
    const query = params.toString();
    fetch(FORUM_API + path + (query ? `?${query}` : ''), { credentials: 'omit', cache: 'no-store' })
      .then(async res => {
        const data = await res.json().catch(() => null);
        const wait = Number(res.headers.get('Retry-After'));
        return { status: res.status, data, retryAfter: Number.isFinite(wait) && wait > 0 ? wait : 0 };
      })
      .catch(() => ({ status: 0, data: null }))
      .then(sendResponse);
    return true;
  }

  if (msg.type === 'tradeAdsList') {
    const p = msg.params && typeof msg.params === 'object' ? msg.params : {};
    if (p.mine) {
      siteFetch('/ads/mine', { credentials: 'include' }).then(sendResponse);
      return true;
    }
    const params = new URLSearchParams();
    const page = Number(p.page);
    params.set('page', String(Number.isInteger(page) && page > 0 && page < 100000 ? page : 0));
    if (['top', 'mid', 'low'].includes(p.tier)) params.set('tier', p.tier);
    if (/^(value|usd|rap)-(desc|asc)$/.test(p.sort)) params.set('sort', p.sort);
    for (const [key, name] of [['offerAny', 'offer_any'], ['offerSeries', 'offer_series'], ['wantAny', 'want_any'], ['wantSeries', 'want_series'], ['wantTags', 'want_tags']]) {
      const list = (Array.isArray(p[key]) ? p[key] : []).filter(x => /^[a-z0-9_]{1,40}$/.test(x)).slice(0, 80);
      if (list.length) params.set(name, list.join(','));
    }
    const players = (Array.isArray(p.players) ? p.players : []).filter(x => /^\d{1,20}$/.test(x)).slice(0, 200);
    if (players.length) params.set('players', players.join(','));
    if (p.own) params.set('own', '1');
    if (/^\d{1,20}$/.test(String(p.itemId || ''))) params.set('item_id', String(p.itemId));
    const q = String(p.q || '').trim().slice(0, 50);
    if (q) params.set('q', q);
    siteFetch('/ads/?' + params.toString(), p.own ? { credentials: 'include' } : {}).then(sendResponse);
    return true;
  }

  if (msg.type === 'routilityMe') {
    siteFetch('/auth/me', { credentials: 'include' }).then(res => {
      const d = res.data;
      sendResponse({ status: res.status, user: res.status === 200 && d && d.roblox_id ? { robloxId: String(d.roblox_id), name: String(d.username || ''), discord: !!(d.discord && d.discord.id) } : null });
    });
    return true;
  }

  if (msg.type === 'tradeAdsWrite') {
    const id = String(msg.id || '');
    const json = { 'content-type': 'application/json' };
    if (msg.action === 'create') {
      siteFetch('/ads/', { method: 'POST', credentials: 'include', headers: json, body: JSON.stringify(cleanAd(msg.body)) }).then(sendResponse);
      return true;
    }
    if (!/^[\w-]{1,40}$/.test(id)) { sendResponse({ status: 400, data: null }); return; }
    if (msg.action === 'repost') {
      siteFetch('/ads/' + id + '/repost', { method: 'POST', credentials: 'include', headers: json, body: JSON.stringify(msg.body ? cleanAd(msg.body) : {}) }).then(sendResponse);
      return true;
    }
    if (msg.action === 'delete') {
      siteFetch('/ads/' + id, { method: 'DELETE', credentials: 'include' }).then(sendResponse);
      return true;
    }
    if (msg.action === 'report') {
      const reason = String(msg.reason || '').trim().slice(0, 200);
      if (!reason) { sendResponse({ status: 400, data: { error: lt('Pick a reason.') } }); return; }
      siteFetch('/ads/' + id + '/report', { method: 'POST', credentials: 'include', headers: json, body: JSON.stringify({ reason }) }).then(sendResponse);
      return true;
    }
    sendResponse({ status: 400, data: null });
    return;
  }

  if (msg.type === 'robloxStatus') {
    robloxStatus().then(sendResponse);
    return true;
  }

  if (msg.type === 'getDatacenters') {
    getDatacenters(!!msg.force).then(sendResponse);
    return true;
  }

  if (msg.type === 'getHeadshots') {
    getHeadshots(msg.ids || []).then(sendResponse);
    return true;
  }

  if (msg.type === 'getHistory') {
    getHistory(msg.id).then(points => sendResponse({ points }));
    return true;
  }

  if (msg.type === 'reloadRobloxTabs') {
    chrome.tabs.query({ url: ['https://www.roblox.com/*', 'https://create.roblox.com/*'] }, (tabs) => {
      let n = 0;
      for (const tab of tabs || []) {
        if (sender.tab && tab.id === sender.tab.id) continue;
        chrome.tabs.reload(tab.id);
        n++;
      }
      sendResponse({ n });
    });
    return true;
  }

  if (msg.type === 'socialBadges') {
    const ids = [...new Set((msg.ids || []).map(String).filter(id => /^\d+$/.test(id)))].slice(0, 300);
    if (!ids.length) { sendResponse({}); return; }
    socialBadges(ids).then(sendResponse, () => sendResponse(null));
    return true;
  }

  if (msg.type === 'socialState') {
    const stale = msg.me && String(msg.me) !== String(meCache.id);
    (stale ? signedInUser(true) : Promise.resolve(true)).then(ok => (ok ? socialState() : { me: null, minor: null, verified: false })).then(sendResponse, () => sendResponse(null));
    return true;
  }

  if (msg.type === 'socialSync') {
    socialSync(!!msg.force).then(sendResponse, () => sendResponse({ ok: false }));
    return true;
  }

  if (msg.type === 'socialSendNote') {
    const to = String(msg.toUserId || '');
    const text = String(msg.text || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, 200);
    if (!/^\d+$/.test(to) || !text) { sendResponse({ ok: false, status: 400 }); return; }
    socialCall('/notes', 'POST', { toUserId: Number(to), text }).then(r => sendResponse({ ok: r.status === 200 || r.status === 201, status: r.status, error: r.data && r.data.error, retryAfter: r.retryAfter || (r.data && r.data.retryAfter) }));
    return true;
  }

  if (msg.type === 'socialNotes') {
    socialCall('/notes', 'GET').then(r => sendResponse(r.status === 200 && r.data && Array.isArray(r.data.notes) ? r.data.notes : null));
    return true;
  }

  if (msg.type === 'socialReport') {
    const id = String(msg.id || '');
    if (!/^[\w-]{1,64}$/.test(id)) { sendResponse({ ok: false }); return; }
    socialCall('/notes/' + id + '/report', 'POST').then(r => sendResponse({ ok: r.status >= 200 && r.status < 300 }));
    return true;
  }

  if (msg.type === 'socialBlock') {
    const id = String(msg.userId || '');
    if (!/^\d+$/.test(id)) { sendResponse({ ok: false }); return; }
    socialCall('/blocks', 'POST', { userId: Number(id) }).then(r => sendResponse({ ok: r.status >= 200 && r.status < 300 }));
    return true;
  }

  if (msg.type === 'playerLookup') {
    const ids = [...new Set((msg.ids || []).map(String).filter(id => /^\d+$/.test(id)))].slice(0, 100);
    if (!ids.length) { sendResponse({}); return; }
    getJson(`${API_BASE}/players/lookup?ids=${ids.join(',')}`).then(data => sendResponse(data && data.players && typeof data.players === 'object' ? data.players : null));
    return true;
  }

  if (msg.type === 'playerAdCount') {
    const id = String(msg.id || '');
    if (!/^\d{1,20}$/.test(id)) { sendResponse(null); return; }
    getJson(`https://routility.io/web/player-ads/${id}?page=0`).then(d => sendResponse(d && Number.isInteger(d.total) && d.total >= 0 ? { total: d.total } : null), () => sendResponse(null));
    return true;
  }

  if (msg.type === 'massCheck') {
    const id = String(msg.id || '');
    if (!/^\d{1,20}$/.test(id)) { sendResponse(null); return; }
    fetch(`https://routility.io/web/inventory/${id}`, { credentials: 'omit', signal: AbortSignal.timeout(20000) }).then(async res => {
      if (res.status === 429) return { retryAfter: Number(res.headers.get('Retry-After')) || 30 };
      const d = res.ok ? await res.json() : null;
      if (!d || !Array.isArray(d.assetsField)) return null;
      const now = Date.now() / 1000;
      const holds = d.holds || {};
      const items = d.assetsField.map(a => {
        const copies = Array.isArray(a.uaids) ? a.uaids : [];
        const held = copies.filter(x => {
          const h = holds[x.uaid] || holds[x.ciid];
          return h && Number(h.until) > 0 ? h.until > now : !!x.on_hold;
        }).length;
        const total = Math.max(Number(a.amount) || 0, copies.length);
        return { id: String(a.asset_id), total, free: total - held };
      });
      return { private: !!d.private, complete: d.scan_complete === true, value: Number(d.value) || 0, count: items.reduce((t, x) => t + x.total, 0), items };
    }).then(sendResponse, () => sendResponse(null));
    return true;
  }

  if (msg.type === 'searchPlayers') {
    const q = String(msg.query || '').trim().slice(0, 50);
    if (q.length < 3) { sendResponse([]); return; }
    getJson(`${API_BASE}/players?q=${encodeURIComponent(q)}&limit=10`).then(data => sendResponse(data && Array.isArray(data.players) ? data.players : null));
    return true;
  }

  if (msg.type === 'getFriends') {
    const id = String(msg.userId || '');
    if (!/^\d{1,20}$/.test(id)) { sendResponse(null); return; }
    getJson(`${API_BASE}/friends/${id}`).then(data => sendResponse(data));
    return true;
  }

  if (msg.type === 'getCacheStatus') {
    chrome.storage.local.get(['routilityLastFetch', 'routilityItemCount']).then(stored => {
      sendResponse({
        lastFetch: stored.routilityLastFetch || null,
        itemCount: stored.routilityItemCount || 0,
      });
    });
    return true;
  }

  if (msg.type === 'refreshCache') {
    fetchAllItems().then(result => sendResponse({ ok: !!result }));
    return true;
  }
});

const NOTIFY_ALARM = 'routilityNotify';
const NOTIFY_SEEN = 'routilityNotifySeen';
const NOTIFY_LINKS = 'routilityNotifyLinks';
const NOTIFY_DEFAULTS = { notifyInbound: true, notifyOutbound: true, notifyCompleted: true, notifyDeclined: true, notifyLimiteds: true, notifyUgc: false, priceAlerts: true };
const ALERTS_KEY = 'routilityPriceAlerts';
const TRADE_KINDS = [['inbound', 'notifyInbound'], ['outbound', 'notifyOutbound'], ['completed', 'notifyCompleted'], ['inactive', 'notifyDeclined']];
let notifyRunning = null;
let meCache = { id: null, at: 0 };

const HOOK_KEY = 'routilityDiscord';
const HOOK_RE = /^https:\/\/(?:(?:ptb|canary)\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/;
const HOOK_SETTING = { inbound: 'notifyInbound', outbound: 'notifyOutbound', completed: 'notifyCompleted', declined: 'notifyDeclined', limiteds: 'notifyLimiteds', ugc: 'notifyUgc', alerts: 'priceAlerts' };
const HOOK_DEFAULTS = {
  url: '',
  on: { inbound: true, outbound: false, completed: true, declined: true, limiteds: true, ugc: false, alerts: true },
  pingFor: { inbound: false, outbound: false, completed: false, declined: false, limiteds: true, ugc: false, alerts: true },
  ping: 'none',
  pingId: '',
  branded: false,
};
const HOOK_FOOTER = { text: 'RoUtility', icon_url: 'https://routility.io/apple-touch-icon.png' };
const HOOK_COLORS = { inbound: 0x335fff, outbound: 0x8a8f98, completed: 0x2fb35e, declined: 0xe5243b, limiteds: 0xf1c40f, ugc: 0x9b59b6, alerts: 0x3b9cff };

function hookFrom(raw) {
  const st = raw && typeof raw === 'object' ? raw : {};
  return { ...HOOK_DEFAULTS, ...st, on: { ...HOOK_DEFAULTS.on, ...(st.on || {}) }, pingFor: { ...HOOK_DEFAULTS.pingFor, ...(st.pingFor || {}) } };
}

async function hookConfig() {
  return hookFrom((await chrome.storage.local.get(HOOK_KEY))[HOOK_KEY]);
}

async function notifySettings() {
  const st = await chrome.storage.local.get(['routilitySettings', HOOK_KEY]);
  const s = st.routilitySettings || {};
  const desk = {};
  for (const [k, d] of Object.entries(NOTIFY_DEFAULTS)) desk[k] = s[k] === undefined ? d : s[k] !== false;
  const hook = hookFrom(st[HOOK_KEY]);
  const live = HOOK_RE.test(hook.url);
  const out = {};
  for (const [kind, key] of Object.entries(HOOK_SETTING)) out[key] = desk[key] || (live && !!hook.on[kind]);
  Object.defineProperty(out, 'desk', { value: desk });
  Object.defineProperty(out, 'hook', { value: live ? hook : null });
  return out;
}

const deskOf = (s) => s.desk || s;
const hookFor = (s, kind) => (s.hook && s.hook.on[kind] ? s.hook : null);

async function syncNotifyAlarm() {
  const s = await notifySettings();
  const on = Object.values(s).some(Boolean);
  const existing = await chrome.alarms.get(NOTIFY_ALARM);
  if (on && !existing) chrome.alarms.create(NOTIFY_ALARM, { periodInMinutes: 1, delayInMinutes: 0.1 });
  if (!on && existing) chrome.alarms.clear(NOTIFY_ALARM);
}

const authCooldown = new Map();

function authKey(url) {
  const u = new URL(url);
  return u.host + u.pathname.replace(/\/(?:\d+|[0-9a-f]{8}-[0-9a-f-]{27})(?=\/|$)/gi, '/#');
}

async function authJson(url) {
  const bucket = authKey(url);
  if (Date.now() < (authCooldown.get(bucket) || 0)) return { status: 429, data: null };
  try {
    const res = await fetch(url, { credentials: 'include', cache: 'no-store' });
    if (res.status === 429) {
      const wait = Number(res.headers.get('Retry-After'));
      authCooldown.set(bucket, Date.now() + (Number.isFinite(wait) && wait > 0 ? wait * 1000 : 60000));
      return { status: 429, data: null };
    }
    if (!res.ok) return { status: res.status, data: null };
    return { status: 200, data: await res.json() };
  } catch {
    return { status: 0, data: null };
  }
}

async function signedInUser(fresh) {
  if (!fresh && meCache.id && Date.now() - meCache.at < 10 * 60 * 1000) return meCache.id;
  const r = await authJson('https://users.roblox.com/v1/users/authenticated');
  if (r.status === 200 || r.status === 401) {
    meCache = { id: r.data && r.data.id ? String(r.data.id) : null, at: Date.now() };
    return meCache.id;
  }
  return !fresh && Date.now() - meCache.at < 30 * 60 * 1000 ? meCache.id : null;
}

const CLOUD_KEY_NAME = 'RoUtility';
const CLOUD_KEY_DESC = 'Lets RoUtility show when you joined a community. It has no permissions and is only used from your own browser.';
let cloudToken = null;
const cloudKeyMemo = new Map();

async function cloudPost(path, body) {
  for (let i = 0; i < 2; i++) {
    const res = await fetch('https://apis.roblox.com/cloud-authentication/v1/' + path, { method: 'POST', credentials: 'include', headers: Object.assign({ 'content-type': 'application/json' }, cloudToken ? { 'x-csrf-token': cloudToken } : {}), body: JSON.stringify(body || {}) });
    if (res.status === 403 && res.headers.get('x-csrf-token')) {
      cloudToken = res.headers.get('x-csrf-token');
      continue;
    }
    return res.ok ? res.json() : null;
  }
  return null;
}

async function cloudKeyName() {
  const st = await chrome.storage.local.get('routilityCloudTag');
  let tag = st.routilityCloudTag;
  if (!/^[0-9a-f]{4}$/.test(tag || '')) {
    tag = Math.floor(Math.random() * 65536).toString(16).padStart(4, '0');
    await chrome.storage.local.set({ routilityCloudTag: tag });
  }
  return CLOUD_KEY_NAME + ' ' + tag;
}

async function makeCloudKey(uid) {
  const can = await cloudPost('canUseApiKeys');
  if (!can || !can.canUseApiKeys) return null;
  const name = await cloudKeyName();
  let mine = null;
  let cursor = '';
  for (let page = 0; page < 5 && !mine; page++) {
    const list = await cloudPost('apiKeys', { cursor, limit: 50, reverse: false });
    mine = ((list && list.cloudAuthInfo) || []).find(k => k.cloudAuthUserConfiguredProperties?.name === name) || null;
    cursor = list && list.nextPageCursor;
    if (!cursor) break;
  }
  const made = mine
    ? await cloudPost(`apiKey/${mine.id}/regenerate`)
    : await cloudPost('apiKey', { cloudAuthUserConfiguredProperties: { name, description: CLOUD_KEY_DESC, isEnabled: true, allowedCidrs: ['0.0.0.0/0'], scopes: [] } });
  if (!made || !made.apikeySecret) return null;
  const st = await chrome.storage.local.get('routilityCloudKeys');
  await chrome.storage.local.set({ routilityCloudKeys: { ...(st.routilityCloudKeys || {}), [uid]: { secret: made.apikeySecret, id: made.cloudAuthInfo?.id || mine?.id || '' } } });
  return made.apikeySecret;
}

async function cloudKey(uid, fresh) {
  if (!fresh) {
    const st = await chrome.storage.local.get('routilityCloudKeys');
    const have = (st.routilityCloudKeys || {})[uid];
    if (have && have.secret) return have.secret;
  }
  if (!cloudKeyMemo.has(uid)) cloudKeyMemo.set(uid, makeCloudKey(uid).catch(() => null).finally(() => setTimeout(() => cloudKeyMemo.delete(uid), 60000)));
  return cloudKeyMemo.get(uid);
}

const JOINED_TTL = 30 * 86400000;
const JOINED_NONE_TTL = 3600000;
const CLOUD_FAIL_WAIT = 86400000;

async function groupJoined(gid) {
  if (!/^\d+$/.test(gid)) return null;
  const uid = await signedInUser(true);
  if (!uid) return null;
  const tag = uid + ':' + gid;
  const st = await chrome.storage.local.get(['routilityJoined', 'routilityCloudFail']);
  const memo = st.routilityJoined || {};
  if (memo[tag] && Date.now() - memo[tag].at < (memo[tag].t ? JOINED_TTL : JOINED_NONE_TTL)) return memo[tag].t || null;
  if (st.routilityCloudFail && Date.now() - st.routilityCloudFail < CLOUD_FAIL_WAIT) return null;
  const url = `https://apis.roblox.com/cloud/v2/groups/${gid}/memberships?maxPageSize=1&filter=${encodeURIComponent(`user == 'users/${uid}'`)}`;
  for (let i = 0; i < 2; i++) {
    const key = await cloudKey(uid, i > 0);
    if (!key) return null;
    const res = await fetch(url, { credentials: 'omit', headers: { 'x-api-key': key } }).catch(() => null);
    if (!res) return null;
    if (res.status === 401) {
      if (i > 0) await chrome.storage.local.set({ routilityCloudFail: Date.now() });
      continue;
    }
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    const t = data?.groupMemberships?.[0]?.createTime || '';
    const now = Date.now();
    const next = Object.fromEntries(Object.entries({ ...((await chrome.storage.local.get('routilityJoined')).routilityJoined || {}), [tag]: { t, at: now } }).filter(([, v]) => now - v.at < JOINED_TTL).slice(-500));
    await chrome.storage.local.set({ routilityJoined: next });
    return t || null;
  }
  return null;
}

async function dataUrl(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const type = (res.headers.get('content-type') || 'image/png').split(';')[0].trim().toLowerCase();
    const bytes = new Uint8Array(await res.arrayBuffer());
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return `data:${type};base64,${btoa(bin)}`;
  } catch {
    return null;
  }
}

async function thumbUrl(kind, id) {
  const url = kind === 'user'
    ? `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${id}&size=150x150&format=Png&isCircular=false`
    : `https://thumbnails.roblox.com/v1/assets?assetIds=${id}&size=420x420&format=Png&isCircular=false`;
  const r = await authJson(url);
  return (r.data && r.data.data && r.data.data[0] && r.data.data[0].imageUrl) || '';
}

async function thumbData(kind, id) {
  const img = await thumbUrl(kind, id);
  return (img && await dataUrl(img)) || chrome.runtime.getURL('assets/icons/icon128.png');
}

const FIAT_SYMBOLS = { USD: '$', EUR: '€', GBP: '£', CAD: 'C$', AUD: 'A$', JPY: '¥', CNY: '¥', KRW: '₩', INR: '₹', BRL: 'R$', MXN: 'MX$', TRY: '₺', CHF: 'CHF\u00a0', SGD: 'S$', HKD: 'HK$' };
let fiatBg = { symbol: '$', rate: 1 };
let robuxUsdBg = 0.0038;
let fiatFetching = null;
let fiatTried = 0;

function fiatSync(s, store) {
  const want = s && FIAT_SYMBOLS[s.currency] ? s.currency : 'USD';
  const rate = want === 'USD' ? 1 : Number(store && store.rates && store.rates[want]);
  fiatBg = rate > 0 ? { symbol: FIAT_SYMBOLS[want], rate } : { symbol: '$', rate: 1 };
  const custom = Number(s && s.calcRate);
  const code = (s && s.calcRateCurrency) || 'USD';
  const fx = code === 'USD' ? 1 : Number(store && store.rates && store.rates[code]) || 1;
  robuxUsdBg = s && s.calcRobux === 'custom' && custom > 0 ? custom / fx / 1000 : 0.0038;
}

chrome.storage.local.get(['routilitySettings', 'routilityFiatRates'], (st) => fiatSync(st.routilitySettings, st.routilityFiatRates));
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !(changes.routilitySettings || changes.routilityFiatRates)) return;
  chrome.storage.local.get(['routilitySettings', 'routilityFiatRates'], (st) => fiatSync(st.routilitySettings, st.routilityFiatRates));
});

function fiatRates() {
  if (fiatFetching) return fiatFetching;
  fiatFetching = (async () => {
    const { routilityFiatRates: have } = await chrome.storage.local.get('routilityFiatRates');
    if (have && Date.now() - Number(have.ts) < 12 * 3600e3 && Object.keys(FIAT_SYMBOLS).every(code => Number(have.rates && have.rates[code]) > 0)) return have;
    if (Date.now() - fiatTried < 10 * 60e3) return have || null;
    fiatTried = Date.now();
    const r = await fetch('https://open.er-api.com/v6/latest/USD', { credentials: 'omit' });
    const d = r.ok ? await r.json() : null;
    if (!d || !d.rates) return have || null;
    const rates = {};
    for (const code of Object.keys(FIAT_SYMBOLS)) if (Number(d.rates[code]) > 0) rates[code] = Number(d.rates[code]);
    const next = { rates, ts: Date.now() };
    await chrome.storage.local.set({ routilityFiatRates: next });
    return next;
  })().catch(() => null).finally(() => { fiatFetching = null; });
  return fiatFetching;
}

function wholeUsd(n) {
  return fiatBg.symbol + Math.round(n * fiatBg.rate).toLocaleString('en-US');
}

let openJobs = 0;

function track(job) {
  openJobs++;
  const done = () => { openJobs--; };
  job.then(done, done);
  return job;
}

const serialJobs = new Map();

function serial(name, fn) {
  const prev = serialJobs.get(name) || Promise.resolve();
  const job = track(prev.then(fn, fn));
  serialJobs.set(name, job.catch(() => {}));
  return job;
}

function notifyOpts(opts) {
  if (!FIREFOX) return opts;
  const { buttons, requireInteraction, contextMessage, imageUrl, ...rest } = opts;
  if (contextMessage) rest.message = rest.message + '\n' + contextMessage;
  if (rest.type !== 'basic') rest.type = 'basic';
  return rest;
}

async function showNotification(id, title, message, iconUrl, link, context, extra) {
  await serial('notifyLinks', async () => {
    const links = (await chrome.storage.session.get(NOTIFY_LINKS))[NOTIFY_LINKS] || {};
    links[id] = { open: link, buttons: (extra && extra.buttons || []).map(b => b.url) };
    const keys = Object.keys(links);
    if (keys.length > 50) delete links[keys[0]];
    await chrome.storage.session.set({ [NOTIFY_LINKS]: links });
  });
  const opts = { type: extra && extra.imageUrl ? 'image' : 'basic', iconUrl, title, message, priority: 1 };
  if (context) opts.contextMessage = context;
  if (extra && extra.imageUrl) opts.imageUrl = extra.imageUrl;
  if (extra && extra.buttons && extra.buttons.length) opts.buttons = extra.buttons.slice(0, 2).map(b => ({ title: b.title }));
  await new Promise(resolve => chrome.notifications.create(id, notifyOpts(opts), () => { void chrome.runtime.lastError; resolve(); }));
}

function hookPing(cfg) {
  const id = String(cfg.pingId || '').replace(/\D/g, '');
  if (cfg.ping === 'everyone') return { content: '@everyone', allowed: { parse: ['everyone'] } };
  if (cfg.ping === 'here') return { content: '@here', allowed: { parse: ['everyone'] } };
  if (cfg.ping === 'me' && id) return { content: `<@${id}>`, allowed: { users: [id] } };
  if (cfg.ping === 'role' && id) return { content: `<@&${id}>`, allowed: { roles: [id] } };
  return { content: '', allowed: { parse: [] } };
}

async function hookBrand(url) {
  try {
    const bytes = new Uint8Array(await (await fetch(chrome.runtime.getURL('assets/icons/icon128.png'))).arrayBuffer());
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    const r = await fetch(url, { method: 'PATCH', credentials: 'omit', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'RoUtility', avatar: 'data:image/png;base64,' + btoa(bin) }) });
    return r.ok;
  } catch {
    return false;
  }
}

let hookChain = Promise.resolve();

function sendHook(cfg, kind, embed, image) {
  const job = hookChain.then(async () => {
    if (!cfg || !HOOK_RE.test(cfg.url)) return { error: lt('Save a Discord webhook first.') };
    const ping = cfg.pingFor[kind] ? hookPing(cfg) : { content: '', allowed: { parse: [] } };
    const payload = { username: 'RoUtility', content: ping.content, allowed_mentions: ping.allowed, embeds: [{ ...embed, footer: HOOK_FOOTER, timestamp: new Date().toISOString() }] };
    let blob = null;
    if (image) {
      try { blob = await (await fetch(image)).blob(); } catch {}
    }
    if (!blob && payload.embeds[0].image) delete payload.embeds[0].image;
    for (let i = 0; i < 3; i++) {
      let body = JSON.stringify(payload);
      let headers = { 'content-type': 'application/json' };
      if (blob) {
        body = new FormData();
        body.append('payload_json', JSON.stringify(payload));
        body.append('files[0]', blob, 'trade.png');
        headers = {};
      }
      let r;
      try {
        r = await fetch(cfg.url + '?wait=true', { method: 'POST', credentials: 'omit', headers, body });
      } catch {
        return { error: lt('Couldn’t reach Discord.') };
      }
      if (r.status === 429) {
        const d = await r.json().catch(() => ({}));
        await new Promise(res => setTimeout(res, Math.min(10000, (Number(d.retry_after) || 1) * 1000)));
        continue;
      }
      if (r.ok) return { ok: true };
      if (r.status === 401 || r.status === 404) return { error: lt('Discord says this webhook doesn’t exist anymore.') };
      return { error: lt('Discord answered {status}.', { status: r.status }) };
    }
    return { error: lt('Discord kept saying slow down. Try again in a minute.') };
  }).catch(() => ({ error: lt('Couldn’t send it. Try again.') }));
  hookChain = job;
  return track(job);
}

const hookText = (v) => String(v || '').replace(/[\\`*_~|>#[\]()]/g, '\\$&');

function hookSide(side, useUsd) {
  const n = (v) => Math.round(v).toLocaleString('en-US');
  const many = side.names.length > 1;
  const lines = side.names.slice(0, 8).map((name, i) => {
    const v = (side.vals || [])[i] || 0;
    return many && v > 0 ? `${hookText(name)} \`${n(v)}\`` : hookText(name);
  });
  if (side.names.length > 8) lines.push(`+${side.names.length - 8}`);
  if (side.robux) lines.push(`R$ ${n(side.robux)}`);
  if (!lines.length) lines.push(lt('nothing'));
  lines.push('');
  if (side.value > 0) lines.push(`${lt('Value')}: **${n(side.value)}**`);
  if (side.rap > 0) lines.push(`${lt('RAP')}: ${n(side.rap)}`);
  if (useUsd && side.usd > 0) lines.push(`USD: **${wholeUsd(side.usd)}**`);
  return lines.join('\n').slice(0, 1024);
}

const hookRobux = (v) => `${Math.round(Number(v)).toLocaleString('en-US')} R$`;

function limitedEmbed(ev, kind, pic, rap, tint) {
  const went = ev.type === 'became_limited';
  const title = went ? lt('Went Limited') : ev.isRoblox ? lt('New Limited') : lt('New UGC Limited');
  const embed = { title, url: `https://www.roblox.com/catalog/${ev.id}`, color: tint == null ? HOOK_COLORS[kind] : tint, description: `**${hookText(ev.name || lt('Unnamed item'))}**`, fields: [] };
  const add = (name, value) => embed.fields.push({ name, value: String(value), inline: true });
  const qty = Number(ev.totalQuantity) || 0;
  if (went) {
    if (rap > 0) add(lt('RAP'), hookRobux(rap));
    if (Number(ev.lowestResalePrice) > 0) add(lt('Lowest Price'), hookRobux(ev.lowestResalePrice));
  } else if (ev.priceKind === 'sale' && ev.price != null) {
    add(lt('Sale Price'), Number(ev.price) > 0 ? hookRobux(ev.price) : lt('Free'));
  }
  if (qty > 0) add(lt('Copies'), qty.toLocaleString('en-US'));
  if (!ev.isRoblox && ev.creatorName) {
    const link = ev.creatorId ? (ev.creatorType === 'Group' ? `https://www.roblox.com/communities/${ev.creatorId}` : `https://www.roblox.com/users/${ev.creatorId}/profile`) : '';
    add(lt('Creator'), link ? `[${hookText(ev.creatorName)}](${link})` : hookText(ev.creatorName));
  }
  if (!embed.fields.length) delete embed.fields;
  if (pic) embed.thumbnail = { url: pic };
  return embed;
}

function alertEmbed(id, name, top, target, pic, tint) {
  const embed = { title: lt('Price Alert'), url: `https://www.roblox.com/catalog/${id}#resellers`, color: tint == null ? HOOK_COLORS.alerts : tint, description: `**${hookText(name)}**`, fields: [] };
  const add = (label, value) => embed.fields.push({ name: label, value: String(value), inline: true });
  add(lt('Price'), hookRobux(top.price));
  add(lt('Your Alert'), hookRobux(target));
  if (top.serialNumber) add(lt('Serial'), '#' + Number(top.serialNumber).toLocaleString('en-US'));
  if (top.seller && top.seller.name) {
    const sid = top.seller.sellerId;
    const link = sid ? (top.seller.sellerType === 'Group' ? `https://www.roblox.com/communities/${sid}` : `https://www.roblox.com/users/${sid}/profile`) : '';
    add(lt('Seller'), link ? `[${hookText(top.seller.name)}](${link})` : hookText(top.seller.name));
  }
  if (pic) embed.thumbnail = { url: pic };
  return embed;
}

async function picColor(url) {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const bmp = await createImageBitmap(await res.blob());
    const c = new OffscreenCanvas(40, 40);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(bmp, 0, 0, 40, 40);
    const px = g.getImageData(0, 0, 40, 40).data;
    const bins = new Array(24).fill(null).map(() => ({ w: 0, r: 0, g: 0, b: 0 }));
    const all = { w: 0, r: 0, g: 0, b: 0 };
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 160) continue;
      const r = px[i], gr = px[i + 1], bl = px[i + 2];
      const max = Math.max(r, gr, bl);
      const min = Math.min(r, gr, bl);
      all.w++; all.r += r; all.g += gr; all.b += bl;
      const sat = max ? (max - min) / max : 0;
      if (sat < 0.25 || max < 50) continue;
      let h = 0;
      const d = max - min;
      if (max === r) h = ((gr - bl) / d + 6) % 6;
      else if (max === gr) h = (bl - r) / d + 2;
      else h = (r - gr) / d + 4;
      const bin = bins[Math.floor(h * 4) % 24];
      const w = sat * max;
      bin.w += w; bin.r += r * w; bin.g += gr * w; bin.b += bl * w;
    }
    if (!all.w) return null;
    const best = bins.reduce((a, b) => (b.w > a.w ? b : a));
    const pick = best.w > all.w * 20 ? [best.r / best.w, best.g / best.w, best.b / best.w] : [all.r / all.w, all.g / all.w, all.b / all.w];
    return pick.reduce((n, v) => n * 256 + Math.max(0, Math.min(255, Math.round(v))), 0);
  } catch {
    return null;
  }
}

async function resaleRap(id) {
  const r = await authJson(`https://economy.roblox.com/v1/assets/${id}/resale-data`);
  return Number(r.data && r.data.recentAveragePrice) || 0;
}

function tradeEmbed(kind, user, sides, face, card) {
  const name = user.displayName && user.displayName !== user.name ? `${user.displayName} (@${user.name})` : (user.name ? '@' + user.name : lt('someone'));
  const embed = { title: TRADE_TEXT[kind === 'declined' ? 'inactive' : kind][0](), url: 'https://www.roblox.com/trades', color: HOOK_COLORS[kind] };
  if (sides) {
    const a = sides.useUsd ? sides.give.usd : sides.give.rap;
    const b = sides.useUsd ? sides.get.usd : sides.get.rap;
    embed.color = b > a ? 0x2fb35e : b < a ? 0xe5243b : 0x8a8f98;
  }
  embed.author = { name, url: `https://www.roblox.com/users/${user.id}/profile` };
  if (face) embed.author.icon_url = face;
  if (sides) {
    embed.description = `**${diffLine(sides)}**`;
    embed.fields = [{ name: lt('You Give'), value: hookSide(sides.give, sides.useUsd), inline: true }, { name: lt('You Get'), value: hookSide(sides.get, sides.useUsd), inline: true }];
    if (card) embed.image = { url: 'attachment://trade.png' };
  }
  return embed;
}

async function tradeSides(tradeId, partnerId) {
  const r = await authJson(`https://trades.roblox.com/v2/trades/${tradeId}`);
  const d = r.data;
  if (!d || !d.participantAOffer || !d.participantBOffer) return null;
  const theirs = String(d.participantAOffer.user && d.participantAOffer.user.id) === String(partnerId) ? d.participantAOffer : d.participantBOffer;
  const mine = theirs === d.participantAOffer ? d.participantBOffer : d.participantAOffer;
  const items = await getItems();
  const side = (offer) => {
    let usd = 0;
    let rap = 0;
    let value = 0;
    let priced = true;
    const ids = [];
    const names = [];
    const vals = [];
    for (const it of offer.items || []) {
      const target = String(it.itemTarget && it.itemTarget.targetId || '');
      const bundle = it.itemTarget && it.itemTarget.itemType === 'Bundle';
      if (target) ids.push((bundle ? 'b' : '') + target);
      const v = bundle ? bundleIndex(items).get(target) : items[target];
      const itemRap = Number(it.recentAveragePrice) || 0;
      const itemValue = v && v.value > 0 ? v.value : itemRap;
      if (it.itemName) {
        names.push(it.itemName);
        vals.push(itemValue);
      }
      if (v && v.usd > 0) usd += v.usd;
      else priced = false;
      rap += itemRap;
      value += itemValue;
    }
    const robux = Number(offer.robux) || 0;
    return { usd: usd + robux * robuxUsdBg, rap, value: value + Math.floor(robux * 7 / 10), priced, ids, names, vals, robux };
  };
  const give = side(mine);
  const get = side(theirs);
  if (!give.ids.length && !get.ids.length) return null;
  const useUsd = give.priced && get.priced && (give.usd > 0 || get.usd > 0);
  return { give, get, useUsd };
}

function sideTotal(side, useUsd) {
  return useUsd ? wholeUsd(side.usd) : `R$ ${side.rap.toLocaleString('en-US')}`;
}

function diffLine(t) {
  const a = t.useUsd ? t.give.usd : t.give.rap;
  const b = t.useUsd ? t.get.usd : t.get.rap;
  const diff = b - a;
  const amount = t.useUsd ? wholeUsd(Math.abs(diff)) : `R$ ${Math.abs(diff).toLocaleString('en-US')}`;
  const pct = a > 0 ? Math.round(Math.abs(diff) / a * 100) : 0;
  if (diff === 0) return t.useUsd ? lt('Even trade') : lt('Even trade RAP');
  const vars = { amount: `${diff > 0 ? '+' : '−'}${amount}`, pct: pct ? ` (${diff > 0 ? '+' : '−'}${pct}%)` : '' };
  if (t.useUsd) return diff > 0 ? lt('{amount}{pct} in your favor', vars) : lt('{amount}{pct} against you', vars);
  return diff > 0 ? lt('{amount}{pct} RAP in your favor', vars) : lt('{amount}{pct} RAP against you', vars);
}

function itemsLine(t) {
  const part = (side) => {
    const list = side.names.slice(0, 2).join(', ') + (side.names.length > 2 ? ` +${side.names.length - 2}` : '');
    const robux = side.robux ? `R$ ${side.robux.toLocaleString('en-US')}` : '';
    return [list, robux].filter(Boolean).join(' + ') || lt('nothing');
  };
  const line = `${part(t.give)} → ${part(t.get)}`;
  return line.length > 90 ? line.slice(0, 89) + '…' : line;
}

async function assetBitmaps(ids) {
  const out = new Map();
  if (!ids.length) return out;
  const unique = [...new Set(ids)];
  const assets = unique.filter(id => !id.startsWith('b')).slice(0, 30);
  const bundles = unique.filter(id => id.startsWith('b')).map(id => id.slice(1)).slice(0, 30);
  const [a, b] = await Promise.all([
    assets.length ? authJson(`https://thumbnails.roblox.com/v1/assets?assetIds=${assets.join(',')}&size=150x150&format=Png&isCircular=false`) : null,
    bundles.length ? authJson(`https://thumbnails.roblox.com/v1/bundles/thumbnails?bundleIds=${bundles.join(',')}&size=150x150&format=Png&isCircular=false`) : null,
  ]);
  const load = (r, prefix) => ((r && r.data && r.data.data) || []).map(async (x) => {
    if (!x.imageUrl) return;
    try {
      const res = await fetch(x.imageUrl);
      if (res.ok) out.set(prefix + String(x.targetId), await createImageBitmap(await res.blob()));
    } catch {}
  });
  await Promise.all([...load(a, ''), ...load(b, 'b')]);
  return out;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

async function hookCard(t) {
  try {
    const bitmaps = await (t.bitmaps || (t.bitmaps = assetBitmaps([...t.give.ids, ...t.get.ids])));
    const count = (side) => Math.max(1, Math.min(4, side.ids.length));
    const gap = 12;
    const size = Math.min(120, Math.floor((340 - gap * (Math.max(count(t.give), count(t.get)) - 1)) / Math.max(count(t.give), count(t.get))));
    const W = 800;
    const H = size + 24;
    const c = new OffscreenCanvas(W, H);
    const g = c.getContext('2d');
    const group = (side, cx) => {
      const many = side.ids.length > 4;
      const shown = many ? 3 : side.ids.length;
      const tiles = Math.max(1, shown + (many ? 1 : 0));
      let x = cx - (tiles * size + (tiles - 1) * gap) / 2;
      const y = (H - size) / 2;
      for (let i = 0; i < tiles; i++) {
        g.fillStyle = 'rgba(128, 132, 142, 0.16)';
        roundRect(g, x, y, size, size, Math.round(size * 0.16));
        g.fill();
        if (i < shown) {
          const bmp = bitmaps.get(side.ids[i]);
          if (bmp) g.drawImage(bmp, x + size * 0.08, y + size * 0.08, size * 0.84, size * 0.84);
        } else if (many) {
          g.fillStyle = 'rgba(148, 155, 164, 1)';
          g.font = `700 ${Math.round(size * 0.28)}px "gg sans", "Segoe UI", system-ui, sans-serif`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(`+${side.ids.length - shown}`, x + size / 2, y + size / 2);
        }
        x += size + gap;
      }
    };
    group(t.give, 200);
    group(t.get, 600);
    const mx = W / 2;
    const my = H / 2;
    g.fillStyle = 'rgba(128, 132, 142, 0.16)';
    g.beginPath();
    g.arc(mx, my, 26, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(148, 155, 164, 1)';
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(mx - 10, my - 5); g.lineTo(mx + 10, my - 5); g.moveTo(mx + 5, my - 10); g.lineTo(mx + 10, my - 5); g.lineTo(mx + 5, my);
    g.moveTo(mx + 10, my + 6); g.lineTo(mx - 10, my + 6); g.moveTo(mx - 5, my + 1); g.lineTo(mx - 10, my + 6); g.lineTo(mx - 5, my + 11);
    g.stroke();
    const blob = await c.convertToBlob({ type: 'image/png' });
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return `data:image/png;base64,${btoa(bin)}`;
  } catch {
    return null;
  }
}

async function tradeCard(t) {
  try {
    const bitmaps = await (t.bitmaps || (t.bitmaps = assetBitmaps([...t.give.ids, ...t.get.ids])));
    const dark = ((await chrome.storage.local.get('routilityOsTheme')).routilityOsTheme || 'dark') !== 'light';
    const ink = dark ? (a) => `rgba(255, 255, 255, ${a})` : (a) => `rgba(18, 18, 21, ${a})`;
    const W = 728;
    const H = 364;
    const c = new OffscreenCanvas(W, H);
    const g = c.getContext('2d');
    const font = (w, s) => `${w} ${s}px "Segoe UI Variable Display", "Segoe UI", system-ui, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    const column = (side, cx, label) => {
      g.fillStyle = ink(0.6);
      g.font = font(600, 19);
      g.letterSpacing = '2px';
      g.fillText(label, cx, 46);
      g.letterSpacing = '0px';
      const size = 100;
      const gap = 12;
      const shown = side.ids.length > 3 ? 2 : Math.min(3, side.ids.length);
      const tiles = shown + (side.ids.length > 3 ? 1 : 0);
      const width = tiles * size + (tiles - 1) * gap;
      let x = cx - width / 2;
      const y = 68;
      for (let i = 0; i < tiles; i++) {
        g.fillStyle = ink(dark ? 0.07 : 0.06);
        roundRect(g, x, y, size, size, 18);
        g.fill();
        if (i < shown) {
          const bmp = bitmaps.get(side.ids[i]);
          if (bmp) g.drawImage(bmp, x + 8, y + 8, size - 16, size - 16);
        } else {
          g.fillStyle = ink(0.8);
          g.font = font(700, 30);
          g.fillText(`+${side.ids.length - shown}`, x + size / 2, y + size / 2 + 11);
        }
        x += size + gap;
      }
      if (!tiles) {
        g.fillStyle = ink(dark ? 0.07 : 0.06);
        roundRect(g, cx - size / 2, y, size, size, 18);
        g.fill();
      }
      g.fillStyle = ink(dark ? 1 : 0.92);
      g.font = font(700, 36);
      g.fillText(side.ids.length ? sideTotal(side, t.useUsd) : '-', cx, 222);
      if (side.robux) {
        g.fillStyle = ink(0.6);
        g.font = font(600, 20);
        g.fillText(`+ R$ ${side.robux.toLocaleString('en-US')}`, cx, 252);
      }
    };
    column(t.give, W * 0.25, lt('YOU GIVE'));
    column(t.get, W * 0.75, lt('YOU GET'));
    const mx = W / 2;
    const my = 118;
    g.fillStyle = ink(0.08);
    g.beginPath();
    g.arc(mx, my, 24, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = ink(0.75);
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(mx - 10, my - 5); g.lineTo(mx + 10, my - 5); g.moveTo(mx + 5, my - 10); g.lineTo(mx + 10, my - 5); g.lineTo(mx + 5, my);
    g.moveTo(mx + 10, my + 6); g.lineTo(mx - 10, my + 6); g.moveTo(mx - 5, my + 1); g.lineTo(mx - 10, my + 6); g.lineTo(mx - 5, my + 11);
    g.stroke();
    const a = t.useUsd ? t.give.usd : t.give.rap;
    const b = t.useUsd ? t.get.usd : t.get.rap;
    const tone = b > a
      ? ['rgba(0, 176, 111, 0.18)', dark ? '#3ddc97' : '#007a4d']
      : b < a ? ['rgba(229, 72, 77, 0.18)', dark ? '#ff7b80' : '#c4282e'] : [ink(0.08), ink(0.8)];
    const text = diffLine(t);
    g.font = font(700, 24);
    const tw = g.measureText(text).width;
    const pw = tw + 48;
    g.fillStyle = tone[0];
    roundRect(g, mx - pw / 2, 290, pw, 48, 24);
    g.fill();
    g.fillStyle = tone[1];
    g.fillText(text, mx, 322);
    const blob = await c.convertToBlob({ type: 'image/png' });
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return `data:image/png;base64,${btoa(bin)}`;
  } catch {
    return null;
  }
}

const TRADE_TEXT = {
  inbound: [() => lt('Trade Received'), (n) => lt('From {name}', { name: n })],
  outbound: [() => lt('Trade Sent'), (n) => lt('To {name}', { name: n })],
  completed: [() => lt('Trade Completed'), (n) => lt('With {name}', { name: n })],
  inactive: [() => lt('Trade Declined'), (n) => lt('{name} declined your trade', { name: n })],
};

const SELF_DECLINED = 'routilitySelfDeclined';

function markSelfDeclined(id) {
  if (!id) return Promise.resolve();
  return serial('selfDeclined', async () => {
    const all = (await chrome.storage.local.get(SELF_DECLINED))[SELF_DECLINED] || {};
    const cutoff = Date.now() - 7 * 864e5;
    all[String(id)] = Date.now();
    const kept = Object.entries(all).filter(([, at]) => at > cutoff).sort((a, b) => b[1] - a[1]).slice(0, 1000);
    await chrome.storage.local.set({ [SELF_DECLINED]: Object.fromEntries(kept) });
  }).catch(() => {});
}

chrome.webRequest.onBeforeRequest.addListener((d) => {
  if (d.method !== 'POST') return;
  const m = d.url.match(/^https:\/\/trades\.roblox\.com\/v\d+\/trades\/(\d+)\/decline/i);
  if (m) markSelfDeclined(m[1]);
}, { urls: ['https://trades.roblox.com/*/decline*'] });

async function checkTrades(s, seen, me) {
  const stamps = seen._at && typeof seen._at === 'object' ? seen._at : (seen._at = {});
  const want = TRADE_KINDS.filter(([kind, key]) => s[key] || (kind === 'outbound' && s.notifyDeclined));
  const lists = await Promise.all(want.map(([kind]) => authJson(`https://trades.roblox.com/v1/trades/${kind}?limit=${kind === 'outbound' && s.notifyDeclined ? 25 : 10}&sortOrder=Desc`)));
  for (const [at, [kind, key]] of want.entries()) {
    const r = lists[at];
    if (r.status === 401) return;
    if (!r.data || !Array.isArray(r.data.data)) continue;
    const list = r.data.data;
    const ids = list.map(t => String(t.id));
    const slot = `${me}:${kind}`;
    const prev = seen[slot];
    const stale = !stamps[slot] || Date.now() - stamps[slot] > 30 * 60 * 1000;
    seen[slot] = [...new Set([...ids, ...(prev || [])])].slice(0, kind === 'outbound' ? 300 : 60);
    stamps[slot] = Date.now();
    if (!prev || stale || !s[key]) continue;
    const sent = kind === 'inactive' ? new Set(seen[`${me}:outbound`] || []) : null;
    const self = kind === 'inactive' ? (await chrome.storage.local.get(SELF_DECLINED))[SELF_DECLINED] || {} : null;
    const fresh = list.filter(t => !prev.includes(String(t.id)) && (kind !== 'inactive' || (t.status === 'Declined' && sent.has(String(t.id)) && !self[String(t.id)]))).slice(0, 3);
    if (fresh.length) await chrome.storage.local.set({ [NOTIFY_SEEN]: seen });
    const hookKind = kind === 'inactive' ? 'declined' : kind;
    const desk = !!deskOf(s)[key];
    const hook = hookFor(s, hookKind);
    for (const t of fresh) {
      const user = t.user || {};
      const name = user.displayName && user.displayName !== user.name ? `${user.displayName} (@${user.name})` : (user.name || lt('someone'));
      const [sides, icon, face] = await Promise.all([tradeSides(t.id, user.id), desk ? thumbData('user', user.id) : null, hook ? thumbUrl('user', user.id) : '']);
      const [title, line] = TRADE_TEXT[kind];
      const card = sides && desk ? await tradeCard(sides) : null;
      const body = sides ? `${line(name)}\n${itemsLine(sides)}` : line(name);
      if (desk) {
        await showNotification(`trade:${kind}:${t.id}`, title(), body, icon, 'https://www.roblox.com/trades', null, {
          imageUrl: card,
          buttons: [{ title: lt('View Trades'), url: 'https://www.roblox.com/trades' }, { title: lt('View Profile'), url: `https://www.roblox.com/users/${user.id}/profile` }],
        });
      }
      if (hook) {
        const pic = sides ? await hookCard(sides) : null;
        await sendHook(hook, hookKind, tradeEmbed(hookKind, user, sides, face, pic), pic);
      }
    }
  }
}

let recentList = null;
let recentAsk = null;

function recentUpdates() {
  if (recentList && Date.now() - recentList.at < 60000) return Promise.resolve(recentList.items);
  if (recentAsk) return recentAsk;
  recentAsk = fetch(`${API_BASE}/items/recently-updated?limit=120`, { credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(8000) })
    .then(r => (r.ok ? r.json() : null))
    .then(d => {
      if (!d || !Array.isArray(d.items)) return null;
      const items = d.items
        .filter(x => x && /^\d+$/.test(String(x.id)) && ['asset', 'bundle'].includes(x.kind) && ['went_limited', 'back_on_sale', 'on_sale'].includes(x.reason) && Number(x.at) > 0)
        .map(x => ({ id: String(x.id), kind: x.kind, reason: x.reason, at: Number(x.at) }))
        .sort((a, b) => b.at - a.at);
      recentList = { at: Date.now(), items };
      return items;
    })
    .catch(() => null)
    .finally(() => { recentAsk = null; });
  return recentAsk;
}

const LIVE_URL = 'wss://routility.io/api/public/limiteds/live';
const LIMITED_STATE = 'routilityLimitedState';
let live = null;
let livePing = null;
let liveRetry = null;
let liveBackoff = 1000;

function eventTime(ev) {
  const n = Number(ev.at);
  return Number.isFinite(n) && n > 0 ? n : Date.parse(ev.at || ev.createdAt) || Date.now();
}

function limitedWanted(s, ev) {
  if (ev.isRoblox) return s.notifyLimiteds;
  if (!s.notifyUgc) return false;
  return (Number(ev.price) || 0) > 0 && (Number(ev.totalQuantity) || 0) > 5;
}

function handleLimitedEvents(events, s) {
  if (!events.length) return Promise.resolve();
  return serial('limited', () => handleLimitedNow(events, s));
}

async function handleLimitedNow(events, s) {
  const st = (await chrome.storage.local.get(LIMITED_STATE))[LIMITED_STATE] || { last: 0, seen: [] };
  const seen = new Set(st.seen);
  let last = st.last || 0;
  const fresh = [];
  for (const ev of events.slice().sort((a, b) => eventTime(a) - eventTime(b))) {
    const key = `${ev.type}:${ev.id}`;
    last = Math.max(last, eventTime(ev));
    if (seen.has(key)) continue;
    seen.add(key);
    if (limitedWanted(s, ev)) fresh.push(ev);
  }
  const desk = deskOf(s);
  await chrome.storage.local.set({ [LIMITED_STATE]: { last, seen: [...seen].slice(-400) } });
  for (const ev of fresh.slice(-4)) {
    const resale = ev.type === 'became_limited' || ev.priceKind === 'resale_only' || ev.price == null;
    const price = resale ? 0 : Number(ev.price) || 0;
    const free = !resale && Number(ev.price) === 0 && ev.priceKind === 'sale';
    const qty = Number(ev.totalQuantity) || 0;
    const parts = [price ? `R$ ${price.toLocaleString('en-US')}` : free ? lt('Free') : '', qty ? ltn(qty, '{n} copy', '{n} copies', { n: qty.toLocaleString('en-US') }) : '', ev.creatorName && !ev.isRoblox ? lt('by {creator}', { creator: ev.creatorName }) : ''].filter(Boolean);
    const title = ev.type === 'became_limited' ? lt('Now Limited') : ev.isRoblox ? lt('New Limited') : lt('New UGC Limited');
    if (limitedWanted(desk, ev)) {
      const icon = await thumbData('asset', ev.id);
      await showNotification(`limited:${ev.type}:${ev.id}`, title, [ev.name || lt('Unnamed item'), parts.join(', ')].filter(Boolean).join('\n'), icon, `https://www.roblox.com/catalog/${ev.id}`, null, {
        buttons: [{ title: lt('View Item'), url: `https://www.roblox.com/catalog/${ev.id}` }],
      });
    }
    const hookKind = ev.isRoblox ? 'limiteds' : 'ugc';
    const hook = s.hook && limitedWanted({ notifyLimiteds: !!s.hook.on.limiteds, notifyUgc: !!s.hook.on.ugc }, ev) ? s.hook : null;
    if (hook) {
      const [pic, rap] = await Promise.all([thumbUrl('asset', ev.id), ev.type === 'became_limited' ? resaleRap(ev.id) : 0]);
      await sendHook(hook, hookKind, limitedEmbed(ev, hookKind, pic, rap, await picColor(pic)));
    }
  }
}

async function catchUpLimiteds(s) {
  const st = (await chrome.storage.local.get(LIMITED_STATE))[LIMITED_STATE];
  if (!st || !st.last) {
    await chrome.storage.local.set({ [LIMITED_STATE]: { last: Date.now(), seen: [] } });
    return;
  }
  const since = Math.max(st.last - 1000, Date.now() - 6 * 3600 * 1000);
  const data = await getJson(`${API_BASE}/limiteds/events?since=${since}&limit=50`);
  if (data && Array.isArray(data.events)) await handleLimitedEvents(data.events, s);
}

function closeLive() {
  clearInterval(livePing);
  clearTimeout(liveRetry);
  livePing = null;
  liveRetry = null;
  if (live) {
    live.onclose = null;
    try { live.close(); } catch {}
  }
  live = null;
}

function retryLive() {
  clearTimeout(liveRetry);
  liveRetry = setTimeout(() => ensureLive(), liveBackoff);
  liveBackoff = Math.min(60000, liveBackoff * 2);
}

function ensureLive() {
  return serial('live', ensureLiveNow);
}

async function ensureLiveNow() {
  const s = await notifySettings();
  if (!s.notifyLimiteds && !s.notifyUgc) {
    closeLive();
    return;
  }
  if (live && (live.readyState === WebSocket.CONNECTING || live.readyState === WebSocket.OPEN)) return;
  let ws;
  try {
    ws = new WebSocket(LIVE_URL);
  } catch {
    retryLive();
    return;
  }
  live = ws;
  ws.onopen = () => {
    liveBackoff = 1000;
    clearInterval(livePing);
    livePing = setInterval(() => { try { ws.send('ping'); } catch {} }, 20000);
    track(notifySettings().then(catchUpLimiteds));
  };
  ws.onmessage = (e) => {
    const text = String(e.data || '');
    if (text === 'pong') return;
    let ev;
    try { ev = JSON.parse(text); } catch { return; }
    if (!ev || ev.type === 'pong' || !ev.id) return;
    track(notifySettings().then(s2 => handleLimitedEvents([ev], s2)));
  };
  ws.onclose = () => {
    clearInterval(livePing);
    livePing = null;
    if (live === ws) live = null;
    retryLive();
  };
  ws.onerror = () => {};
}

async function checkPriceAlerts(s) {
  const all = (await chrome.storage.local.get(ALERTS_KEY))[ALERTS_KEY] || {};
  const keys = Object.keys(all);
  if (!keys.length) return;
  const from = keys.length > 25 ? (Number((await chrome.storage.local.get('routilityAlertCursor')).routilityAlertCursor) || 0) % keys.length : 0;
  const ids = keys.length > 25 ? keys.slice(from).concat(keys.slice(0, from)).slice(0, 25) : keys;
  if (keys.length > 25) await chrome.storage.local.set({ routilityAlertCursor: (from + 25) % keys.length });
  let changed = false;
  const tops = new Map();
  let next = 0;
  const worker = async () => {
    while (next < ids.length) {
      const id = ids[next++];
      const a = all[id];
      if (!a.cid) {
        const d = await authJson(`https://economy.roblox.com/v2/assets/${id}/details`);
        if (!d.data || !d.data.CollectibleItemId) continue;
        a.cid = d.data.CollectibleItemId;
        changed = true;
      }
      const r = await authJson(`https://apis.roblox.com/marketplace-sales/v1/item/${a.cid}/resellers?limit=1`);
      tops.set(id, r.data && Array.isArray(r.data.data) ? r.data.data[0] : null);
    }
  };
  await Promise.all(Array.from({ length: 3 }, worker));
  for (const id of ids) {
    const a = all[id];
    const top = tops.get(id);
    if (!top || !(top.price > 0)) continue;
    if (top.price > a.target) {
      if (a.lastListing) {
        a.lastListing = '';
        changed = true;
      }
      continue;
    }
    const listing = String(top.collectibleProductId || top.collectibleItemInstanceId || top.price);
    if (a.lastListing === listing) continue;
    a.lastListing = listing;
    changed = true;
    const saved = (await chrome.storage.local.get(ALERTS_KEY))[ALERTS_KEY] || {};
    if (saved[id]) await chrome.storage.local.set({ [ALERTS_KEY]: { ...saved, [id]: { ...saved[id], cid: a.cid, lastListing: listing } } });
    const seller = top.seller && top.seller.name ? `, ${lt('by {creator}', { creator: top.seller.name })}` : '';
    const serial = top.serialNumber ? `, #${Number(top.serialNumber).toLocaleString('en-US')}` : '';
    const priceLine = `${lt('R$ {price} (your alert: R$ {target})', { price: Number(top.price).toLocaleString('en-US'), target: Number(a.target).toLocaleString('en-US') })}${serial}${seller}`;
    if (deskOf(s).priceAlerts) {
      const icon = await thumbData('asset', id);
      await showNotification(`alert:${id}:${listing}`, lt('Price Alert'), `${a.name}\n${priceLine}`, icon, `https://www.roblox.com/catalog/${id}#resellers`, null, {
        buttons: [{ title: lt('View Resellers'), url: `https://www.roblox.com/catalog/${id}#resellers` }],
      });
    }
    const hook = hookFor(s, 'alerts');
    if (hook) {
      const pic = await thumbUrl('asset', id);
      await sendHook(hook, 'alerts', alertEmbed(id, a.name, top, a.target, pic, await picColor(pic)));
    }
  }
  if (changed) {
    const latest = (await chrome.storage.local.get(ALERTS_KEY))[ALERTS_KEY] || {};
    for (const id of ids) if (latest[id] && all[id]) latest[id] = { ...latest[id], cid: all[id].cid, lastListing: all[id].lastListing };
    await chrome.storage.local.set({ [ALERTS_KEY]: latest });
  }
}

function runNotifyCheck() {
  if (notifyRunning) return notifyRunning;
  notifyRunning = (async () => {
    const s = await notifySettings();
    if (!Object.values(s).some(Boolean)) return;
    const seen = (await chrome.storage.local.get(NOTIFY_SEEN))[NOTIFY_SEEN] || {};
    const me = await signedInUser(true);
    try {
      if (me && (s.notifyInbound || s.notifyOutbound || s.notifyCompleted || s.notifyDeclined)) await checkTrades(s, seen, me);
    } finally {
      await chrome.storage.local.set({ [NOTIFY_SEEN]: seen });
    }
    if (s.notifyLimiteds || s.notifyUgc) {
      if (!live || live.readyState !== WebSocket.OPEN) await catchUpLimiteds(s);
      ensureLive();
    }
    if (s.priceAlerts) await checkPriceAlerts(s);
  })().catch(() => {}).finally(() => { notifyRunning = null; });
  return notifyRunning;
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === NOTIFY_ALARM) runNotifyCheck();
  if (alarm.name === PLAY_ALARM) playtimeTick();
  if (alarm.name === ROT_ALARM) rotatorTick();
  if (alarm.name === BADGE_ALARM) badgeAutoTick();
  if (alarm.name === MASS_ALARM) massCancelTick();
  if (alarm.name === WAR_ALARM) warTick();
  if (updateReady) Promise.allSettled([notifyRunning, playRunning, rotRunning, badgeRunning, massRunning, warRunning]).then(applyUpdate);
});

let updateReady = false;

function jobsRunning() {
  return openJobs > 0 || !!(notifyRunning || playRunning || playSyncing || rotRunning || badgeRunning || massRunning || warRunning || itemsInFlight || datacentersLoading || fiatFetching || notesTimer || friendLogTimer);
}

async function applyUpdate() {
  if (!updateReady || jobsRunning()) return;
  const [tabs, shown] = await Promise.all([
    chrome.tabs.query({}).catch(() => null),
    new Promise(r => chrome.notifications.getAll(r)).catch(() => null),
  ]);
  if (!tabs || !shown || Object.keys(shown).length || jobsRunning()) return;
  if (tabs.some(t => [t.url, t.pendingUrl].some(u => /^https:\/\/([a-z0-9-]+\.)*roblox\.com\//i.test(u || '')))) return;
  chrome.runtime.reload();
}

if (!FIREFOX) chrome.runtime.onUpdateAvailable.addListener(() => {
  updateReady = true;
  applyUpdate();
});

const MASS_ALARM = 'routility-mass-cancel';
const MASS_RUNS = 'routilityMassRuns';
let massRunning = null;

async function syncMassAlarm() {
  const all = (await chrome.storage.local.get(MASS_RUNS))[MASS_RUNS] || {};
  const on = Object.values(all).some(r => r && [1, 2, 3].includes(r.cancel) && Array.isArray(r.runs) && r.runs.some(x => x && Array.isArray(x.ids) && x.ids.length));
  const existing = await chrome.alarms.get(MASS_ALARM);
  if (on && !existing) await chrome.alarms.create(MASS_ALARM, { delayInMinutes: 1, periodInMinutes: 30 });
  if (!on && existing) await chrome.alarms.clear(MASS_ALARM);
}

async function massDecline(id, token) {
  await markSelfDeclined(id);
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(`https://trades.roblox.com/v1/trades/${id}/decline`, { method: 'POST', credentials: 'include', headers: token.value ? { 'x-csrf-token': token.value } : {} });
      if (r.status === 403 && r.headers.get('x-csrf-token')) { token.value = r.headers.get('x-csrf-token'); continue; }
      if (r.status === 429) return false;
      return r.ok;
    } catch {
      return false;
    }
  }
  return false;
}

function massCancelTick() {
  if (massRunning) return massRunning;
  massRunning = (async () => {
    const me = await signedInUser(true);
    if (!me) return;
    const all = (await chrome.storage.local.get(MASS_RUNS))[MASS_RUNS] || {};
    const rec = all[me];
    if (!rec || ![1, 2, 3].includes(rec.cancel) || !Array.isArray(rec.runs)) return;
    const cutoff = Date.now() - rec.cancel * 864e5;
    const due = new Set();
    for (const run of rec.runs) if (run && run.at <= cutoff && Array.isArray(run.ids)) for (const id of run.ids) due.add(String(id));
    if (!due.size) return;
    const open = [];
    let cursor = '';
    for (let p = 0; p < 15; p++) {
      const r = await authJson(`https://trades.roblox.com/v1/trades/outbound?sortOrder=Desc&limit=100${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`);
      if (!r.data || !Array.isArray(r.data.data)) return;
      for (const t of r.data.data) if (due.has(String(t.id))) open.push(String(t.id));
      cursor = r.data.nextPageCursor || '';
      if (!cursor) break;
    }
    const token = { value: '' };
    for (const id of open.slice(0, 100)) {
      await massDecline(id, token);
      await new Promise(res => setTimeout(res, 800));
    }
  })().catch(() => {}).finally(() => { massRunning = null; });
  return massRunning;
}

const WAR_ALARM = 'routility-price-war';
const WAR_KEY = 'routilityPriceWar';
let warRunning = null;

async function syncWarAlarm() {
  const st = await chrome.storage.local.get(['routilitySettings', WAR_KEY]);
  const allowed = (st.routilitySettings || {}).priceWar !== false;
  const on = allowed && Object.values(st[WAR_KEY] || {}).some(w => w && w.mode && w.mode !== 'off');
  const existing = await chrome.alarms.get(WAR_ALARM);
  if (on && !existing) await chrome.alarms.create(WAR_ALARM, { delayInMinutes: 5, periodInMinutes: 5 });
  if (!on && existing) await chrome.alarms.clear(WAR_ALARM);
}

async function warPatch(url, body, token) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { method: 'PATCH', credentials: 'include', headers: Object.assign({ 'content-type': 'application/json' }, token.value ? { 'x-csrf-token': token.value } : {}), body: JSON.stringify(body) });
      if (r.headers.get('rblx-challenge-id')) return 'verify';
      if (r.status === 403 && r.headers.get('x-csrf-token') && r.headers.get('x-csrf-token') !== token.value) {
        token.value = r.headers.get('x-csrf-token');
        continue;
      }
      return r.ok ? 'ok' : 'failed';
    } catch {
      return 'failed';
    }
  }
  return 'failed';
}

function warTick() {
  if (warRunning) return warRunning;
  warRunning = (async () => {
    const st = await chrome.storage.local.get(['routilitySettings', WAR_KEY]);
    if ((st.routilitySettings || {}).priceWar === false) return;
    const all = st[WAR_KEY] || {};
    const me = await signedInUser(true);
    if (!me) return;
    const ids = Object.keys(all).filter(id => all[id] && all[id].mode !== 'off' && String(all[id].seller) === me && all[id].cid);
    if (!ids.length) return;
    const byItem = new Map();
    for (const id of ids) {
      const cid = all[id].cid;
      if (!byItem.has(cid)) byItem.set(cid, []);
      byItem.get(cid).push(id);
    }
    const result = new Map();
    const token = { value: '' };
    let paused = 0;
    for (const [cid, list] of byItem) {
      const base = `https://apis.roblox.com/marketplace-sales/v1/item/${cid}`;
      const mine = await authJson(`${base}/resellable-instances?ownerType=User&ownerId=${me}&limit=500`);
      if (!mine.data) continue;
      const [sellers, params] = await Promise.all([authJson(`${base}/resellers?limit=30`), authJson(`${base}/get-resale-parameters`)]);
      if (!sellers.data || params.status === 429) continue;
      const floorMin = Number(params.data && params.data.priceFloor) || 0;
      const others = (sellers.data.data || []).filter(x => String(x.seller && x.seller.sellerId) !== me).map(x => Number(x.price)).filter(n => n > 0).sort((a, b) => a - b);
      const cheapest = others[0] || 0;
      for (const id of list) {
        const w = all[id];
        const inst = (mine.data.itemInstances || []).find(x => x.collectibleInstanceId === id);
        if (!inst || inst.saleState !== 'OnSale') {
          result.set(id, null);
          continue;
        }
        const now = Number(inst.price) || 0;
        const at = Date.now();
        if (!cheapest) {
          result.set(id, { last: { kind: 'alone', at, price: now } });
          continue;
        }
        const want = w.mode === 'match' ? cheapest : cheapest - Math.max(1, Number(w.by) || 1);
        const target = Math.max(want, Number(w.floor) || 0, floorMin, 1);
        if (target >= now) {
          result.set(id, { last: { kind: want < now ? 'floor' : 'cheapest', at, price: now, next: cheapest } });
          continue;
        }
        const res = await warPatch(`${base}/instance/${id}/resale`, { price: target, isOnSale: true, sellerId: Number(me), sellerType: 'User', collectibleProductId: inst.collectibleProductId }, token);
        if (res === 'verify') {
          paused++;
          result.set(id, { mode: 'off', last: { kind: 'verify', at } });
        } else if (res === 'ok') {
          result.set(id, { last: { kind: 'lowered', at, from: now, price: target, next: cheapest } });
        } else {
          result.set(id, { last: { kind: 'failed', at } });
        }
        await new Promise(r => setTimeout(r, 600));
      }
    }
    if (!result.size) return;
    const fresh = (await chrome.storage.local.get(WAR_KEY))[WAR_KEY] || {};
    for (const [id, change] of result) {
      if (!fresh[id] || fresh[id].at !== all[id].at) continue;
      if (change === null) delete fresh[id];
      else Object.assign(fresh[id], change);
    }
    await chrome.storage.local.set({ [WAR_KEY]: fresh });
    if (paused) {
      const hit = all[[...result.keys()].find(id => result.get(id) && result.get(id).mode === 'off')] || {};
      await showNotification(`war:${Date.now()}`, lt('Price War paused'), `${hit.name || ''}\n${lt('Roblox asked you to verify before changing the price. Change it once yourself, then turn Price War back on.')}`.trim(), chrome.runtime.getURL('assets/icons/icon128.png'), hit.itemId ? `https://www.roblox.com/catalog/${hit.itemId}` : 'https://www.roblox.com/home', null).catch(() => {});
    }
  })().catch(() => {}).finally(() => { warRunning = null; });
  return warRunning;
}

const BADGE_ALARM = 'routility-badge-auto';
const BADGE_KEY = 'routilityBadgeAuto';
const BADGE_GRACE = 60000;
let badgeRunning = null;

async function syncBadgeAuto() {
  const st = await chrome.storage.local.get(['routilitySettings', BADGE_KEY]);
  const on = (st.routilitySettings || {}).badgeAutoDelete === true;
  const rec = st[BADGE_KEY] || {};
  if (on && !rec.since) await chrome.storage.local.set({ [BADGE_KEY]: { ...rec, since: Date.now() } });
  if (!on && rec.since) await chrome.storage.local.set({ [BADGE_KEY]: { ...rec, since: 0 } });
  const existing = await chrome.alarms.get(BADGE_ALARM);
  if (on && !existing) await chrome.alarms.create(BADGE_ALARM, { delayInMinutes: 1, periodInMinutes: 5 });
  if (!on && existing) await chrome.alarms.clear(BADGE_ALARM);
}

async function deleteNewBadgesInTab(tabId, since) {
  const [r] = await chrome.scripting.executeScript({
    target: { tabId },
    func: async (after) => {
      const me = document.querySelector('meta[name="user-data"]')?.getAttribute('data-userid');
      if (!me) return { ok: false, removed: [] };
      const get = async (url) => {
        const res = await fetch(url, { credentials: 'include', cache: 'no-store' });
        return res.ok ? res.json() : null;
      };
      let token = '';
      const drop = async (id) => {
        for (let i = 0; i < 4; i++) {
          const res = await fetch(`https://badges.roblox.com/v1/user/badges/${id}`, { method: 'DELETE', credentials: 'include', headers: token ? { 'x-csrf-token': token } : {} });
          if (res.status === 403 && res.headers.get('x-csrf-token')) {
            token = res.headers.get('x-csrf-token');
            continue;
          }
          if (res.status === 429) {
            await new Promise(r => setTimeout(r, 3000 * (i + 1)));
            continue;
          }
          return res.ok;
        }
        return false;
      };
      try {
        const fresh = [];
        let cursor = '';
        for (let page = 0; page < 4; page++) {
          const d = await get(`https://badges.roblox.com/v1/users/${me}/badges?limit=${page ? 100 : 25}&sortOrder=Desc${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`);
          if (!d || !Array.isArray(d.data) || !d.data.length) break;
          const dates = await get(`https://badges.roblox.com/v1/users/${me}/badges/awarded-dates?badgeIds=${d.data.map(b => b.id).join(',')}`);
          if (!dates || !Array.isArray(dates.data)) return { ok: false, removed: [] };
          const at = new Map(dates.data.map(x => [x.badgeId, Date.parse(x.awardedDate)]));
          let older = false;
          for (const b of d.data) {
            const t = at.get(b.id);
            if (t > after) fresh.push({ id: b.id, name: b.displayName || b.name || '' });
            else if (Number.isFinite(t)) older = true;
          }
          if (older || !d.nextPageCursor) break;
          cursor = d.nextPageCursor;
        }
        const removed = [];
        for (const b of fresh) {
          if (await drop(b.id)) removed.push(b);
          await new Promise(r => setTimeout(r, 350));
        }
        return { ok: true, removed };
      } catch {
        return { ok: false, removed: [] };
      }
    },
    args: [since],
  });
  return (r && r.result) || { ok: false, removed: [] };
}

function badgeAutoTick() {
  if (badgeRunning) return badgeRunning;
  badgeRunning = (async () => {
    const st = await chrome.storage.local.get(['routilitySettings', BADGE_KEY]);
    const rec = st[BADGE_KEY] || {};
    if ((st.routilitySettings || {}).badgeAutoDelete !== true || !rec.since) return syncBadgeAuto();
    const tabs = await chrome.tabs.query({ url: 'https://www.roblox.com/*', discarded: false }).catch(() => []);
    tabs.sort((x, y) => (y.active ? 1 : 0) - (x.active ? 1 : 0) || (y.lastAccessed || 0) - (x.lastAccessed || 0));
    for (const tab of tabs.slice(0, 2)) {
      let res;
      try {
        res = await deleteNewBadgesInTab(tab.id, rec.since + BADGE_GRACE);
      } catch {
        continue;
      }
      if (!res.ok) continue;
      if (res.removed.length) {
        const now = Date.now();
        const cur = (await chrome.storage.local.get(BADGE_KEY))[BADGE_KEY] || {};
        const log = [...res.removed.map(b => ({ id: String(b.id), name: b.name, at: now })), ...(cur.log || [])].slice(0, 50);
        await chrome.storage.local.set({ [BADGE_KEY]: { ...cur, log, count: (Number(cur.count) || 0) + res.removed.length } });
      }
      return;
    }
  })().catch(() => {}).finally(() => { badgeRunning = null; });
  return badgeRunning;
}

const ROT_ALARM = 'routility-rotator';
const ROT_KEY = 'routilityRotator';
const rotEvery = (v) => {
  const sec = String(v).match(/^(\d+)s$/);
  if (sec) {
    const s = Number(sec[1]);
    if (s < 30 || s > 604800) return null;
    return s % 60 === 0 ? String(s / 60) : s + 's';
  }
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 10080 ? String(n) : null;
};
const rotMinutes = (every) => {
  const sec = String(every).match(/^(\d+)s$/);
  return sec ? Number(sec[1]) / 60 : Number(every);
};
const ROT_WAIT = 12000;
let rotRunning = null;

async function rotatorSoon(every) {
  const mins = rotMinutes(every);
  await chrome.alarms.create(ROT_ALARM, { delayInMinutes: Math.min(1, mins), periodInMinutes: mins });
}

async function rotatorConfig() {
  const st = await chrome.storage.local.get([ROT_KEY, 'routilitySettings']);
  const s = st.routilitySettings || {};
  const r = st[ROT_KEY] || {};
  return { enabled: s.outfitRotator !== false, on: !!r.on, ids: Array.isArray(r.ids) ? r.ids.map(String) : [], every: rotEvery(r.every) || '15', order: r.order === 'shuffle' ? 'shuffle' : 'order', index: Number(r.index) || 0, lastId: r.lastId || null, lastName: r.lastName || '', last: Number(r.last) || 0, error: r.error || null, raw: r };
}

async function syncRotatorAlarm(reset) {
  const c = await rotatorConfig();
  const existing = await chrome.alarms.get(ROT_ALARM);
  if (!c.enabled || !c.on || c.ids.length < 2) {
    if (existing) await chrome.alarms.clear(ROT_ALARM);
    return;
  }
  const mins = rotMinutes(c.every);
  if (reset || !existing || Math.abs(existing.periodInMinutes - mins) > 1e-9) await chrome.alarms.create(ROT_ALARM, { delayInMinutes: mins, periodInMinutes: mins });
}

async function rotatorState() {
  const c = await rotatorConfig();
  const alarm = await chrome.alarms.get(ROT_ALARM);
  return { on: c.on, ids: c.ids, every: c.every, order: c.order, next: alarm ? alarm.scheduledTime : null, last: c.last, lastName: c.lastName, error: c.error };
}

async function rotatorSave(msg) {
  const before = await rotatorConfig();
  const ids = Array.isArray(msg.ids) ? [...new Set(msg.ids.map(String).filter(x => /^\d+$/.test(x)))].slice(0, 200) : before.ids;
  const every = rotEvery(msg.every) || before.every;
  const next = { ...before.raw, on: !!msg.on, ids, every, order: msg.order === 'shuffle' ? 'shuffle' : 'order', error: null };
  if (!ids.includes(String(next.lastId))) next.index = 0;
  await chrome.storage.local.set({ [ROT_KEY]: next });
  await syncRotatorAlarm(every !== before.every || next.on !== before.on);
  return rotatorState();
}

async function wearOutfitInTab(tabId, outfitId) {
  const until = Date.now() + ROT_WAIT;
  const job = chrome.scripting.executeScript({
    target: { tabId },
    func: async (id, until) => {
      let token = '';
      const post = async (path, body) => {
        for (let i = 0; i < 3; i++) {
          if (Date.now() > until) return false;
          const res = await fetch('https://avatar.roblox.com/' + path, { method: 'POST', credentials: 'include', headers: Object.assign({ 'content-type': 'application/json' }, token ? { 'x-csrf-token': token } : {}), body: JSON.stringify(body) });
          if (res.status === 403 && res.headers.get('x-csrf-token')) {
            token = res.headers.get('x-csrf-token');
            continue;
          }
          return res.ok;
        }
        return false;
      };
      if (Date.now() > until) return { status: 'fail' };
      try {
        const d = await fetch(`https://avatar.roblox.com/v4/outfits/${id}/details`, { credentials: 'include', cache: 'no-store' });
        if (d.status === 400 || d.status === 404) return { status: 'gone' };
        if (!d.ok) return { status: 'fail' };
        const m = (await d.json()).outfitModel;
        if (!m || !Array.isArray(m.assets)) return { status: 'fail' };
        if (m.playerAvatarType && !await post('v1/avatar/set-player-avatar-type', { playerAvatarType: m.playerAvatarType })) return { status: 'fail' };
        if (m.scale && !await post('v1/avatar/set-scales', m.scale)) return { status: 'fail' };
        const c = m.bodyColors || {};
        const colors = {};
        for (const part of ['head', 'torso', 'rightArm', 'leftArm', 'rightLeg', 'leftLeg']) if (c[part + 'Color']) colors[part + 'Color3'] = c[part + 'Color'];
        if (Object.keys(colors).length && !await post('v2/avatar/set-body-colors', colors)) return { status: 'fail' };
        const assets = m.assets.map(a => (a.meta ? { id: a.id, meta: a.meta } : { id: a.id }));
        if (!await post('v2/avatar/set-wearing-assets', { assets })) return { status: 'fail' };
        return { status: 'ok', name: m.name || '' };
      } catch {
        return { status: 'fail' };
      }
    },
    args: [String(outfitId), until],
  });
  let timer = 0;
  const late = new Promise((resolve) => { timer = setTimeout(() => resolve(null), ROT_WAIT + 1000); });
  const r = await Promise.race([job, late]).finally(() => clearTimeout(timer));
  return (r && r[0] && r[0].result) || { status: 'fail' };
}

function rotatorTick() {
  if (rotRunning) return rotRunning;
  rotRunning = (async () => {
    const c = await rotatorConfig();
    if (!c.enabled || !c.on || c.ids.length < 2) return syncRotatorAlarm();
    const open = await chrome.tabs.query({ url: 'https://www.roblox.com/*', discarded: false }).catch(() => []);
    const editor = t => /^https:\/\/www\.roblox\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?my\/avatar/i.test(t.url || '');
    const tabs = open.filter(t => !t.frozen);
    if (!tabs.length || open.some(t => t.active && editor(t))) return rotatorSoon(c.every);
    tabs.sort((x, y) => (y.active ? 1 : 0) - (x.active ? 1 : 0) || (y.lastAccessed || 0) - (x.lastAccessed || 0));
    let index = c.index % c.ids.length;
    if (c.order === 'shuffle') {
      const pool = c.ids.map((_, i) => i).filter(i => c.ids[i] !== String(c.lastId));
      index = pool[Math.floor(Math.random() * pool.length)] ?? 0;
    } else if (c.lastId && c.ids[index] === String(c.lastId)) {
      index = (index + 1) % c.ids.length;
    }
    const id = c.ids[index];
    let result = { status: 'fail' };
    for (const tab of tabs.slice(0, 2)) {
      try {
        result = await wearOutfitInTab(tab.id, id);
      } catch {
        result = { status: 'fail' };
      }
      if (result.status !== 'fail') break;
    }
    const cur = await rotatorConfig();
    const raw = { ...cur.raw };
    if (result.status === 'gone') {
      raw.ids = cur.ids.filter(x => x !== id);
      raw.error = null;
    } else if (result.status === 'ok') {
      raw.index = (index + 1) % cur.ids.length;
      raw.lastId = id;
      raw.lastName = result.name;
      raw.last = Date.now();
      raw.error = null;
    } else {
      raw.error = Date.now();
    }
    await chrome.storage.local.set({ [ROT_KEY]: raw });
    if (result.status === 'gone') await syncRotatorAlarm();
  })().catch(() => {}).finally(() => { rotRunning = null; });
  return rotRunning;
}

const PLAY_ALARM = 'routility-playtime';
const PLAY_KEEP_DAYS = 400;
let playRunning = null;

function playDay(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

async function syncPlayAlarm() {
  const s = (await chrome.storage.local.get('routilitySettings')).routilitySettings || {};
  const on = s.playtime !== false || s.recentServers !== false;
  const existing = await chrome.alarms.get(PLAY_ALARM);
  if (on && !existing) chrome.alarms.create(PLAY_ALARM, { periodInMinutes: 1, delayInMinutes: 0.2 });
  if (!on && existing) chrome.alarms.clear(PLAY_ALARM);
}

const RECENT_KEY = (me) => 'routilityRecentServers:' + me;

const BLOCKS_KEY = (me) => 'routilityServerBlocks:' + me;
const BLOCK_KEEP = 2 * 86400000;

async function serverBlocks(me) {
  const v = (await chrome.storage.local.get(BLOCKS_KEY(me)))[BLOCKS_KEY(me)] || {};
  const now = Date.now();
  const live = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, x]) => x && now - x.at < BLOCK_KEEP));
  return { blocked: live(v.blocked), last: live(v.last) };
}

function editServerBlocks(me, edit) {
  return serial('serverBlocks', async () => {
    const v = await serverBlocks(me);
    edit(v);
    await chrome.storage.local.set({ [BLOCKS_KEY(me)]: v });
    return true;
  });
}

function addRecentServer(me, p, now) {
  editServerBlocks(me, (v) => { v.last[String(p.universeId)] = { id: String(p.gameId), at: now }; }).catch(() => {});
  return serial('recent', async () => {
    const key = RECENT_KEY(me);
    const all = (await chrome.storage.local.get(key))[key] || {};
    const u = String(p.universeId);
    const old = Array.isArray(all[u]) ? all[u] : [];
    const prev = old.find(x => x.id === p.gameId);
    const list = old.filter(x => x.id !== p.gameId);
    list.unshift({ id: String(p.gameId), place: String(p.placeId || p.rootPlaceId || ''), root: String(p.rootPlaceId || p.placeId || ''), first: prev ? prev.first : now, last: now });
    all[u] = list.slice(0, 8);
    const keep = Object.keys(all).sort((a, b) => ((all[b][0] && all[b][0].last) || 0) - ((all[a][0] && all[a][0].last) || 0)).slice(0, 80);
    await chrome.storage.local.set({ [key]: Object.fromEntries(keep.map(k => [k, all[k]])) });
  });
}

function addPlaytime(me, presence, now) {
  return serial('playtime', async () => {
    const key = 'routilityPlaytime:' + me;
    const data = (await chrome.storage.local.get(key))[key] || { days: {}, place: {}, last: 0 };
    if (now - (data.last || 0) < 45000) return data;
    const uni = String(presence.universeId);
    const day = playDay(now);
    data.days[day] = data.days[day] || {};
    data.days[day][uni] = (data.days[day][uni] || 0) + 1;
    if (presence.placeId || presence.rootPlaceId) data.place[uni] = Number(presence.rootPlaceId || presence.placeId);
    data.last = now;
    const cut = playDay(now - PLAY_KEEP_DAYS * 86400000);
    for (const d of Object.keys(data.days)) if (d < cut) delete data.days[d];
    await chrome.storage.local.set({ [key]: data });
    return data;
  });
}

async function presenceViaTab(userId) {
  const tabs = await chrome.tabs.query({ url: 'https://www.roblox.com/*', discarded: false }).catch(() => []);
  tabs.sort((x, y) => (y.active ? 1 : 0) - (x.active ? 1 : 0) || (y.lastAccessed || 0) - (x.lastAccessed || 0));
  for (const tab of tabs.slice(0, 3)) {
    try {
      const [r] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: async (id) => {
          try {
            const res = await fetch('https://presence.roblox.com/v1/presence/users', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userIds: [id] }) });
            return res.ok ? await res.json() : null;
          } catch {
            return null;
          }
        },
        args: [userId],
      });
      if (r && r.result) return r.result;
    } catch {}
  }
  return null;
}

function playtimeTick() {
  if (playRunning) return playRunning;
  playRunning = (async () => {
    const me = await signedInUser();
    if (!me) return;
    const d = await presenceViaTab(Number(me));
    const p = d && d.userPresences && d.userPresences[0];
    const playing = !!(p && p.userPresenceType === 2 && p.universeId);
    const s = (await chrome.storage.local.get('routilitySettings')).routilitySettings || {};
    if (playing && s.recentServers !== false && /^[0-9a-f-]{36}$/i.test(String(p.gameId || ''))) await addRecentServer(me, p, Date.now());
    if (s.playtime === false) return;
    if (playing) await addPlaytime(me, p, Date.now());
    playtimeSync('auto', playing).catch(() => {});
  })().catch(() => {}).finally(() => { playRunning = null; });
  return playRunning;
}

const PLAY_SYNC_KEY = 'routilityPlaytimeSync';
const PLAY_API = SITE_API + '/playtime';
const PLAY_PULL_EVERY = 6 * 3600 * 1000;
let playSyncing = null;

function mergePlayData(local, remote) {
  const base = local || { days: {}, place: {}, last: 0 };
  const days = { ...(base.days || {}) };
  for (const [d, games] of Object.entries((remote && remote.days) || {})) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !games || typeof games !== 'object') continue;
    const cur = { ...(days[d] || {}) };
    for (const [u, m] of Object.entries(games)) {
      const n = Number(m);
      if (/^\d+$/.test(u) && Number.isFinite(n) && n > 0) cur[u] = Math.max(cur[u] || 0, Math.min(1440, Math.round(n)));
    }
    days[d] = cur;
  }
  const place = { ...(base.place || {}) };
  for (const [u, id] of Object.entries((remote && remote.place) || {})) if (/^\d+$/.test(u) && Number(id) > 0 && !place[u]) place[u] = Number(id);
  return { ...base, days, place };
}

function playtimeSync(mode, playing) {
  if (playSyncing) return playSyncing;
  playSyncing = (async () => {
    const auth = await forumAuth();
    if (!auth) return { ok: false, reason: 'signedOut' };
    const me = await signedInUser();
    if (!me || String(me) !== String(auth.userId)) return { ok: false, reason: 'otherAccount' };
    const key = 'routilityPlaytime:' + me;
    const stored = (await chrome.storage.local.get(PLAY_SYNC_KEY))[PLAY_SYNC_KEY];
    let sync = stored && stored.userId === me ? stored : { userId: me };
    const now = Date.now();
    if (sync.wait && now < sync.wait) return { ok: false, reason: 'wait' };
    const saveSync = (patch) => {
      sync = { ...sync, ...patch };
      return chrome.storage.local.set({ [PLAY_SYNC_KEY]: sync });
    };
    const call = async (method, body) => {
      const res = await fetch(PLAY_API, { method, credentials: 'omit', cache: 'no-store', headers: Object.assign({ authorization: 'Bearer ' + auth.token }, body ? { 'content-type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
      if (res.status === 401) {
        await saveSync({ error: 'auth', errorAt: Date.now() });
        return null;
      }
      if (res.status === 429) {
        const ra = Number(res.headers.get('retry-after'));
        await saveSync({ wait: Date.now() + (Number.isFinite(ra) && ra > 0 ? ra * 1000 : 60000) });
        return null;
      }
      if (!res.ok) {
        await saveSync({ error: 'http', errorAt: Date.now() });
        return null;
      }
      return res.json();
    };
    const absorb = (remote) => serial('playtime', async () => {
      const cur = (await chrome.storage.local.get(key))[key];
      await chrome.storage.local.set({ [key]: mergePlayData(cur, remote) });
    });
    if (mode === 'full' || !sync.pulledAt || now - sync.pulledAt > PLAY_PULL_EVERY) {
      const remote = await call('GET');
      if (!remote) return { ok: false, reason: sync.error || 'wait' };
      await absorb(remote);
      await saveSync({ pulledAt: Date.now(), error: null });
    }
    const local = (await chrome.storage.local.get(key))[key];
    if (!local || !local.days) return { ok: true };
    const fresh = (local.last || 0) > (sync.pushedLast || 0);
    const gap = playing ? 5 * 60000 : 60000;
    const due = mode === 'full' || !sync.pushedAll || (fresh && now - (sync.pushedAt || 0) >= gap);
    if (!due || now - (sync.pushedAt || 0) < 60000) return { ok: true };
    const recent = playDay(now - 3 * 86400000);
    const days = {};
    for (const [d, games] of Object.entries(local.days)) if (!sync.pushedAll || d >= recent) days[d] = games;
    const merged = await call('PUT', { days, place: local.place || {} });
    if (!merged) return { ok: false, reason: sync.error || 'wait' };
    await absorb(merged);
    await saveSync({ pushedAt: Date.now(), pushedAll: true, pushedLast: local.last || 0, syncedAt: merged.updatedAt || new Date().toISOString(), error: null });
    return { ok: true };
  })().catch(() => ({ ok: false, reason: 'error' })).finally(() => { playSyncing = null; });
  return playSyncing;
}

const NOTES_API = SITE_API + '/notes';
const NOTES_SYNC_KEY = 'routilityNotesSync';
const NOTES_PULL_EVERY = 5 * 60 * 1000;
let notesTimer = 0;

function cleanNotes(list) {
  const out = {};
  for (const [id, n] of Object.entries(list || {})) {
    if (/^\d+$/.test(id) && n && typeof n.text === 'string' && Number.isFinite(n.at)) out[id] = { text: n.text.slice(0, 500), at: n.at };
  }
  return out;
}

function mergeNotes(a, b) {
  const out = { ...a };
  for (const [id, n] of Object.entries(b)) if (!out[id] || n.at > out[id].at) out[id] = n;
  return out;
}

function sameNotes(a, b) {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(id => b[id] && b[id].at === a[id].at && b[id].text === a[id].text);
}

async function notesCall(auth, method, body, url) {
  const res = await fetch(url || NOTES_API, { method, credentials: 'omit', cache: 'no-store', headers: Object.assign({ authorization: 'Bearer ' + auth.token }, body ? { 'content-type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  return { status: res.status, data, retry: Number(res.headers.get('retry-after')) };
}

function notesSync(force) {
  return serial('notes', async () => {
    const s = (await chrome.storage.local.get('routilitySettings')).routilitySettings || {};
    if (s.profileNotes === false || s.notesBackup === false) return { ok: false, reason: 'off' };
    const auth = await forumAuth();
    if (!auth) return { ok: false, reason: 'signedOut' };
    const me = await signedInUser();
    if (!me || String(me) !== String(auth.userId)) return { ok: false, reason: 'otherAccount' };
    const key = 'routilityNotes:' + me;
    const all = (await chrome.storage.local.get(NOTES_SYNC_KEY))[NOTES_SYNC_KEY] || {};
    const sync = all[me] || {};
    const save = (patch) => chrome.storage.local.set({ [NOTES_SYNC_KEY]: { ...all, [me]: { ...sync, ...patch, at: Date.now() } } });
    const wait = (r) => save({ wait: Date.now() + (r.retry > 0 ? r.retry * 1000 : 60000) }).then(() => ({ ok: false, reason: 'wait' }));
    if (sync.wait && Date.now() < sync.wait) return { ok: false, reason: 'wait' };
    const local = cleanNotes((await chrome.storage.local.get(key))[key]);
    if (!force && sameNotes(local, sync.notes || {}) && Date.now() - (sync.at || 0) < NOTES_PULL_EVERY) return { ok: true };
    for (let tries = 0; tries < 3; tries++) {
      const got = await notesCall(auth, 'GET');
      if (got.status === 429) return wait(got);
      if (got.status !== 200 && got.status !== 404) return { ok: false, reason: 'http' };
      const remote = got.status === 200 ? cleanNotes(got.data && got.data.notes) : {};
      const rev = got.status === 200 ? Number(got.data && got.data.rev) || 0 : 0;
      const cur = cleanNotes((await chrome.storage.local.get(key))[key]);
      const merged = mergeNotes(cur, remote);
      if (!sameNotes(merged, cur)) await chrome.storage.local.set({ [key]: merged });
      if (sameNotes(merged, remote)) {
        await save({ rev, notes: merged, wait: 0 });
        return { ok: true };
      }
      const put = await notesCall(auth, 'PUT', { notes: merged, rev });
      if (put.status === 409) continue;
      if (put.status === 429) return wait(put);
      if (put.status !== 200) return { ok: false, reason: put.status === 413 ? 'tooBig' : 'http' };
      await save({ rev: Number(put.data && put.data.rev) || rev + 1, notes: merged, wait: 0 });
      return { ok: true };
    }
    return { ok: false, reason: 'stale' };
  }).catch(() => ({ ok: false, reason: 'error' }));
}

function notesDelete() {
  return serial('notes', async () => {
    const auth = await forumAuth();
    if (!auth) return;
    const res = await notesCall(auth, 'DELETE');
    if (res.status !== 204 && res.status !== 404) return;
    const all = (await chrome.storage.local.get(NOTES_SYNC_KEY))[NOTES_SYNC_KEY] || {};
    delete all[auth.userId];
    await chrome.storage.local.set({ [NOTES_SYNC_KEY]: all });
  }).catch(() => {});
}

const FRIEND_LOG_API = SITE_API + '/friend-history';
const FRIEND_LOG_SYNC_KEY = 'routilityFriendLogSync';
const FRIEND_LOG_CAP = 1000;
const FRIEND_GONE_CAP = 2000;
let friendLogTimer = 0;

function friendEntryKey(e) {
  return e.id + ':' + e.type + ':' + e.at;
}

function cleanFriendLog(list) {
  const out = [];
  for (const e of Array.isArray(list) ? list : []) {
    if (!e || !/^\d+$/.test(String(e.id)) || (e.type !== 'added' && e.type !== 'removed') || !Number.isFinite(e.at)) continue;
    out.push({ id: String(e.id), name: String(e.name || '').slice(0, 40), displayName: String(e.displayName || e.name || '').slice(0, 40), type: e.type, at: e.at });
  }
  return out;
}

function cleanFriendGone(list) {
  return [...new Set((Array.isArray(list) ? list : []).filter(k => typeof k === 'string' && /^\d+:(added|removed):\d+$/.test(k)))].slice(-FRIEND_GONE_CAP);
}

function mergeFriendLog(a, b, gone) {
  const skip = new Set(gone);
  const byKey = new Map();
  for (const e of [...a, ...b]) {
    const k = friendEntryKey(e);
    const had = byKey.get(k);
    if (!had || (!had.name && e.name)) byKey.set(k, e);
  }
  for (const k of skip) {
    const [id, type, at] = k.split(':');
    if (!byKey.has(k)) byKey.set(k, { id, type, at: Number(at) });
  }
  const last = new Map();
  const kept = [];
  for (const e of [...byKey.values()].sort((x, y) => x.at - y.at)) {
    if (last.get(e.id) === e.type) continue;
    last.set(e.id, e.type);
    if (!skip.has(friendEntryKey(e))) kept.push(e);
  }
  return kept.reverse().slice(0, FRIEND_LOG_CAP);
}

function sameFriendLog(a, b) {
  return a.length === b.length && a.every((e, i) => friendEntryKey(e) === friendEntryKey(b[i]) && e.name === b[i].name);
}

function friendLogSync(force) {
  return serial('friendLog', async () => {
    const s = (await chrome.storage.local.get('routilitySettings')).routilitySettings || {};
    if (s.friendHistory === false || s.friendHistoryBackup === false) return { ok: false, reason: 'off' };
    const auth = await forumAuth();
    if (!auth) return { ok: false, reason: 'signedOut' };
    const me = await signedInUser();
    if (!me || String(me) !== String(auth.userId)) return { ok: false, reason: 'otherAccount' };
    const logKey = 'routilityFriendLog:' + me;
    const goneKey = 'routilityFriendLogGone:' + me;
    const all = (await chrome.storage.local.get(FRIEND_LOG_SYNC_KEY))[FRIEND_LOG_SYNC_KEY] || {};
    const sync = all[me] || {};
    const save = (patch) => chrome.storage.local.set({ [FRIEND_LOG_SYNC_KEY]: { ...all, [me]: { ...sync, ...patch, at: Date.now() } } });
    const wait = (r) => save({ wait: Date.now() + (r.retry > 0 ? r.retry * 1000 : 60000) }).then(() => ({ ok: false, reason: 'wait' }));
    if (sync.wait && Date.now() < sync.wait) return { ok: false, reason: 'wait' };
    const read = async () => {
      const st = await chrome.storage.local.get([logKey, goneKey]);
      return { log: cleanFriendLog(st[logKey]), gone: cleanFriendGone(st[goneKey]) };
    };
    const first = await read();
    if (!force && sync.keys === first.log.map(friendEntryKey).join(',') && (sync.gone || 0) === first.gone.length && Date.now() - (sync.at || 0) < NOTES_PULL_EVERY) return { ok: true };
    for (let tries = 0; tries < 3; tries++) {
      const got = await notesCall(auth, 'GET', null, FRIEND_LOG_API);
      if (got.status === 429) return wait(got);
      if (got.status !== 200 && got.status !== 404) return { ok: false, reason: 'http' };
      const remoteLog = got.status === 200 ? cleanFriendLog(got.data && got.data.log) : [];
      const remoteGone = got.status === 200 ? cleanFriendGone(got.data && got.data.gone) : [];
      const rev = got.status === 200 ? Number(got.data && got.data.rev) || 0 : 0;
      const cur = await read();
      const gone = cleanFriendGone([...remoteGone, ...cur.gone]);
      const merged = mergeFriendLog(cur.log, remoteLog, gone);
      const patch = {};
      if (!sameFriendLog(merged, cur.log)) patch[logKey] = merged;
      if (gone.length !== cur.gone.length) patch[goneKey] = gone;
      if (Object.keys(patch).length) await chrome.storage.local.set(patch);
      const done = { rev, keys: merged.map(friendEntryKey).join(','), gone: gone.length, wait: 0 };
      if (sameFriendLog(merged, remoteLog) && gone.length === remoteGone.length) {
        await save(done);
        return { ok: true };
      }
      const put = await notesCall(auth, 'PUT', { log: merged, gone, rev }, FRIEND_LOG_API);
      if (put.status === 409) continue;
      if (put.status === 429) return wait(put);
      if (put.status !== 200) return { ok: false, reason: put.status === 413 ? 'tooBig' : 'http' };
      await save({ ...done, rev: Number(put.data && put.data.rev) || rev + 1 });
      return { ok: true };
    }
    return { ok: false, reason: 'stale' };
  }).catch(() => ({ ok: false, reason: 'error' }));
}

function friendLogDelete() {
  return serial('friendLog', async () => {
    const auth = await forumAuth();
    if (!auth) return;
    const res = await notesCall(auth, 'DELETE', null, FRIEND_LOG_API);
    if (res.status !== 204 && res.status !== 404) return;
    const all = (await chrome.storage.local.get(FRIEND_LOG_SYNC_KEY))[FRIEND_LOG_SYNC_KEY] || {};
    delete all[auth.userId];
    await chrome.storage.local.set({ [FRIEND_LOG_SYNC_KEY]: all });
  }).catch(() => {});
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if (Object.keys(changes).some(k => k.startsWith('routilityFriendLog:') || k.startsWith('routilityFriendLogGone:'))) {
    clearTimeout(friendLogTimer);
    friendLogTimer = setTimeout(() => { friendLogTimer = 0; friendLogSync(false); }, 3000);
  }
  const st = changes.routilitySettings;
  if (!st) return;
  const on = (v) => (v || {}).friendHistory !== false && (v || {}).friendHistoryBackup !== false;
  const was = on(st.oldValue);
  const now = on(st.newValue);
  if (was && !now && (st.newValue || {}).friendHistoryBackup === false) friendLogDelete();
  if (!was && now) friendLogSync(true);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if (Object.keys(changes).some(k => k.startsWith('routilityNotes:'))) {
    clearTimeout(notesTimer);
    notesTimer = setTimeout(() => { notesTimer = 0; notesSync(false); }, 3000);
  }
  const st = changes.routilitySettings;
  if (!st) return;
  const was = (st.oldValue || {}).notesBackup !== false;
  const now = (st.newValue || {}).notesBackup !== false;
  if (was && !now) notesDelete();
  if (!was && now) notesSync(true);
});

chrome.notifications.onClicked.addListener(async (id) => {
  const back = /^mass:(\d+):/.exec(id);
  if (back) {
    chrome.notifications.clear(id);
    chrome.tabs.update(Number(back[1]), { active: true }, (tab) => {
      void chrome.runtime.lastError;
      if (tab) chrome.windows.update(tab.windowId, { focused: true }, () => void chrome.runtime.lastError);
    });
    return;
  }
  const links = (await chrome.storage.session.get(NOTIFY_LINKS))[NOTIFY_LINKS] || {};
  chrome.notifications.clear(id);
  const l = links[id];
  const url = l && (typeof l === 'string' ? l : l.open);
  if (url) chrome.tabs.create({ url });
});

chrome.notifications.onButtonClicked.addListener(async (id, index) => {
  const links = (await chrome.storage.session.get(NOTIFY_LINKS))[NOTIFY_LINKS] || {};
  chrome.notifications.clear(id);
  const l = links[id];
  const url = l && l.buttons && l.buttons[index];
  if (url) chrome.tabs.create({ url });
});

const PAGE_RULES = { forum: 1, tradeCalculator: 2, tradeAds: 3, friendHistory: 4, massSend: 5, dreamItem: 6 };

function syncRulesets(s) {
  const want = { studio: !!(s && s.studioStatus === true), fun: !!(s && s.fakeBuy === true) };
  const enableRulesetIds = Object.keys(want).filter(k => want[k]);
  const disableRulesetIds = Object.keys(want).filter(k => !want[k]);
  chrome.declarativeNetRequest.updateEnabledRulesets({ enableRulesetIds, disableRulesetIds }).catch(() => {});
  const pages = Object.entries(PAGE_RULES);
  if (chrome.declarativeNetRequest.updateStaticRules) chrome.declarativeNetRequest.updateStaticRules({ rulesetId: 'pages', enableRuleIds: pages.filter(([k]) => !s || s[k] !== false).map(([, id]) => id), disableRuleIds: pages.filter(([k]) => s && s[k] === false).map(([, id]) => id) }).catch(() => {});
}

chrome.runtime.onInstalled.addListener(() => { syncNotifyAlarm(); syncPlayAlarm(); syncRotatorAlarm(); syncBadgeAuto(); syncMassAlarm(); syncWarAlarm(); });
chrome.runtime.onStartup.addListener(() => { syncNotifyAlarm(); syncPlayAlarm(); syncRotatorAlarm(); syncBadgeAuto(); syncMassAlarm(); syncWarAlarm(); setTimeout(() => playtimeSync('auto').catch(() => {}), 15000); });
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.routilitySettings) {
    syncNotifyAlarm();
    syncPlayAlarm();
    syncRotatorAlarm();
    syncBadgeAuto();
    syncWarAlarm();
    ensureLive();
    syncRulesets(changes.routilitySettings.newValue);
  }
  if (area === 'local' && changes[HOOK_KEY]) {
    syncNotifyAlarm();
    ensureLive();
  }
  if (area === 'local' && changes.routilityMassRuns) syncMassAlarm();
  if (area === 'local' && changes.routilityPriceWar) syncWarAlarm();
});
syncNotifyAlarm();
syncMassAlarm();
syncWarAlarm();
syncPlayAlarm();
syncRotatorAlarm();
syncBadgeAuto();
ensureLive();
chrome.storage.local.get('routilitySettings', (st) => syncRulesets(st.routilitySettings));

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'massAlert') {
    const tab = sender.tab && sender.tab.id;
    if (typeof tab !== 'number') return;
    chrome.notifications.create(`mass:${tab}:${Date.now()}`, notifyOpts({ type: 'basic', iconUrl: chrome.runtime.getURL('assets/icons/icon128.png'), title: String(msg.title || '').slice(0, 80), message: String(msg.message || '').slice(0, 200), priority: 2, requireInteraction: true }), () => void chrome.runtime.lastError);
    return;
  }
  if (msg.type === 'notifyTest') {
    (async () => {
      const level = await new Promise(r => chrome.notifications.getPermissionLevel(r)).catch(() => 'granted');
      if (level === 'denied') return 'denied';
      const items = await getItems();
      const usd = id => (items[id] && items[id].usd) || 0;
      const sides = {
        give: { ids: ['48545806'], names: ['Dominus Frigidus'], usd: usd('48545806'), rap: 0, priced: true, robux: 0 },
        get: { ids: ['21070012'], names: ['Dominus Empyreus'], usd: usd('21070012'), rap: 0, priced: true, robux: 0 },
        useUsd: true,
      };
      const [icon, card] = await Promise.all([thumbData('user', 156), tradeCard(sides)]);
      await showNotification(`test:${Date.now()}`, lt('Trade Received'), `${lt('From {name}', { name: 'Builderman (@builderman)' })}\n${itemsLine(sides)}`, icon, 'https://www.roblox.com/trades', null, {
        imageUrl: card,
        buttons: [{ title: lt('View Trades'), url: 'https://www.roblox.com/trades' }, { title: lt('View Profile'), url: 'https://www.roblox.com/users/156/profile' }],
      });
      return msg.returnCard ? card : true;
    })().then((r) => sendResponse(r), () => sendResponse(false));
    return true;
  }
  if (msg.type === 'hookGet') {
    hookConfig().then((cfg) => {
      const saved = HOOK_RE.test(cfg.url);
      sendResponse({ saved, tail: saved ? cfg.url.slice(-6) : '', on: cfg.on, pingFor: cfg.pingFor, ping: cfg.ping, pingId: cfg.pingId });
    });
    return true;
  }
  if (msg.type === 'hookSet') {
    (async () => {
      const cur = await hookConfig();
      const patch = msg.patch || {};
      const next = { ...cur };
      if ('url' in patch) {
        const url = String(patch.url || '').trim().replace(/\?.*$/, '');
        if (url && !HOOK_RE.test(url)) return { error: lt('That isn’t a Discord webhook link. It should start with https://discord.com/api/webhooks/') };
        next.url = url;
        if (url !== cur.url) next.branded = false;
      }
      const pick = (obj, base) => Object.fromEntries(Object.entries(obj || {}).filter(([k]) => k in base).map(([k, v]) => [k, !!v]));
      if (patch.on) next.on = { ...cur.on, ...pick(patch.on, HOOK_DEFAULTS.on) };
      if (patch.pingFor) next.pingFor = { ...cur.pingFor, ...pick(patch.pingFor, HOOK_DEFAULTS.pingFor) };
      if (['none', 'me', 'role', 'here', 'everyone'].includes(patch.ping)) next.ping = patch.ping;
      if ('pingId' in patch) next.pingId = String(patch.pingId || '').replace(/\D/g, '').slice(0, 22);
      if (next.url && !next.branded) next.branded = await hookBrand(next.url);
      await chrome.storage.local.set({ [HOOK_KEY]: next });
      return { ok: true };
    })().then(sendResponse, () => sendResponse({ error: lt('Couldn’t save it. Try again.') }));
    return true;
  }
  if (msg.type === 'hookTest') {
    (async () => {
      const cfg = await hookConfig();
      if (!HOOK_RE.test(cfg.url)) return { error: lt('Save a Discord webhook first.') };
      if (!cfg.branded && await hookBrand(cfg.url)) await chrome.storage.local.set({ [HOOK_KEY]: { ...cfg, branded: true } });
      const kind = Object.keys(HOOK_DEFAULTS.on).includes(msg.kind) ? msg.kind : 'inbound';
      const items = await getItems();
      const it = (id) => items[id] || {};
      if (kind === 'limiteds') {
        const x = msg.sample && /^\d+$/.test(String(msg.sample.id)) ? msg.sample : null;
        if (!x) return { error: lt('Couldn’t send it. Try again.') };
        const ev = { type: 'release', id: String(x.id), name: String(x.name || ''), isRoblox: true, price: Number(x.price) || 0, priceKind: 'sale', totalQuantity: Number(x.totalQuantity) || 0 };
        const pic = await thumbUrl('asset', x.id);
        return sendHook(cfg, kind, limitedEmbed(ev, kind, pic, 0, await picColor(pic)));
      }
      if (kind === 'ugc') {
        const feed = await getJson(`${API_BASE}/limiteds/events?since=${Date.now() - 3 * 86400000}&limit=50`);
        const list = (feed && Array.isArray(feed.events) ? feed.events : []).filter(e => !e.isRoblox && e.priceKind === 'sale' && Number(e.price) > 0 && Number(e.totalQuantity) > 5);
        const ev = list.sort((p, q) => eventTime(q) - eventTime(p))[0];
        if (!ev) return { error: lt('Couldn’t send it. Try again.') };
        const pic = await thumbUrl('asset', ev.id);
        return sendHook(cfg, kind, limitedEmbed(ev, kind, pic, 0, await picColor(pic)));
      }
      if (kind === 'alerts') {
        const alerts = (await chrome.storage.local.get(ALERTS_KEY))[ALERTS_KEY] || {};
        const id = Object.keys(alerts)[0] || '1365767';
        const d = await authJson(`https://economy.roblox.com/v2/assets/${id}/details`);
        const cid = d.data && d.data.CollectibleItemId;
        const r = cid ? await authJson(`https://apis.roblox.com/marketplace-sales/v1/item/${cid}/resellers?limit=1`) : null;
        const top = r && r.data && Array.isArray(r.data.data) ? r.data.data[0] : null;
        if (!top || !(top.price > 0)) return { error: lt('Couldn’t send it. Try again.') };
        const target = alerts[id] && alerts[id].target > 0 ? alerts[id].target : Math.ceil(top.price / 1000) * 1000;
        const pic = await thumbUrl('asset', id);
        return sendHook(cfg, 'alerts', alertEmbed(id, (alerts[id] && alerts[id].name) || d.data.Name || it(id).name || 'Valkyrie Helm', top, target, pic, await picColor(pic)));
      }
      const side = (ids) => ({ ids, names: ids.map(id => it(id).name || id), vals: ids.map(id => it(id).value || 0), value: ids.reduce((a, id) => a + (it(id).value || 0), 0), rap: ids.reduce((a, id) => a + (it(id).rap || 0), 0), usd: ids.reduce((a, id) => a + (it(id).usd || 0), 0), priced: true, robux: 0 });
      const sides = { give: side(['48545806']), get: side(['21070012', '1365767']), useUsd: true };
      const [face, pic] = await Promise.all([thumbUrl('user', 156), hookCard(sides)]);
      return sendHook(cfg, kind, tradeEmbed(kind, { id: 156, name: 'builderman', displayName: 'Builderman' }, sides, face, pic), pic);
    })().then(sendResponse, () => sendResponse({ error: lt('Couldn’t send it. Try again.') }));
    return true;
  }
  if (msg.type === 'notifyLimitedTest') {
    const ev = { type: `test${Date.now()}`, id: 21070012, name: 'Dominus Empyreus', isRoblox: true, price: 0, priceKind: 'sale', totalQuantity: 26, creatorName: 'Roblox', at: Date.now() };
    notifySettings().then(s => handleLimitedEvents([ev], { ...s, notifyLimiteds: true })).then(() => sendResponse(true));
    return true;
  }
  if (msg.type === 'notifyLive') {
    sendResponse({ state: live ? live.readyState : -1 });
    return;
  }
  if (msg.type === 'notifyCheck') {
    runNotifyCheck().then(() => chrome.notifications.getAll((all) => sendResponse(Object.keys(all || {}))));
    return true;
  }
});

chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: 'https://www.roblox.com/my/account#!/routility' });
});

const COPY_KINDS = [
  { key: 'user', label: LT('User ID'), re: /roblox\.com\/users\/(\d+)/, pats: ['*://www.roblox.com/users/*', '*://web.roblox.com/users/*'] },
  { key: 'asset', label: LT('Asset ID'), re: /roblox\.com\/(?:catalog|library)\/(\d+)|create\.roblox\.com\/store\/asset\/(\d+)|create\.roblox\.com\/marketplace\/asset\/(\d+)/, pats: ['*://www.roblox.com/catalog/*', '*://www.roblox.com/library/*', '*://create.roblox.com/store/asset/*', '*://create.roblox.com/marketplace/asset/*'] },
  { key: 'bundle', label: LT('Bundle ID'), re: /roblox\.com\/bundles\/(\d+)/, pats: ['*://www.roblox.com/bundles/*'] },
  { key: 'place', label: LT('Place ID'), re: /roblox\.com\/games\/(\d+)/, pats: ['*://www.roblox.com/games/*'] },
  { key: 'group', label: LT('Community ID'), re: /roblox\.com\/(?:communities|groups)\/(\d+)/, pats: ['*://www.roblox.com/communities/*', '*://www.roblox.com/groups/*'] },
  { key: 'badge', label: LT('Badge ID'), re: /roblox\.com\/badges\/(\d+)/, pats: ['*://www.roblox.com/badges/*'] },
];

async function syncCopyMenus() {
  if (!chrome.contextMenus) return;
  await i18nLoaded;
  const s = (await chrome.storage.local.get('routilitySettings')).routilitySettings || {};
  await chrome.contextMenus.removeAll();
  if (s.contextCopy === false) return;
  for (const k of COPY_KINDS) {
    const title = lt('Copy {label}', { label: lt(k.label) });
    chrome.contextMenus.create({ id: 'rt-copy-link-' + k.key, title, contexts: ['link'], targetUrlPatterns: k.pats }, () => void chrome.runtime.lastError);
    chrome.contextMenus.create({ id: 'rt-copy-page-' + k.key, title, contexts: ['page'], documentUrlPatterns: k.pats }, () => void chrome.runtime.lastError);
  }
}

chrome.runtime.onInstalled.addListener(() => syncCopyMenus());
chrome.runtime.onStartup.addListener(() => syncCopyMenus());
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if (changes.routilityI18nDict) {
    syncCopyMenus();
    return;
  }
  if (!changes.routilitySettings) return;
  const was = (changes.routilitySettings.oldValue || {}).contextCopy;
  const now = (changes.routilitySettings.newValue || {}).contextCopy;
  if (was !== now) syncCopyMenus();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !changes.routilitySettings) return;
  const was = changes.routilitySettings.oldValue || {};
  const now = changes.routilitySettings.newValue || {};
  if (!['fakeRobux', 'fakeRobuxAmount', 'fakeRobuxMode', 'fakeRobuxMult'].some(k => String(was[k]) !== String(now[k]))) return;
  chrome.storage.local.get(null, (st) => {
    const refill = {};
    for (const [k, fun] of Object.entries(st)) if (/^routilityFun(:\d+)?$/.test(k) && fun && fun.spent) refill[k] = Object.assign({}, fun, { spent: 0 });
    if (Object.keys(refill).length) chrome.storage.local.set(refill);
  });
});

chrome.contextMenus?.onClicked.addListener((info, tab) => {
  const m = String(info.menuItemId).match(/^rt-copy-(link|page)-(\w+)$/);
  if (!m || !tab || tab.id < 0) return;
  const kind = COPY_KINDS.find(k => k.key === m[2]);
  const url = m[1] === 'link' ? info.linkUrl : info.pageUrl;
  const hit = kind && String(url || '').match(kind.re);
  const id = hit && hit.slice(1).find(Boolean);
  if (!id) return;
  const fallback = () => chrome.scripting.executeScript({ target: { tabId: tab.id, frameIds: [info.frameId || 0] }, func: (text) => navigator.clipboard.writeText(text), args: [id] }).catch(() => {});
  chrome.tabs.sendMessage(tab.id, { type: 'routilityCopy', text: id, label: lt(kind.label) }, { frameId: info.frameId || 0 }, (res) => {
    if (chrome.runtime.lastError || !res || !res.ok) fallback();
  });
});

const RUN_ORDER = { document_start: 0, document_end: 1, document_idle: 2 };

function patternMatches(pattern, url) {
  return new RegExp('^' + pattern.split('*').map(p => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$').test(url);
}

async function rearmTab(tab, entries) {
  const ping = chrome.tabs.sendMessage(tab.id, { type: 'routilityPing' }, { frameId: 0 }).then(r => r === true, () => false);
  const alive = await Promise.race([ping, new Promise(r => setTimeout(() => r(null), 1500))]);
  if (alive !== false) return;
  const target = { tabId: tab.id };
  await chrome.scripting.executeScript({ target, files: ['src/core/life.js'] });
  await new Promise(r => setTimeout(r, 1100));
  await chrome.scripting.executeScript({ target, func: () => window.RoUtilityLife && window.RoUtilityLife.sweep() });
  for (const cs of entries) {
    if (!cs.matches.some(p => patternMatches(p, tab.url))) continue;
    if (cs.css && cs.css.length) await chrome.scripting.insertCSS({ target, files: cs.css });
    const js = (cs.js || []).filter(f => f !== 'src/core/life.js');
    if (js.length) await chrome.scripting.executeScript({ target, files: js });
  }
}

async function rearm() {
  const st = await chrome.storage.session.get('routilityArmed').catch(() => null);
  if (!st || st.routilityArmed) return;
  await chrome.storage.session.set({ routilityArmed: true });
  const entries = (chrome.runtime.getManifest().content_scripts || [])
    .map((cs, i) => ({ ...cs, i }))
    .filter(cs => cs.world !== 'MAIN')
    .sort((a, b) => (RUN_ORDER[a.run_at || 'document_idle'] - RUN_ORDER[b.run_at || 'document_idle']) || a.i - b.i);
  const tabs = await chrome.tabs.query({ url: ['https://www.roblox.com/*', 'https://create.roblox.com/*'] }).catch(() => []);
  await Promise.all(tabs.filter(t => t.id && t.url && !t.discarded && t.status === 'complete').map(t => rearmTab(t, entries).catch(() => {})));
}

rearm();

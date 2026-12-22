(function () {
  'use strict';

  const { el, onFrame, formatUSD, formatNumber, robuxRate } = window.RoUtilityUI;
  const { lt, ltn, LT } = window.RoUtilityI18n;
  const NS = 'http://www.w3.org/2000/svg';
  const settings = { createScanner: true, createIds: true, createDevItems: true, createUsd: true, createSafety: true, createSelect: true, createStoreDates: true, createVersion: true, createTier: true, createDevex: true };
  let lastUrl = '';
  let page = null;

  const ICONS = {
    copy: ['M9 9h10v10H9z', 'M5 15V5h10'],
    check: ['M5 12l4 4 10-10'],
    download: ['M12 4v11', 'M7 10l5 5 5-5', 'M5 20h14'],
    store: ['M4 9l1.5-5h13L20 9', 'M4 9h16v11H4z', 'M9 20v-6h6v6'],
    explorer: ['M3 3h7v4H3z', 'M6.5 7v11', 'M6.5 11.5H12', 'M6.5 18H12', 'M13 9.5h8v4h-8z', 'M13 16h8v4h-8z'],
    servers: ['M4 5h16v5H4z', 'M4 14h16v5H4z', 'M8 7.5h.01', 'M8 16.5h.01'],
    code: ['M8 7l-5 5 5 5', 'M16 7l5 5-5 5'],
  };

  function icon(name, size = 16) {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('width', String(size));
    s.setAttribute('height', String(size));
    s.setAttribute('aria-hidden', 'true');
    for (const d of ICONS[name]) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', 'currentColor');
      p.setAttribute('stroke-width', '2');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
      s.appendChild(p);
    }
    return s;
  }

  function copyText(text, btn) {
    const done = () => {
      if (!btn) return;
      const old = btn.querySelector('svg');
      if (old) old.replaceWith(icon('check', Number(old.getAttribute('width')) || 16));
      btn.classList.add('routility-cr-copied');
      clearTimeout(btn._rtCopied);
      btn._rtCopied = setTimeout(() => {
        const now = btn.querySelector('svg');
        if (now) now.replaceWith(icon('copy', Number(now.getAttribute('width')) || 16));
        btn.classList.remove('routility-cr-copied');
      }, 1200);
    };
    navigator.clipboard.writeText(text).then(done, () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch {}
      ta.remove();
      done();
    });
  }

  function iconButton(name, label, onClick) {
    const b = el('button', 'routility-injected routility-cr-icon');
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.appendChild(icon(name));
    b.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick(b);
    });
    return b;
  }

  const MAGIC = [
    [[0x3c, 0x72, 0x6f, 0x62, 0x6c, 0x6f, 0x78, 0x21], 'rbxm'],
    [[0x3c, 0x72, 0x6f, 0x62, 0x6c, 0x6f, 0x78], 'rbxmx'],
    [[0x89, 0x50, 0x4e, 0x47], 'png'],
    [[0xff, 0xd8, 0xff], 'jpg'],
    [[0x4f, 0x67, 0x67, 0x53], 'ogg'],
    [[0x49, 0x44, 0x33], 'mp3'],
    [[0xff, 0xfb], 'mp3'],
    [[0x52, 0x49, 0x46, 0x46], 'wav'],
    [[0x1a, 0x45, 0xdf, 0xa3], 'webm'],
    [[0x76, 0x65, 0x72, 0x73, 0x69, 0x6f, 0x6e, 0x20], 'mesh'],
  ];

  function extension(bytes) {
    const u = new Uint8Array(bytes.slice(0, 8));
    for (const [sig, ext] of MAGIC) if (sig.every((v, i) => u[i] === v)) return ext;
    return 'bin';
  }

  async function download(id, name, btn) {
    btn.disabled = true;
    btn.classList.add('routility-cr-busy');
    btn.parentElement?.querySelector('.routility-cr-fail')?.remove();
    try {
      const res = await window.RoUtilityUI.request({ type: 'assetFile', id: String(id) }, r => r && typeof r.status === 'number');
      if (!res || res.status !== 200) throw new Error();
      const r = await fetch(res.location);
      if (!r.ok) throw new Error();
      const bytes = await r.arrayBuffer();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));
      a.download = `${(name || 'asset').replace(/[\\/:*?"<>|]+/g, '').trim() || 'asset'} ${id}.${extension(bytes)}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch {
      btn.classList.add('routility-cr-failed');
      const msg = el('span', 'routility-injected routility-cr-fail', lt('Couldn’t download'));
      btn.parentElement?.appendChild(msg);
      setTimeout(() => { btn.classList.remove('routility-cr-failed'); msg.remove(); }, 3000);
    }
    btn.disabled = false;
    btn.classList.remove('routility-cr-busy');
  }

  function leaf(root, text) {
    return [...root.querySelectorAll('h1,h2,h3,h4,h5,h6,p,span,div,a')].find(e => !e.children.length && e.textContent.trim() === text) || null;
  }

  function versionRow(s, details) {
    if (!settings.createVersion || details.querySelector('.routility-cr-version')) return;
    if (!s.version) {
      s.version = fetch(`https://apis.roblox.com/toolbox-service/v2/assets/${s.id}`, { credentials: 'include' })
        .then(r => (r.ok ? r.json() : null)).then(d => Number(d && d.asset && d.asset.revisionId) || 0).catch(() => 0);
      s.version.then(() => { if (page === s) s.run(); });
      return;
    }
    s.version.then((n) => {
      if (!n || page !== s || !details.isConnected || details.querySelector('.routility-cr-version')) return;
      const ref = [...details.children].find(c => c.querySelector('h3') && c.querySelector('span'));
      if (!ref) return;
      const box = ref.cloneNode(false);
      box.classList.add('routility-injected', 'routility-cr-version');
      const h = ref.querySelector('h3').cloneNode(false);
      h.textContent = lt('Version');
      const v = ref.querySelector('span').cloneNode(false);
      v.textContent = formatNumber(n);
      v.classList.add('routility-cr-fit');
      v.dataset.rtTip = ltn(n, 'The creator has saved this {n} time. If the number jumps, it changed since you last looked.', 'The creator has saved this {n} times. If the number jumps, it changed since you last looked.', { n: formatNumber(n) });
      box.append(h, v);
      details.appendChild(box);
    });
  }

  function storePage(id) {
    const s = { id, scan: null, started: false };
    s.run = () => {
      const details = document.querySelector('[class*="overallDetailsContainer"]');
      if (!details) return;
      versionRow(s, details);
      if (!settings.createScanner) return;
      const typeLabel = leaf(details, 'Type');
      const typeValue = typeLabel && typeLabel.nextElementSibling;
      const type = typeValue ? typeValue.textContent.trim() : '';
      if (!/Model|Plugin|Package/i.test(type)) return;
      const title = document.querySelector('h1')?.textContent.trim() || '';
      if (!document.querySelector('.routility-cr-card')) {
        const notice = [...document.querySelectorAll('p,span,div,h6')].find(n => !n.children.length && /contains scripts/i.test(n.textContent));
        const line = notice && notice.parentElement;
        const box = line && line.parentElement && line.parentElement.children.length === 1 ? line.parentElement : line;
        if (box) box.classList.add('routility-cr-hidden');
        const card = scanCard();
        (box || details).before(card);
        s.card = card;
        if (s.scan) paintScan(s, title);
      }
      const row = document.querySelector('[class*="headingButtonRow"]');
      if (row && !row.querySelector('.routility-cr-explorer')) {
        const model = row.querySelector('button[aria-label="More options"]') || row.querySelector('button');
        const b = el('button', [...model.classList].filter(c => !/^Mui-(disabled|focusVisible|selected)$/.test(c)).join(' ') + ' routility-injected routility-cr-explorer');
        b.type = 'button';
        b.setAttribute('aria-label', lt('Explorer'));
        const mine = icon('explorer', 24);
        mine.setAttribute('class', 'routility-cr-explorer-icon');
        b.appendChild(mine);
        b.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          window.RoUtilityExplorer.openAsset({ itemId: id, name: title });
        });
        row.insertBefore(b, row.firstElementChild);
      }
      if (!s.started) {
        s.started = true;
        window.RoUtilityExplorer.analyze(id, (p) => {
          const fill = document.querySelector('.routility-cr-card .routility-cr-progress-fill');
          if (fill) fill.style.width = Math.round(p * 100) + '%';
        }).then((r) => {
          if (page !== s) return;
          s.scan = r;
          paintScan(s, title);
          s.run();
        });
      }
    };
    return s;
  }

  function scanCard() {
    const card = el('div', 'routility-injected routility-cr-card bg-shift-300 radius-medium');
    const body = el('div', 'routility-cr-body');
    body.append(el('span', 'routility-cr-sk routility-cr-sk-title'), el('span', 'routility-cr-sk routility-cr-sk-sub'));
    const bar = el('span', 'routility-cr-progress');
    bar.appendChild(el('span', 'routility-cr-progress-fill'));
    card.append(body, bar);
    return card;
  }

  function chip(text, tone) {
    return el('span', 'routility-cr-chip routility-cr-chip-' + tone, text);
  }

  function paintScan(s, title) {
    const card = s.card;
    if (!card || !card.isConnected || card.dataset.done) return;
    card.dataset.done = '1';
    card.textContent = '';
    const r = s.scan;
    const sc = r && r.scan;
    const tone = !sc ? 'muted' : sc.high ? 'high' : sc.medium ? 'medium' : 'ok';
    card.classList.add('routility-cr-tone-' + tone);
    const body = el('div', 'routility-cr-body');
    body.appendChild(el('span', 'routility-cr-title', lt('Script Scan')));
    const sub = el('span', 'routility-cr-sub');
    if (!sc) {
      sub.textContent = r && r.error && /share/.test(r.error) ? lt('Roblox doesn’t share this file, so it can’t be checked.') : lt('Couldn’t check this file right now.');
    } else if (!sc.scripts.length) {
      sub.append(document.createTextNode(lt('No scripts in this model')), chip(lt('Safe'), 'ok'));
    } else {
      const n = sc.scripts.length;
      sub.appendChild(document.createTextNode(ltn(n, '{count} script checked', '{count} scripts checked', { count: formatNumber(n) })));
      if (sc.high) sub.appendChild(chip(ltn(sc.high, '{count} High Risk', '{count} High Risk', { count: formatNumber(sc.high) }), 'high'));
      if (sc.medium) sub.appendChild(chip(ltn(sc.medium, '{count} to Review', '{count} to Review', { count: formatNumber(sc.medium) }), 'medium'));
      if (!sc.high && !sc.medium) sub.appendChild(chip(lt('Looks Clean'), 'ok'));
    }
    body.appendChild(sub);
    card.append(body);
    if (sc && sc.scripts.length) {
      const view = el('button', 'foundation-web-button relative clip group/interactable cursor-pointer flex items-center justify-center gap-small stroke-none padding-y-none select-none radius-medium text-label-medium height-800 padding-x-medium bg-action-standard content-action-standard routility-cr-view');
      view.type = 'button';
      const layer = el('div', 'absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)]');
      layer.setAttribute('aria-hidden', 'true');
      view.append(layer, el('span', 'padding-y-xsmall text-no-wrap', lt('View Scripts')));
      view.addEventListener('click', () => window.RoUtilityExplorer.openAsset({ itemId: s.id, name: title, focusFlag: true }));
      card.appendChild(view);
    }
  }

  function experiencePage(universeId) {
    const s = { id: universeId, placeId: null, asked: false };
    s.run = () => {
      const access = [...document.querySelectorAll('[class*="subtitleContainer"]')];
      const last = access[access.length - 1];
      if (!last) return;
      if (!s.asked) {
        s.asked = true;
        fetch(`https://games.roblox.com/v1/games?universeIds=${universeId}`, { credentials: 'include' })
          .then(r => (r.ok ? r.json() : null))
          .then((d) => {
            if (page !== s) return;
            const g = d && d.data && d.data[0];
            if (g && g.rootPlaceId) {
              s.placeId = String(g.rootPlaceId);
              document.querySelectorAll('.routility-cr-ids, .routility-cr-servers').forEach(n => n.remove());
              s.run();
            }
          })
          .catch(() => {});
      }
      if (!last.parentElement.querySelector('.routility-cr-ids')) {
        const line = (label, value) => {
          const box = last.cloneNode(true);
          box.classList.add('routility-injected', 'routility-cr-ids');
          const text = box.firstElementChild;
          text.textContent = lt('{label}: ', { label });
          text.appendChild(el('span', 'routility-cr-idval', value));
          text.appendChild(iconButton('copy', lt('Copy {label}', { label }), b => copyText(value, b)));
          return box;
        };
        const nodes = [line(lt('Universe ID'), universeId)];
        if (s.placeId) nodes.push(line(lt('Place ID'), s.placeId));
        last.after(...nodes);
      }
      if (s.placeId && !document.querySelector('.routility-cr-servers')) {
        const view = [...document.querySelectorAll('button, a')].find(e => e.textContent.trim() === 'View on Roblox');
        const cell = view && view.parentElement;
        if (cell) {
          const copy = cell.cloneNode(false);
          copy.classList.add('routility-injected', 'routility-cr-servers');
          const a = el('a', view.className);
          a.href = `https://www.roblox.com/games/${s.placeId}#!/game-instances`;
          a.target = '_blank';
          a.rel = 'noopener';
          const label = view.querySelector('span')?.cloneNode(false) || el('span');
          label.textContent = lt('Servers');
          a.appendChild(label);
          copy.appendChild(a);
          cell.after(copy);
        }
      }
    };
    return s;
  }

  function devItemsPage() {
    const s = {};
    s.run = () => {
      for (const btn of document.querySelectorAll('tr.foundation-web-table-row button[aria-label^="Asset ID:"]')) {
        const cell = btn.parentElement;
        if (!cell || cell.querySelector('.routility-cr-actions')) continue;
        const id = btn.textContent.trim();
        if (!/^\d+$/.test(id)) continue;
        const row = cell.closest('tr');
        const name = row.querySelector('.text-truncate-split, .text-no-wrap')?.textContent.trim() || '';
        const tab = new URLSearchParams(location.search).get('activeTab') || '';
        const box = el('span', 'routility-injected routility-cr-actions');
        box.appendChild(iconButton('copy', lt('Copy {label}', { label: 'rbxassetid://' + id }), b => copyText('rbxassetid://' + id, b)));
        if (/Model|Package|Plugin|Animation/i.test(tab)) box.appendChild(iconButton('explorer', lt('Explorer'), () => window.RoUtilityExplorer.openAsset({ itemId: id, name, focusFlag: true })));
        box.appendChild(iconButton('download', lt('Download'), b => download(id, name, b)));
        box.appendChild(iconButton('store', lt('Open in Store'), () => window.open(`https://create.roblox.com/store/asset/${id}`, '_blank', 'noopener')));
        cell.appendChild(box);
      }
    };
    return s;
  }

  const USD = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function devexDate(iso) {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function devexStatus(s) {
    if (/complete/i.test(s)) return lt('Completed');
    if (/reject|declin|fail|deni/i.test(s)) return lt('Declined');
    if (/cancel/i.test(s)) return lt('Cancelled');
    if (/pend|progress|submit|review|process/i.test(s)) return lt('Pending');
    return String(s || '').replace(/([a-z])([A-Z])/g, '$1 $2');
  }

  function devexPage() {
    const s = { data: null, asked: false };
    const get = (url) => fetch(url, { credentials: 'include' }).then(r => (r.ok ? r.json() : null)).catch(() => null);
    const robuxIcon = () => {
      const svg = document.querySelector('[data-testid="devex-cash-out-box"] [class*="robuxAmount"] > svg');
      const icon = svg ? svg.cloneNode(true) : el('span');
      icon.classList.add('routility-cr-dx-icon');
      return icon;
    };
    const row = (label, robux, usd, cls) => {
      const r = el('div', 'routility-cr-dx-row' + (cls ? ' ' + cls : ''));
      r.appendChild(el('span', 'routility-cr-dx-label', label));
      const mid = el('span', 'routility-cr-dx-robux');
      if (robux !== null) mid.append(robuxIcon(), document.createTextNode(formatNumber(robux)));
      r.append(mid, el('span', 'routility-cr-dx-usd', usd));
      return r;
    };
    const plain = (label, value) => {
      const r = el('div', 'routility-cr-dx-row routility-cr-dx-plain');
      const v = el('span', 'routility-cr-dx-usd');
      v.append(...[].concat(value));
      r.append(el('span', 'routility-cr-dx-label', label), v);
      return r;
    };
    const paint = (card) => {
      const { fiat, eligible, info } = s.data;
      card.textContent = '';
      card.dataset.done = '1';
      const head = el('div', 'routility-cr-dx-head');
      head.appendChild(el('span', 'routility-cr-title', lt('DevEx Breakdown')));
      const at = (fiat && fiat.lastProcessedTimestamp) || (eligible && eligible.updatedUtc);
      if (at) head.appendChild(el('span', 'routility-cr-sub', lt('Updated {date}', { date: devexDate(at) })));
      card.appendChild(head);
      if (info && info.isDevExSuspended) {
        const end = info.devExSuspensionEndTimeUtc ? devexDate(info.devExSuspensionEndTimeUtc) : '';
        card.appendChild(el('div', 'routility-cr-dx-warn', end ? lt('DevEx is suspended until {date}.', { date: end }) : lt('DevEx is suspended.')));
      } else if (info && info.isAtRiskOfSuspension) {
        card.appendChild(el('div', 'routility-cr-dx-warn', lt('Your account is at risk of a DevEx suspension.')));
      }
      const oldRate = Number(fiat && fiat.robuxAt35ToUsdRate) || 0.0035;
      const newRate = Number(fiat && fiat.robuxAt38ToUsdRate) || Number(info && info.conversionPercent) || 0.0038;
      const o18Rate = Number(fiat && fiat.effectiveO18ToUsdRate) || 0.0054;
      const hasTotal = !!eligible && eligible.eligibleRobux != null;
      const total = Math.max(0, Number(eligible && eligible.eligibleRobux) || 0);
      const mark = Math.max(0, Number(fiat && fiat.robuxAt35WatermarkRobux) || 0);
      const older = Math.min(total, mark);
      const newer = total - older;
      const rate = (n) => '$' + String(n);
      const grid = el('div', 'routility-cr-dx-grid');
      if (hasTotal && fiat) {
        if (older > 0) grid.appendChild(row(lt('Robux at {rate}', { rate: rate(oldRate) }), older, USD.format(older * oldRate)));
        if (newer > 0 || !older) grid.appendChild(row(lt('Robux at {rate}', { rate: rate(newRate) }), newer, USD.format(newer * newRate)));
        const o18 = Number(fiat && fiat.effectiveO18Robux) || 0;
        if (fiat && fiat.shouldDisplayEffectiveO18Robux && o18 > 0) grid.appendChild(row(lt('From 18+ experiences at {rate}', { rate: rate(o18Rate) }), o18, USD.format(o18 * o18Rate)));
        grid.appendChild(row(lt('Total'), total, USD.format(older * oldRate + newer * newRate), 'routility-cr-dx-total'));
      } else if (hasTotal) grid.appendChild(row(lt('Total'), total, '', 'routility-cr-dx-total'));
      else card.appendChild(el('div', 'routility-cr-sub', lt('Couldn’t load your eligible Robux. Refresh the page to try again.')));
      if (info && info.lastImbursementSubmissionDate) {
        const status = info.lastImbursementStatus || '';
        const tone = /complete/i.test(status) ? 'ok' : /reject|declin|fail|deni|cancel/i.test(status) ? 'high' : 'medium';
        const value = [document.createTextNode(devexDate(info.lastImbursementSubmissionDate))];
        if (status) value.push(chip(devexStatus(status), tone));
        grid.appendChild(plain(lt('Last cash-out'), value));
        const last = new Date(info.lastImbursementSubmissionDate);
        const now = new Date();
        if (/complete/i.test(status) && last.getUTCFullYear() === now.getUTCFullYear() && last.getUTCMonth() === now.getUTCMonth()) {
          grid.appendChild(plain(lt('Next cash-out'), document.createTextNode(devexDate(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 12)).toISOString()))));
        }
      }
      card.appendChild(grid);
      if (hasTotal && mark > older) card.appendChild(el('div', 'routility-cr-sub routility-cr-dx-note', lt('{robux} more Robux cash out at {old} before you get {new}.', { robux: formatNumber(mark - older), old: rate(oldRate), new: rate(newRate) })));
    };
    s.run = () => {
      const box = document.querySelector('[data-testid="devex-cash-out-box"]');
      const host = box && box.closest('[class*="cashOutBoxContainer"]');
      if (!host || s.failed) return;
      let card = document.querySelector('.routility-cr-devex');
      if (!card) {
        card = scanCard();
        card.classList.add('routility-cr-devex');
        host.appendChild(card);
      } else if (card.parentElement !== host) host.appendChild(card);
      if (s.data && !card.dataset.done) paint(card);
      if (s.asked) return;
      s.asked = true;
      Promise.all([get('https://billing.roblox.com/v1/estimated-fiat'), get('https://apis.roblox.com/creator-devex-data-service/v1/devexEligibleRobux'), get('https://economy.roblox.com/v1/developer-exchange/info')]).then(([fiat, eligible, info]) => {
        if (page !== s) return;
        s.data = { fiat, eligible, info };
        const now = document.querySelector('.routility-cr-devex');
        if (!fiat && !eligible && !info) { s.failed = true; now?.remove(); return; }
        if (now) paint(now);
      });
    };
    return s;
  }

  function usdPass() {
    if (!settings.createUsd || /\/dashboard\/devex/.test(RoUtilityPath())) return;
    for (const ic of document.querySelectorAll('main .icon-filled-robux, main .icon-regular-robux, [role="main"] .icon-filled-robux, table .icon-filled-robux')) {
      const holder = ic.parentElement;
      if (!holder || holder.dataset.rtUsd === holder.textContent) continue;
      holder.querySelector(':scope > .routility-cr-usd')?.remove();
      const text = holder.textContent.replace(/Robux/g, '');
      const m = text.match(/([+\-−]?)\s*([\d,]+(?:\.\d+)?)\s*([KkMm]?)/);
      if (!m) continue;
      let n = Number(m[2].replace(/,/g, ''));
      if (/k/i.test(m[3])) n *= 1e3;
      if (/m/i.test(m[3])) n *= 1e6;
      if (!(n > 0)) continue;
      const tag = el('span', 'routility-injected routility-cr-usd', '≈ ' + formatUSD(n * robuxRate(settings)));
      holder.appendChild(tag);
      holder.dataset.rtUsd = holder.textContent;
    }
  }

  const SAFETY = [
    ['discoveryBlocked', LT('Hidden from discovery'), LT('Roblox keeps this experience out of Charts, search and recommendations.')],
    ['updatingBlocked', LT('Updates blocked'), LT('New versions of this experience can’t be published right now.')],
    ['universeActivationBlocked', LT('Can’t go public'), LT('This experience can’t be made public right now.')],
    ['purchasingBlocked', LT('Purchases blocked'), LT('Players can’t buy passes or products in this experience right now.')],
    ['publicIndexingBlocked', LT('Hidden from search engines'), LT('Google and other search engines won’t list this experience.')],
    ['userPlaceUploadRestrictions', LT('Uploads restricted'), LT('Roblox limits who can upload to this place.')],
    ['userPlayabilityRestrictions', LT('Play restricted'), LT('Roblox limits who can play this place.')],
  ];
  const rootPlaces = new Map();
  const safetyCache = new Map();

  function restricted(v) {
    if (v === null || v === undefined || v === false || v === '') return false;
    if (typeof v === 'string') return !/^(unrestricted|none|false)$/i.test(v);
    if (typeof v === 'object') return Object.values(v).some(restricted);
    return true;
  }

  async function placeFor(ids) {
    const missing = ids.filter(id => !rootPlaces.has(id));
    if (missing.length) {
      for (const id of missing) rootPlaces.set(id, null);
      try {
        const res = await fetch(`https://games.roblox.com/v1/games?universeIds=${missing.join(',')}`, { credentials: 'include' });
        const d = res.ok ? await res.json() : null;
        for (const g of (d && d.data) || []) rootPlaces.set(String(g.id), g.rootPlaceId ? String(g.rootPlaceId) : null);
      } catch {}
      const still = missing.filter(id => !rootPlaces.get(id));
      for (let i = 0; i < still.length; i += 50) {
        try {
          const res = await fetch(`https://develop.roblox.com/v1/universes/multiget?${still.slice(i, i + 50).map(id => 'ids=' + id).join('&')}`, { credentials: 'include' });
          const d = res.ok ? await res.json() : null;
          for (const u of (d && d.data) || []) if (u.rootPlaceId) rootPlaces.set(String(u.id), String(u.rootPlaceId));
        } catch {}
      }
    }
    return ids.map(id => rootPlaces.get(id));
  }

  function safety(placeId) {
    if (!safetyCache.has(placeId)) {
      safetyCache.set(placeId, fetch(`https://apis.roblox.com/content-safety/v1/places/${placeId}/safety-status`, { credentials: 'include' })
        .then(r => (r.ok ? r.json() : null)).then(d => (d && d.placeSafetyStatus) || null).catch(() => null));
    }
    return safetyCache.get(placeId);
  }

  let safetyBusy = false;

  async function safetyPass() {
    if (safetyBusy) return;
    const links = [...document.querySelectorAll('a[href*="/dashboard/creations/experiences/"]')].filter(a => !a.dataset.rtSafety && a.querySelector('.foundation-web-badge'));
    if (!links.length) return;
    safetyBusy = true;
    try {
      const ids = links.map(a => (a.getAttribute('href').match(/experiences\/(\d+)/) || [])[1]).map(String);
      const places = await placeFor(ids.filter(Boolean));
      const byId = new Map(ids.filter(Boolean).map((id, i) => [id, places[i]]));
      await Promise.all(links.map(async (a, i) => {
        const place = byId.get(ids[i]);
        if (!place) return;
        const st = await safety(place);
        a.dataset.rtSafety = '1';
        const hits = st ? SAFETY.filter(([key]) => restricted(st[key])) : [];
        if (!hits.length || a.querySelector('.routility-cr-safety')) return;
        const slot = a.querySelector('.foundation-web-badge').parentElement;
        const row = el('span', 'routility-injected routility-cr-safety');
        for (const [, label, tip] of hits) {
          const badge = el('div', 'foundation-web-badge flex items-center select-none radius-circle height-600 width-[fit-content] padding-x-small stroke-none routility-cr-safety-badge');
          badge.appendChild(el('span', 'text-no-wrap text-truncate-split text-label-small padding-y-xsmall', lt(label)));
          badge.dataset.rtTip = lt(tip);
          row.appendChild(badge);
        }
        slot.after(row);
      }));
    } finally {
      safetyBusy = false;
    }
  }

  let csrf = '';

  async function postJson(url, body) {
    for (let i = 0; i < 2; i++) {
      try {
        const res = await fetch(url, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json', ...(csrf ? { 'x-csrf-token': csrf } : {}) }, body: JSON.stringify(body) });
        const token = res.status === 403 && res.headers.get('x-csrf-token');
        if (token) { csrf = token; continue; }
        return res.ok ? await res.json() : null;
      } catch {
        return null;
      }
    }
    return null;
  }

  function ago(iso) {
    const days = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86400000));
    if (days < 1) return lt('today');
    if (days < 30) return ltn(days, '{n} day ago', '{n} days ago');
    if (days < 365) { const m = Math.max(1, Math.floor(days / 30.44)); return ltn(m, '{n} month ago', '{n} months ago'); }
    const y = Math.max(1, Math.floor(days / 365.25));
    return ltn(y, '{n} year ago', '{n} years ago');
  }

  const selectCache = new Map();
  let selectBusy = false;

  function selectLine(e) {
    const line = el('span', 'routility-injected routility-cr-select');
    const bar = el('span', 'routility-cr-select-bar');
    const fill = el('span', 'routility-cr-select-fill');
    bar.appendChild(fill);
    const text = el('span', 'routility-cr-select-text');
    const when = e.engagedPlayersUpdatedAt ? new Date(e.engagedPlayersUpdatedAt + (/Z|[+-]\d\d:?\d\d$/.test(e.engagedPlayersUpdatedAt) ? '' : 'Z')).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
    const n = Number(e.engagedPlayersCount) || 0;
    const need = Number(e.thresholdTrigger) || 0;
    if (e.selectStatus === 'Eligible') {
      line.classList.add('routility-cr-select-ok');
      fill.style.width = '100%';
      text.textContent = lt('Kids & Select: Eligible');
      text.dataset.rtTip = lt('Roblox Kids and Select players can find it. It stays eligible while it keeps {reset} highly engaged players. It has {n} right now.', { reset: formatNumber(Number(e.thresholdReset) || 0), n: formatNumber(n) });
    } else if (e.underReview) {
      fill.style.width = '100%';
      text.textContent = lt('Kids & Select: Under review');
      text.dataset.rtTip = lt('Roblox is reviewing it for Kids and Select players.');
    } else if (need && (e.reasons || []).every(r => r === 'Threshold')) {
      fill.style.width = Math.min(100, Math.round(n / need * 100)) + '%';
      text.textContent = lt('Kids & Select: {n} / {need}', { n: formatNumber(n), need: formatNumber(need) });
      text.dataset.rtTip = lt('{n} highly engaged players in the last {days} days. It needs {need} to reach Roblox Kids and Select players.', { n: formatNumber(n), need: formatNumber(need), days: Number(e.gracePeriodDays) || 60 }) + (when ? ' ' + lt('Updated {date}.', { date: when }) : '');
    } else {
      line.classList.add('routility-cr-select-off');
      text.textContent = lt('Kids & Select: Not eligible');
      text.dataset.rtTip = lt('Roblox says: {reason}', { reason: (e.reasons || []).map(r => String(r).replace(/([a-z])([A-Z])/g, '$1 $2')).join(', ') || e.selectStatus });
    }
    line.append(bar, text);
    return line;
  }

  async function selectPass() {
    if (selectBusy) return;
    const links = [...document.querySelectorAll('a[href*="/dashboard/creations/experiences/"]')].filter(a => !a.dataset.rtSelect && a.querySelector('.foundation-web-badge'));
    if (!links.length) return;
    selectBusy = true;
    try {
      const ids = [...new Set(links.map(a => (a.getAttribute('href').match(/experiences\/(\d+)/) || [])[1]).filter(Boolean))];
      const missing = ids.filter(id => !selectCache.has(id));
      for (let i = 0; i < missing.length; i += 50) {
        const part = missing.slice(i, i + 50);
        const d = await postJson('https://apis.roblox.com/core-content/v1/universe-eligibility/batch', { universeIds: part.map(Number) });
        const all = (d && d.universeEligibilities) || {};
        for (const id of part) selectCache.set(id, all[id] || null);
      }
      for (const a of links) {
        const id = (a.getAttribute('href').match(/experiences\/(\d+)/) || [])[1];
        const e = selectCache.get(id);
        a.dataset.rtSelect = '1';
        if (!e || a.querySelector('.routility-cr-select')) continue;
        (a.querySelector('[class*="itemCardInfoContainer"]') || a).appendChild(selectLine(e));
      }
    } finally {
      selectBusy = false;
    }
  }

  const storeInfo = new Map();
  let storeBusy = false;

  async function storeCardsPass() {
    if (storeBusy) return;
    const names = [...document.querySelectorAll('a[data-testid="PLAYWRIGHT_assetNameLink"]')].filter(a => !a.dataset.rtDates);
    if (!names.length) return;
    storeBusy = true;
    try {
      const idOf = a => (a.getAttribute('href').match(/\/store\/asset\/(\d+)/) || [])[1];
      const missing = [...new Set(names.map(idOf).filter(id => id && !storeInfo.has(id)))];
      for (let i = 0; i < missing.length; i += 50) {
        const part = missing.slice(i, i + 50);
        for (const id of part) storeInfo.set(id, null);
        try {
          const res = await fetch(`https://apis.roblox.com/toolbox-service/v1/items/details?assetIds=${part.join(',')}`, { credentials: 'include' });
          const d = res.ok ? await res.json() : null;
          for (const x of (d && d.data) || []) {
            if (!x.asset) continue;
            storeInfo.set(String(x.asset.id), { updated: x.asset.updatedUtc || x.asset.createdUtc, created: x.asset.createdUtc, updater: x.creator && x.creator.type === 2 ? x.creator.latestGroupUpdaterUserName || '' : '' });
          }
        } catch {}
      }
      for (const a of names) {
        const info = storeInfo.get(idOf(a));
        a.dataset.rtDates = '1';
        if (!info || !info.updated || a.parentElement.querySelector('.routility-cr-dates')) continue;
        const line = el('span', 'routility-injected routility-cr-dates', lt('Updated {time}', { time: ago(info.updated) }) + (info.updater ? ' ' + lt('by @{name}', { name: info.updater }) : ''));
        const stamp = d => new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
        line.dataset.rtTip = lt('Updated {date}', { date: stamp(info.updated) }) + (info.created ? '\n' + lt('Created {date}', { date: stamp(info.created) }) : '');
        a.after(line);
      }
    } finally {
      storeBusy = false;
    }
  }

  const TIER_NEEDS = { ModerationStatusOk: LT('Account in good standing'), IdVerified: LT('ID verified'), AgeEstimationVerified: LT('Age checked'), Has2SVEnabled: LT('2-Step Verification on') };
  const TIER_NAMES = { Private: LT('Private'), Trusted: LT('Trusted'), Everyone: LT('Everyone') };
  let tierJob = null;

  async function tierPass() {
    const create = [...document.querySelectorAll('a, button')].find(b => /^Create Experience$/.test(b.textContent.trim()));
    if (!create || document.querySelector('.routility-cr-tier')) return;
    if (!tierJob) {
      tierJob = (async () => {
        try {
          const me = await fetch('https://users.roblox.com/v1/users/authenticated', { credentials: 'include' }).then(r => (r.ok ? r.json() : null));
          if (!me || !me.id) return null;
          const r = await fetch(`https://apis.roblox.com/core-content/v2/user/${me.id}/publish-permissions`, { credentials: 'include' });
          return r.ok ? await r.json() : null;
        } catch {
          return null;
        }
      })();
    }
    const d = await tierJob;
    if (!d || !d.currentTier || !create.isConnected || document.querySelector('.routility-cr-tier')) return;
    const order = d.tierOrder || ['Private', 'Trusted', 'Everyone'];
    const top = order[order.length - 1];
    const done = [];
    const todo = [];
    for (const q of d.requirements || []) {
      if (!q.isEnabled || !TIER_NEEDS[q.id]) continue;
      const needed = (q.tierRequirements || []).some(t => t.tier === top && t.isRequired);
      if (q.isCompleted) done.push(lt(TIER_NEEDS[q.id]));
      else if (needed) todo.push(lt(TIER_NEEDS[q.id]));
    }
    const badge = el('span', 'routility-injected routility-cr-tier' + (d.currentTier === top ? ' routility-cr-tier-top' : ''));
    badge.append(el('span', 'routility-cr-tier-dot'), el('span', null, lt('Publishing: {tier}', { tier: TIER_NAMES[d.currentTier] ? lt(TIER_NAMES[d.currentTier]) : d.currentTier })));
    badge.dataset.rtTip = [lt('Who your experiences can be opened up to: Private, Trusted or Everyone.'), done.length ? lt('Done: {list}', { list: done.join(', ') }) : '', todo.length ? lt('To reach Everyone: {list}', { list: todo.join(', ') }) : ''].filter(Boolean).join('\n');
    const host = create.parentElement;
    host.classList.add('routility-cr-tier-host');
    create.after(badge);
  }

  function route() {
    const url = location.href;
    if (url !== lastUrl) {
      lastUrl = url;
      document.querySelectorAll('.routility-cr-card, .routility-cr-explorer, .routility-cr-ids, .routility-cr-servers, .routility-cr-version').forEach(n => n.remove());
      document.querySelectorAll('.routility-cr-hidden').forEach(n => n.classList.remove('routility-cr-hidden'));
      const path = RoUtilityPath();
      let m;
      if ((settings.createScanner || settings.createVersion) && (m = path.match(/^\/store\/asset\/(\d+)/))) page = storePage(m[1]);
      else if (settings.createIds && (m = path.match(/^\/dashboard\/creations\/experiences\/(\d+)\/overview/))) page = experiencePage(m[1]);
      else if (settings.createDevItems && /^\/dashboard\/creations\/?$/.test(path)) page = devItemsPage();
      else if (settings.createDevex && /^\/dashboard\/devex\/?$/.test(path)) page = devexPage();
      else page = null;
    }
    if (page) page.run();
    usdPass();
    const creations = /^\/dashboard\/creations\/?$/.test(RoUtilityPath());
    if (settings.createSafety && creations) safetyPass();
    if (settings.createSelect && creations) selectPass();
    if (settings.createTier && creations) tierPass();
    if (settings.createStoreDates && /^\/store(\/|$)/.test(RoUtilityPath()) && !/^\/store\/asset\//.test(RoUtilityPath())) storeCardsPass();
  }

  chrome.storage.local.get('routilitySettings', (st) => {
    Object.assign(settings, st.routilitySettings || {});
    const tick = onFrame(route);
    new MutationObserver(tick).observe(document.documentElement, { childList: true, subtree: true });
    setInterval(() => { if (location.href !== lastUrl) tick(); }, 400);
    tick();
  });
})();

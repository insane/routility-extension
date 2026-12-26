(function () {
  'use strict';

  const CARD = '.trade-item-card, .trade-inventory-card, .trade-request-item';

  function copyOf(card) {
    const key = Object.keys(card).find(k => k.startsWith('__reactFiber'));
    let f = key ? card[key] : null;
    for (let i = 0; f && i < 6; i++, f = f.return) {
      const p = f.memoizedProps || {};
      if (p.item && p.item.collectibleItemInstanceId) return { item: p.item, owner: p.item.userId || p.userId || p.user?.id };
      if (p.offer && Array.isArray(p.offer.items)) {
        const list = card.closest('ul');
        const cards = list ? [...list.querySelectorAll(':scope > li.trade-item-card')] : [];
        const item = p.offer.items[cards.indexOf(card.closest('li.trade-item-card'))];
        return item ? { item, owner: p.offer.user?.id } : null;
      }
    }
    return null;
  }

  function tradeOf(card) {
    const key = Object.keys(card).find(k => k.startsWith('__reactFiber'));
    let f = key ? card[key] : null;
    for (let i = 0; f && i < 14; i++, f = f.return) {
      const t = f.memoizedProps && f.memoizedProps.trade;
      if (t && t.participantAOffer && t.participantBOffer) return t;
    }
    return null;
  }

  function holders(card, owner) {
    const t = tradeOf(card);
    if (!t || /^(open|inbound|outbound)$/i.test(t.status || '')) return { ids: [owner], exact: false };
    const other = [t.participantAOffer, t.participantBOffer].map(o => o.user?.id).find(id => Number(id) > 0 && String(id) !== String(owner));
    const ids = /^completed$/i.test(t.status || '') ? [other, owner] : [owner, other];
    return { ids: ids.filter(id => Number(id) > 0), exact: true };
  }

  function rowTrade(row) {
    const at = Object.keys(row).find(k => k.startsWith('__reactFiber'));
    const own = at ? row[at] : null;
    for (const f of [own, own && own.return]) {
      const t = f && f.memoizedProps && f.memoizedProps.trade;
      if (!t || typeof t !== 'object') continue;
      const safe = Number.isSafeInteger(t.id) ? String(t.id) : /^\d+$/.test(typeof t.id === 'string' ? t.id : '') ? t.id : '';
      const key = /^\d+$/.test(String(f.key ?? '')) ? String(f.key) : '';
      if (key && safe && key !== safe) return null;
      const id = key || safe;
      if (!id) return null;
      const u = t.user || {};
      return { id, names: [u.displayName, u.name].filter(Boolean), created: t.created, expiration: t.expiration, active: !!t.isActive };
    }
    return null;
  }

  function pickedItems(offer) {
    const count = offer.querySelectorAll('.trade-request-item .item-name').length;
    const key = Object.keys(offer).find(k => k.startsWith('__reactFiber'));
    for (let f = key ? offer[key] : null, i = 0; f && i < 4; i++, f = f.return) {
      for (const side of [f, f.alternate]) {
        const items = side?.memoizedProps?.offer?.items;
        if (Array.isArray(items) && items.length === count) return items;
      }
    }
    return [];
  }

  document.addEventListener('routility-offer-serials', () => {
    for (const offer of document.querySelectorAll('.trade-request-window-offer')) {
      offer.dataset.rtSerials = JSON.stringify(pickedItems(offer).filter(i => i && i.serialNumber != null).map(i => [i.serialNumber, i.itemName || '']));
    }
  });

  document.addEventListener('routility-trade-rows', (e) => {
    const rows = e.target instanceof HTMLElement ? [e.target] : document.querySelectorAll('.trade-row');
    for (const row of rows) {
      const t = rowTrade(row);
      if (t) row.dataset.rtTrade = JSON.stringify(t);
      else delete row.dataset.rtTrade;
    }
  }, true);

  document.addEventListener('mouseover', (e) => {
    const card = e.target && e.target.closest ? e.target.closest(CARD) : null;
    if (!card) return;
    const li = card.closest('li.trade-item-card') || card;
    const hit = copyOf(card);
    if (!hit || !hit.item.collectibleItemInstanceId || hit.item.itemTarget?.itemType !== 'Asset' || !(Number(hit.owner) > 0)) {
      delete li.dataset.rtInst;
      return;
    }
    li.dataset.rtInst = hit.item.collectibleItemInstanceId;
    const now = holders(card, hit.owner);
    li.dataset.rtOwner = now.ids.join(',');
    if (now.exact) li.dataset.rtExact = '1';
    else delete li.dataset.rtExact;
    li.dataset.rtAsset = String(hit.item.itemTarget.targetId);
  }, true);
})();

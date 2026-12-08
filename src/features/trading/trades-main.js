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
    li.dataset.rtOwner = String(hit.owner);
    li.dataset.rtAsset = String(hit.item.itemTarget.targetId);
  }, true);

  window.addEventListener('message', (e) => {
    const d = e.data;
    if (e.source !== window || !d || d.type !== 'routility-challenge') return;
    const reply = (extra) => window.postMessage(Object.assign({ type: 'routility-challenge-done', ask: d.ask }, extra), location.origin);
    const svc = window.Roblox && window.Roblox.AccountIntegrityChallengeService;
    if (!svc || !svc.Generic || !svc.Generic.interceptChallenge) return reply({ fail: true });
    svc.Generic.interceptChallenge({
      retryRequest: (id, meta) => ({ id, meta }),
      containerId: 'generic-challenge-container',
      challengeId: d.id,
      challengeTypeRaw: d.kind,
      challengeMetadataJsonBase64: d.meta,
    }).then((r) => reply(r && r.id && r.meta ? { id: r.id, meta: r.meta } : { fail: true }), () => reply({ fail: true }));
  });
})();

(function () {
  'use strict';

  const UI = window.RoUtilityUI;
  const { formatNumber } = UI;
  const { lt } = window.RoUtilityI18n;
  let on = true;
  let pass = null;
  let asking = false;

  chrome.storage.local.get('routilitySettings', s => { on = (s.routilitySettings || {}).sellConfirm !== false; });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.routilitySettings) on = (changes.routilitySettings.newValue || {}).sellConfirm !== false;
  });

  const say = (text, vars) => lt(text, vars).replace(/R\$ /g, 'R$\u00a0');
  const robux = n => Number((n?.textContent || '').replace(/[^\d]/g, '')) || 0;

  function versus(price, other, name) {
    const pct = Math.round(Math.abs(price - other) / other * 100);
    const vars = { pct: formatNumber(pct), name, n: formatNumber(other) };
    if (!pct) return say('That’s the same as its {name} of R$ {n}.', vars);
    return price < other ? say('That’s {pct}% below its {name} of R$ {n}.', vars) : say('That’s {pct}% above its {name} of R$ {n}.', vars);
  }

  async function valueOf() {
    const id = (location.pathname.match(/\/catalog\/(\d+)/) || [])[1];
    if (!id || !UI.shows('ItemPage').value) return 0;
    const found = await Promise.race([UI.prices(['id:' + id]).catch(() => []), new Promise(r => setTimeout(r, 900))]);
    return UI.itemValue(found && found[0]);
  }

  async function ask(btn, dialog, price) {
    const name = document.querySelector('.item-details-info-header h1, #item-container h1')?.textContent.trim() || lt('This item');
    const earn = robux([...dialog.querySelectorAll('#sell-content-wrapper .text-robux')].pop());
    const rap = robux(dialog.querySelector('.item-info-container .text-robux'));
    const value = await valueOf();
    const cost = formatNumber(price);
    const lines = [];
    if (earn > 0 && earn < price) lines.push(say('You’d get R$ {n} after Roblox’s fee.', { n: formatNumber(earn) }));
    if (rap > 0) lines.push(versus(price, rap, 'RAP'));
    if (value > 0) lines.push(versus(price, value, lt('Value')));
    const ok = await UI.confirmDialog({
      steps: [
        { title: say('Sell {name} for R$ {price}?', { name, price: cost }), text: lines.join(' '), confirm: lt('Yes, Continue') },
        { title: lt('Last Check'), text: say('Someone can buy it for R$ {price} the moment it’s listed, and a sale can’t be undone.', { price: cost }), confirm: say('Sell for R$ {price}', { price: cost }) },
      ],
    });
    if (!ok || !btn.isConnected || btn.disabled || Number(dialog.querySelector('input.sell-price')?.value) !== price) return;
    pass = btn;
    btn.click();
    pass = null;
  }

  window.addEventListener('click', (e) => {
    const btn = e.target.closest?.('[role="dialog"] .modal-footer button.btn-primary-md');
    if (!on || !btn || btn.disabled || btn === pass) return;
    const dialog = btn.closest('[role="dialog"]');
    const price = Number(dialog.querySelector('.place-on-sale-modal-body input.sell-price')?.value);
    if (!(price > 0)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (asking) return;
    asking = true;
    ask(btn, dialog, price).catch(() => {}).then(() => { asking = false; });
  }, true);

  for (const type of ['pointerdown', 'focusin', 'focusout']) {
    window.addEventListener(type, (e) => {
      const to = type === 'focusout' ? e.relatedTarget : e.target;
      if (to?.closest?.('.routility-confirm-modal') && document.querySelector('.place-on-sale-modal-body')) e.stopImmediatePropagation();
    }, true);
  }
})();

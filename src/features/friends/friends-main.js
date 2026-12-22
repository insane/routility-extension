(function () {
  'use strict';

  const RELOADS = new Set(['FriendshipRequested', 'FriendshipDeclined', 'FriendshipCreated']);
  const onRequests = () => /^#!\/friend-requests\b/.test(location.hash || '');
  const told = new WeakSet();
  const held = new Map();
  let refillUntil = 0;

  function replay() {
    const list = [...held.values()];
    held.clear();
    refillUntil = 0;
    for (const run of list) {
      try { run(); } catch {}
    }
  }

  window.addEventListener('message', (e) => {
    if (e.source !== window || e.origin !== location.origin || !e.data || e.data.type !== 'routility-friend-refill' || !onRequests()) return;
    if (held.size) replay();
    else refillUntil = Date.now() + 10000;
  });
  const fromFriendsPage = () => /-Friends\.js/.test(new Error().stack || '');

  function wrapClient(client) {
    if (!client || client.routilityWrapped || typeof client.Subscribe !== 'function') return client;
    client.routilityWrapped = true;
    const subscribe = client.Subscribe;
    const unsubscribe = client.Unsubscribe;
    const wrapped = new WeakMap();
    client.Subscribe = function (name, handler) {
      if (name !== 'FriendshipNotifications' || typeof handler !== 'function' || !fromFriendsPage()) return subscribe.apply(this, arguments);
      const own = function (event) {
        if (onRequests() && event && RELOADS.has(event.Type)) {
          if (event.Type === 'FriendshipRequested' && !told.has(event)) {
            told.add(event);
            window.postMessage({ type: 'routility-friend-request' }, location.origin);
          }
          if (event.Type !== 'FriendshipRequested') {
            held.set(own, () => handler.apply(this, arguments));
            if (Date.now() < refillUntil) replay();
          }
          return;
        }
        return handler.apply(this, arguments);
      };
      wrapped.set(handler, own);
      return subscribe.call(this, name, own);
    };
    if (typeof unsubscribe === 'function') {
      client.Unsubscribe = function (name, handler) {
        const own = wrapped.get(handler);
        held.delete(own);
        return own ? unsubscribe.call(this, name, own) : unsubscribe.apply(this, arguments);
      };
    }
    return client;
  }

  const started = Date.now();
  (function watch() {
    const factory = window.Roblox && window.Roblox.RealTime && window.Roblox.RealTime.Factory;
    if (factory && typeof factory.GetClient === 'function') {
      const getClient = factory.GetClient;
      factory.GetClient = function () {
        return wrapClient(getClient.apply(this, arguments));
      };
      return;
    }
    if (Date.now() - started < 30000) setTimeout(watch, 0);
  })();
})();

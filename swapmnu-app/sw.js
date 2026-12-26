/* SwapMNU kill-switch service worker (20261226c-revert): unregister itself,
   clear every cache, and reload open pages so no phone keeps a stale
   app shell. The app no longer registers a service worker. */
"use strict";
self.addEventListener("install", (event) => { event.waitUntil(self.skipWaiting()); });
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    try { const keys = await caches.keys(); await Promise.all(keys.map((k) => caches.delete(k))); } catch (e) {}
    try { await self.registration.unregister(); } catch (e) {}
    try {
      const clients = await self.clients.matchAll({ type: "window" });
      await Promise.all(clients.map((c) => c.navigate(c.url).catch(() => {})));
    } catch (e) {}
  })());
});

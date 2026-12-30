/* SwapMNU service worker (20261227b64extract).
   Safe strategy: HTML/JS/CSS/manifest = network-first (never stale app,
   cache only as offline fallback). Images/fonts/icons = cache-first
   (immutable-ish assets). Supabase/API/auth requests are NEVER cached. */
"use strict";
const VERSION = "swapmnu-v20261230review2";
const ASSET_CACHE = VERSION + "-assets";
const PAGE_CACHE = VERSION + "-pages";
self.addEventListener("install", (event) => { event.waitUntil(self.skipWaiting()); });
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase etc.: network only
  const isAsset = /\.(?:png|jpg|jpeg|webp|svg|woff2|ico)$/.test(url.pathname);
  if (isAsset) {
    event.respondWith((async () => {
      const cache = await caches.open(ASSET_CACHE);
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }
  // Pages/code: network-first so updates land immediately.
  event.respondWith((async () => {
    const cache = await caches.open(PAGE_CACHE);
    try {
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch (e) {
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      throw e;
    }
  })());
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of list) {
      if (new URL(c.url).origin === self.location.origin) {
        await c.focus();
        if ("navigate" in c) { try { await c.navigate("/#notifications"); } catch (e) {} }
        return;
      }
    }
    await self.clients.openWindow("/#notifications");
  })());
});

/* SwapMNU service worker — app shell only. No student data is cached:
   Supabase API/storage responses are cross-origin and never intercepted. */
"use strict";
const CACHE = "swapmnu-app-v3-clean";
const SHELL = [
  "./", "./index.html", "./style.css", "./app.js", "./manifest.webmanifest", "./icon.svg",
  "./img/logo.png",
  "./img/fac-medicine.png", "./img/fac-dentistry.png", "./img/fac-pharmacy.png",
  "./img/fac-engineering.png", "./img/fac-nursing.png", "./img/fac-health-tech.png",
  "./img/fac-economics.png", "./img/fac-arts.png", "./img/fac-physical-therapy.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* Network-first so a new published version always wins; cache is only
     an offline fallback for the shell. */
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && SHELL.some((p) => url.pathname.endsWith(p.replace("./", "/")))) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match("./index.html")))
  );
});

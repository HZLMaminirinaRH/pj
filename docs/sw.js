const CACHE_NAME = "pj-cache-v6";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./devotions.html",
  "./apropos.html",
  "./salon.html",
  "./salon.js",
  "./styles.css",
  "./app.js",
  "./ui.js",
  "./manifest.webmanifest",
  "./assets/logo.png",
  "./assets/bg-mountains.svg",
  "./data/petit_journal_fr.json",
  "./data/pics.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});

const CACHE_NAME = "pj-cache-v19";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./devotions.html",
  "./apropos.html",
  "./salon.html",
  "./styles.css",
  "./app.js",
  "./ui.js",
  "./salon.js",
  "./manifest.webmanifest",
  "./assets/logo.png",
  "./assets/bg-mountains.svg",
  "./data/petit_journal_fr.json",
  "./data/pics.json"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  if (req.url.includes("/data/") || req.url.includes("/assets/")) {
    e.respondWith(
      caches.match(req).then((c) => c || fetch(req).then((res) => {
        const cp = res.clone();
        caches.open(CACHE_NAME).then((ca) => ca.put(req, cp));
        return res;
      }))
    );
    return;
  }
  e.respondWith(
    fetch(req).then((res) => {
      const cp = res.clone();
      caches.open(CACHE_NAME).then((ca) => ca.put(req, cp));
      return res;
    }).catch(() => caches.match(req))
  );
});

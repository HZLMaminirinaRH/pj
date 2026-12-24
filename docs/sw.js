const CACHE_NAME = "pj-core-v23";
const MEDIA_CACHE = "pj-media-v1";
const CORE_ASSETS = [
  "./", "./index.html", "./devotions.html", "./apropos.html", "./contribuer.html", "./salon.html",
  "./styles.css", "./app.js", "./ui.js", "./salon.js", "./manifest.webmanifest",
  "./assets/logo.png", "./assets/bg-mountains.svg",
  "./data/petit_journal_fr.json", "./data/pics.json"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((c) =>
      Promise.allSettled(CORE_ASSETS.map((u) => fetch(u, { cache: "reload" }).then((r) => (r.ok ? c.put(u, r) : null))))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  const keep = new Set([CACHE_NAME, MEDIA_CACHE]);
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => !keep.has(k)).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  const isMedia = req.url.includes("/assets/pics/") || req.url.includes("/data/") || req.url.includes("/assets/");
  if (isMedia) {
    const target = req.url.includes("/assets/pics/") ? MEDIA_CACHE : CACHE_NAME;
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then((c) => c || fetch(req).then((res) => {
        if (res.ok) { const cp = res.clone(); caches.open(target).then((ca) => ca.put(req, cp)); }
        return res;
      }))
    );
    return;
  }
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const cp = res.clone(); caches.open(CACHE_NAME).then((ca) => ca.put(req, cp)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((c) => c || (req.mode === "navigate" ? caches.match("./index.html") : undefined)))
  );
});

const CACHE_NAME = "absensi-mapel-v1";
const OFFLINE_ASSETS = ["./","./index.html","./manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(OFFLINE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const sameOrigin = new URL(req.url).origin === self.location.origin;
  if (!sameOrigin) return;
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).then(res=>{ caches.open(CACHE_NAME).then(c=>c.put(req, res.clone())); return res; }).catch(()=>caches.match("./index.html")));
    return;
  }
  event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(res => { caches.open(CACHE_NAME).then(c=>c.put(req, res.clone())); return res; })));
});
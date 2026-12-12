// sw.js — keeps a copy of the app so it opens without a connection.
// The app's own files: the network is asked first (so a new lesson shows up as soon as it is
// published) and the saved copy is the fallback. Versioned libraries from the CDN never change,
// so their saved copy is used first. Calls to GitHub are never touched.
const CACHE = 'mach-learn-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', (e) => { if (e.data && e.data.cache) e.waitUntil(caches.open(CACHE).then((c) => Promise.all(e.data.cache.map((u) => c.add(u).catch(() => null))))); });
const keep = (req, res) => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; };
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin === location.origin) e.respondWith(fetch(req).then((res) => keep(req, res)).catch(() => caches.match(req, { ignoreSearch: true }).then((m) => m || caches.match('./'))));
  else if (url.hostname === 'cdn.jsdelivr.net') e.respondWith(caches.match(req).then((m) => m || fetch(req).then((res) => keep(req, res))));
});

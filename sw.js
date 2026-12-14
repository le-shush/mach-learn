// sw.js — keeps a copy of the app so it opens without a connection.
// The app's own files: the network is asked first (so a new lesson shows up as soon as it is
// published) and the saved copy is the fallback. Versioned libraries from the CDN never change,
// so their saved copy is used first. Calls to GitHub are never touched.
// An empty answer is never trusted: it is neither saved nor shown when a good copy exists.
const CACHE = 'mach-learn-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
const good = async (res) => !!res && (res.type === 'opaque' || (res.ok && (await res.clone().blob()).size > 0));
const save = (req, res) => caches.open(CACHE).then((c) => c.put(req, res));
self.addEventListener('message', (e) => {
  if (e.data && e.data.cache) e.waitUntil(Promise.all(e.data.cache.map(async (u) => { try { const res = await fetch(u, { cache: 'no-cache' }); if (await good(res)) await save(u, res); } catch (err) { /* skip this one */ } })));
});
async function ownFile(req) {
  let res = null;
  try { res = await fetch(req); } catch (err) { res = null; }
  if (await good(res)) { save(req, res.clone()); return res; }
  const kept = await caches.match(req, { ignoreSearch: true });
  if (kept) return kept;
  if (req.mode === 'navigate') { const home = await caches.match('./'); if (home) return home; }
  return res || Response.error();
}
async function library(req) {
  const kept = await caches.match(req);
  if (kept) return kept;
  const res = await fetch(req);
  if (await good(res)) save(req, res.clone());
  return res;
}
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin === location.origin) e.respondWith(ownFile(req));
  else if (url.hostname === 'cdn.jsdelivr.net') e.respondWith(library(req));
});

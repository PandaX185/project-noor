// Nour's service worker. Pages: network first, so lessons are always fresh online, with the saved copy as the fallback.
// Files that never change (they have a hash in the name, or are fonts): cache first.
// Installing the site as an app needs a worker. Pages you have opened stay available if the connection drops.
const LIVE = 'nour-live-v3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== LIVE) await caches.delete(k);
  await self.clients.claim();
})()));
const keep = async (req, res) => { if (res.ok && res.type === 'basic') (await caches.open(LIVE)).put(req, res.clone()); return res; };
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  // Only files with a hash in their name (or fonts and icons) can never change, so only those are cache first.
  const fixed = /\/_astro\/.+\.[A-Za-z0-9_-]{6,}\.[a-z0-9]+$/.test(u.pathname) || /\.(woff2?|ttf)$/.test(u.pathname);
  if (!fixed) {
    e.respondWith(fetch(r).then((res) => keep(r, res)).catch(async () => (await caches.match(r, { ignoreSearch: true })) || (await caches.match(self.registration.scope)) || Response.error()));
  } else {
    e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => keep(r, res))));
  }
});

// Offline support. Network-first so new versions show up right away;
// the cache is only used when you're offline.
const CACHE = 'summit-v14';
const CORE = ['./', 'index.html', 'css/style.css', 'js/quotes.js', 'js/app.js', 'manifest.webmanifest', 'images/icons/icon.svg', 'images/icons/icon-192.png'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== self.location.origin && !fonts) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // Revalidate with the server so updates show up. A navigation request can't be re-used with
      // options, so build a fresh request from its URL.
      const res = await fetch(fonts ? req : new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }));
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch {
      const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
      if (hit) return hit;
      if (req.mode === 'navigate') return (await cache.match('index.html')) || Response.error();
      return Response.error();
    }
  })());
});

// Clicking a reminder brings Summit to the front and opens the task.
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const id = e.notification.data && e.notification.data.id;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const client = all[0];
    if (client) {
      await client.focus();
      if (id) client.postMessage({ open: id });
    } else {
      await self.clients.openWindow('./#today');
    }
  })());
});

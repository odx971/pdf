// Tax calculator service worker: opens offline after the first visit
const C = 'tax-calc-v2';
const FILES = ['./', 'index.html', 'manifest.json', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
// Only clears this calculator's own old caches, never the PDF Toolbox ones
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tax-calc-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    // network first so updates show up, cached copy when offline
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(C).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok && req.url.startsWith(self.location.origin)) { const copy = res.clone(); caches.open(C).then(c => c.put(req, copy)); }
    return res;
  })));
});

/* Service worker Data Gardu: supaya bisa diinstal sebagai aplikasi dan tetap terbuka tanpa sinyal.
   Halaman selalu diambil dari internet dulu (versi terbaru), cadangan dari HP bila offline.
   Permintaan ke Apps Script / Drive / peta tidak disentuh. */
const CACHE = 'datagardu-v1';
const INTI = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(INTI)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const salin = res.clone(); caches.open(CACHE).then(c => c.put(r.mode === 'navigate' ? './index.html' : r, salin)); }
    return res;
  }).catch(() => caches.match(r.mode === 'navigate' ? './index.html' : r, { ignoreSearch: true })));
});

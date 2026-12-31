/* Service worker Data Gardu: supaya bisa diinstal sebagai aplikasi dan tetap terbuka tanpa sinyal.
   Halaman selalu diambil dari internet dulu (versi terbaru, tidak memakai salinan lama di cache browser),
   cadangan dari HP bila offline. Dashboard dan Inspeksi disimpan terpisah.
   Permintaan ke Apps Script / Drive / peta tidak disentuh. */
const CACHE = 'datagardu-v5';
const INTI = ['./', './index.html', './inspeksi.html', './kinerja.html', './manifest.webmanifest', './manifest-kinerja.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/kinerja-icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(INTI).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const halaman = r.mode === 'navigate' || /\.html$|\/$/.test(u.pathname);
  // kunci cache = alamat tanpa ?parameter (inspeksi.html tidak menimpa index.html)
  const kunci = u.origin + (u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname);
  // halaman: minta ulang ke server (bukan salinan cache browser); request navigate tidak boleh diberi opsi, jadi pakai alamatnya
  e.respondWith((halaman ? fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(r)).then(res => {
    if (res.ok) { const salin = res.clone(); caches.open(CACHE).then(c => c.put(kunci, salin)); }
    return res;
  }).catch(() => caches.match(kunci).then(m => m || caches.match(r, { ignoreSearch: true })).then(m => m || caches.match('./index.html'))));
});

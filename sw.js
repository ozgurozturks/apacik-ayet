const CACHE_NAME = 'apacik-ayet-v38';
const assets = ['./index.html', './manifest.json', './icon.png', './logo.png', './ortaklar.json', './destek.json', './vue.js', './stil.css', './sayfalar.json', './en.js', './bayrak-tr.svg', './bayrak-gb.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(assets)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('apacik-ayet-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Dışarıdan gelen yazı tipi/simge dosyaları değişmez: önbellekte varsa oradan ver
const SABIT = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'];
// Kendi dosyalarımız ve sure verisi: önce internet (güncellemeler hemen görünsün), yoksa önbellek
const VERI = 'apacikkuran.com';
const DIS = 'apacik-dis'; // sürüm değişince silinmesin diye ayrı ad

const sakla = (ad, istek, res) => {
  if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(ad).then((c) => c.put(istek, copy)); }
  return res;
};

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (SABIT.includes(u.hostname)) {
    e.respondWith(caches.match(e.request).then((c) => c || fetch(e.request).then((res) => sakla(DIS, e.request, res))));
    return;
  }
  if (u.origin !== location.origin && u.hostname !== VERI) return; // ses dosyaları vb. önbelleğe alınmaz
  const ad = u.origin === location.origin ? CACHE_NAME : DIS;
  e.respondWith(fetch(e.request).then((res) => sakla(ad, e.request, res)).catch(() => caches.match(e.request)));
});

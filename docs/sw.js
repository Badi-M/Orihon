// Önce ağ, olmazsa önbellek: Pages'te hep son sürüm açılır, internet yoksa da çalışır.
const C = 'orihon';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'kana.js', 'art.js', 'games.js', 'alphabet.js', 'origami.js', 'app.js', 'kaymak.png', 'aki.png', 'aki-saskin.webp', 'kaymak-yakin.jpg', 'kaymak-origami.png', 'icon.svg', 'manifest.json'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});

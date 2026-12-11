const CACHE = 'kebun-ajaib-v1';
const FILES = ['./', 'index.html', 'style.css', 'game.js', 'manifest.json', 'assets/overworld.png', 'assets/character.png', 'assets/objects.png', 'assets/crops.png', 'assets/extra.png', 'assets/npc.png', 'icons/icon-192.png', 'icons/icon.svg'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {})); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const isPage = req.mode === 'navigate' || req.url.endsWith('.html');
  e.respondWith(fetch(isPage ? new Request(req, { cache: 'no-store' }) : req).then(res => {
    if (res.ok && new URL(req.url).origin === location.origin) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return res;
  }).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
});

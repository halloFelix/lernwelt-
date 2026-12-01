/* Offline-Cache. Bei jeder Änderung an der App die Versionsnummer erhöhen. */
const CACHE = 'lernwelt-v6';
const FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'js/app.js',
  'js/lib.js',
  'js/animals.js',
  'js/games/shapes.js',
  'js/games/colors.js',
  'js/games/count.js',
  'js/games/compare.js',
  'js/games/sounds.js',
  'js/games/letters.js',
  'js/games/memory.js',
  'js/games/pattern.js',
  'js/games/shopping.js',
  'js/games/treasure.js',
  'js/games/puzzle.js',
  'js/games/balloons.js',
  'js/games/paint.js',
  'js/games/draw.js',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match('index.html')))
  );
});

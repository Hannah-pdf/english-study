// 오프라인에서도 열리도록 캐시. 내용을 고치면 VERSION 숫자를 올리세요.
const VERSION = 'v41';
const FILES = ['./', 'index.html', 'styles.css?v=15', 'styles.css?v=16', 'data.js?v=12', 'journey-learning.js?v=1', 'app.js?v=20', '60-days-challenge/index.html', '60-days-challenge/index.html?v=35', 'manifest.webmanifest',
  'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'toeic.js?v=8', 'australia-ready/index.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// 네트워크 우선 → 실패하면 캐시 (업데이트가 바로 반영되도록)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./')))
  );
});

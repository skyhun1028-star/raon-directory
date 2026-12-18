/* 라온성은교회 교적부 서비스 워커
 * - 같은 출처(앱 파일)만 캐시합니다. Supabase·CDN 요청은 건드리지 않습니다.
 * - 네트워크 우선(network-first): 항상 최신 파일을 받고, 오프라인일 때만 캐시를 씁니다.
 * - 화면 파일을 고칠 때는 아래 CACHE 이름의 버전을 올려 주세요.
 */
const CACHE = 'raon-directory-v4';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './config.js',
  './demo-data.js',
  './app.js',
  './manifest.webmanifest',
  './icons/favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './assets/church-welcome.jpg',
  './assets/church-sketch.jpg',
  './assets/church-sanctuary.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/config.js')) {
    // 설정 파일은 캐시에 기다리지 않고 항상 네트워크에서 먼저 가져옵니다.
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});

const CACHE_NAME = 'ruangpas-app-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './layanan.html',
  './cek-lokasi.html',
  './testimoni.html',
  './kontak.html',
  './dasbor.html',
  './css/global.css',
  './css/home.css',
  './css/auth-dashboard.css',
  './js/data.js',
  './js/auth.js',
  './js/main.js',
  './js/desain.js',
  './chat-ai/chat-ai.css',
  './chat-ai/chat-ai-data.js',
  './chat-ai/chat-ai.js',
  './pwa/pwa.css',
  './pwa/pwa.js',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => null)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && event.request.url.startsWith(self.location.origin)) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

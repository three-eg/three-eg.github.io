/* Three · service worker
   شبكة أولًا، والكاش بديل. لو الشبكة رجعت، الصفحة الجديدة هي اللي تظهر.
   لو الـservice worker نفسه فشل أو اتشال، الموقع بيفضل شغال عادي. */

const VERSION = 'three-v41-2026-12-14';
const SHELL = [
  './',
  'index.html',
  'assets-p-app.js',
  'spacetime.html',
  'volt.html',
  'deutsch.html',
  'ask.html',
  'ask-social-p4.html',
  'ask-social-p5.html',
  'ask-social-p6.html',
  'pay.html',
  'demo/index.html','demo/curriculum.js','demo/manifest.webmanifest','demo/teacher.js','demo/quiz.js','demo/vendor/pdf-lib.min.js','demo/bank/index.json','demo/bank/social-p4-t1.json',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'share-card.png',
  'books/social-p4.json',
  'books/social-p5.json',
  'books/social-p6.json'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    // كل ملف لوحده: لو واحد فشل مش بيسقط الباقي
    await Promise.allSettled(SHELL.map(url => cache.add(new Request(url, { cache: 'reload' }))));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') self.skipWaiting();
  if (data.type === 'VERSION') {
    if (event.ports && event.ports[0]) event.ports[0].postMessage({ version: VERSION });
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  event.respondWith(networkFirst(req));
});

async function networkFirst(req) {
  const cache = await caches.open(VERSION);
  try {
    const fresh = await fetch(req, { cache: 'no-store' });
    if (fresh && (fresh.ok || fresh.type === 'opaque')) {
      cache.put(req, fresh.clone()).catch(() => {});
    }
    return fresh;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === 'navigate') {
      const shell = (await cache.match('index.html')) || (await cache.match('./'));
      if (shell) return shell;
    }
    return new Response('أنت أوفلاين والصفحة دي مش محفوظة.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

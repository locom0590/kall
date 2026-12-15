const CACHE = 'yurume-olcumu';
const FILES = ['./', './index.html'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Internet varsa guncel dosyayi al ve sakla; 3 saniyede gelmezse ya da internet yoksa saklanani ver.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  const cached = () => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'));
  const fresh = fetch(e.request).then((r) => {
    if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  });
  const slow = new Promise((resolve) => setTimeout(resolve, 3000)).then(cached);
  e.respondWith(Promise.race([fresh.catch(cached), slow]).then((r) => r || fresh));
});

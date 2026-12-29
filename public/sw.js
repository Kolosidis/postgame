// Makes the app installable and lets it open offline. Bump the name to drop old files.
const CACHE = 'postgame-1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('postgame-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));

async function fromNetwork(request) {
  const res = await fetch(request);
  if (res.ok) (await caches.open(CACHE)).put(request, res.clone());
  return res;
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  // Pages: newest version first, so updates arrive. Built files and the engine never change: cache first.
  e.respondWith(request.mode === 'navigate'
    ? fromNetwork(request).catch(async () => (await caches.match(request, { ignoreSearch: true })) ?? Response.error())
    : caches.match(request).then((hit) => hit ?? fromNetwork(request)));
});

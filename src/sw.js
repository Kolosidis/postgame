// Makes the app installable and lets it open offline. Bump the name to drop old files.
const CACHE = 'postgame-1';

// The build puts the list of built files, FILES, above this line (see vite.config.js). A new version
// of the site has another list, so browsers install this file again and fetch what is new.
const PAGE = new URL('./', location).href;
async function precache() {
  const cache = await caches.open(CACHE);
  const add = async (file, options) => {
    const res = await fetch(file, options);
    if (!res.ok) throw new Error(`${file}: ${res.status}`);
    await cache.put(file, res);
  };
  await Promise.all(FILES.map(async (file) => (await cache.match(file)) ?? add(file)));
  await add(PAGE, { cache: 'no-cache' }); // last, so the saved page never misses its files
}
async function clean() {
  const names = await caches.keys();
  await Promise.all(names.filter((k) => k.startsWith('postgame-') && k !== CACHE).map((k) => caches.delete(k)));
  const cache = await caches.open(CACHE);
  const now = new Set(FILES.map((file) => new URL(file, location).href));
  await Promise.all(
    (await cache.keys()).filter((k) => k.url.includes('/assets/') && !now.has(k.url)).map((k) => cache.delete(k)),
  );
  await self.clients.claim();
}

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(precache());
});
self.addEventListener('activate', (e) => e.waitUntil(clean()));

// Fetches by address: handing on the browser's own page request left a blank page in Chrome
// when the browser had just been started.
async function fromNetwork(e) {
  const res = await fetch(e.request.url);
  if (res.ok) {
    const copy = res.clone();
    e.waitUntil(caches.open(CACHE).then((cache) => cache.put(e.request, copy)));
  }
  return res;
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const { origin, search } = new URL(request.url);
  if (request.method !== 'GET' || origin !== location.origin) return;
  if (search === '?version') return; // Update.jsx asks the site itself
  // Pages: newest version first, so updates arrive. Built files and the engine never change: cache first.
  e.respondWith(
    request.mode === 'navigate'
      ? fetch(request.url, { cache: 'no-cache' }).catch(async () => (await caches.match(PAGE)) ?? Response.error())
      : caches.match(request, { ignoreVary: true }).then((hit) => hit ?? fromNetwork(e)),
  );
});

// Keeps the game on this device, so that it can be installed and played without the internet. No library: this is all of it.
// The newest version always comes first. Only when there is no internet, or it takes too long, the kept one is played.
const KEPT = 'twenty-thousand',
  GAME = '/',
  FILES = [GAME, '/manifest.webmanifest', '/icon.svg', '/favicon.ico', '/icon-192.png'],
  PATIENCE = 2500; // ms

addEventListener('install', (e) => {
  skipWaiting();
  e.waitUntil(caches.open(KEPT).then((c) => c.addAll(FILES)));
});
addEventListener('activate', (e) => e.waitUntil(clients.claim()));

async function newest(request, key) {
  const c = await caches.open(KEPT),
    online = fetch(request).then((r) => {
      if (r.ok && !r.redirected) c.put(key, r.clone());
      return r;
    }),
    kept = await c.match(key);
  if (!kept) return online;
  const late = new Promise((ok) => setTimeout(ok, PATIENCE, kept.clone()));
  return Promise.race([online.catch(() => kept), late]);
}
addEventListener('fetch', (e) => {
  const at = new URL(e.request.url);
  if (e.request.method !== 'GET' || at.origin !== location.origin || !FILES.includes(at.pathname)) return; // the trailer and everything else: as always
  e.respondWith(newest(e.request, at.pathname));
});

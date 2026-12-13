const CACHE_NAME = 'truckingcostr-au-shell-v23';
const APP_SHELL = ['./', './index.html', './app.html', './home-route.js', './home.js', './cloud-auth.js?v=20261214-1', './fleet.js', './manifest.webmanifest', './privacy.html', './terms.html', './delete-account.html', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('truckingcostr-au-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  // Public homepage should never be substituted by a stale cached app shell.
  if (event.request.mode === 'navigate' && (url.pathname === '/' || url.pathname.endsWith('/index.html'))) return;
  // Never persist authentication callback query parameters.
  if (url.search && !(url.pathname.endsWith('/cloud-auth.js') && url.search === '?v=20261214-1')) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)));
      }
      return response;
    } catch {
      const cached = await caches.match(event.request);
      if (cached) return cached;
      return new Response('Unavailable offline. Reconnect and try again.', {
        status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});

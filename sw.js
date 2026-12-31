const CACHE_NAME = 'truckingcostr-au-shell-v36';
const LOCALES = ["ar", "bn", "zh", "fil", "fr", "de", "el", "gu", "hi", "id", "it", "mi", "ne", "pl", "pt", "pa", "ru", "sm", "si", "es", "ta", "te", "th", "to", "ur", "vi"];
const APP_SHELL = ['./app.html?demo=1', './truck-cost-calculator.html', './owner-driver-rates.html', './contact.html', './assets/calculator.js', './assets/calculator.css', './assets/home.css?v=20261223-1', './', './index.html', './app.html', './home-route.js', './home.js', './cloud-auth.js?v=20261231-integrity1', './fleet.js?v=20261214-3',
  './assets/languages.js?v=20261223-1', './assets/languages.css?v=20261223-1',
  ...LOCALES.map(code => './assets/locales/' + code + '.json?v=20261223-1'), './assets/road-palettes.css', './assets/app-colours.css',
  './assets/app-colours.js', './assets/road-colours.css?v=2', './manifest.webmanifest', './privacy.html', './terms.html', './delete-account.html', './icons/icon-192.png', './icons/icon-512.png'];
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
  // The live host redirects .html to extensionless paths. Match the same
  // static file offline, preserving the exact query for the public demo.
  const fileURL = new URL(url.href);
  if (/^\/(app|truck-cost-calculator|owner-driver-rates|contact|international|android-test|privacy|terms|delete-account)$/.test(url.pathname)) fileURL.pathname += '.html';
  // Never persist authentication callback query parameters.
  if (url.search && !APP_SHELL.some(path => new URL(path, self.registration.scope).href === fileURL.href)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)));
      }
      return response;
    } catch {
      const cached = await caches.match(event.request) || await caches.match(fileURL.href);
      if (cached) return cached;
      return new Response('Unavailable offline. Reconnect and try again.', {
        status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});

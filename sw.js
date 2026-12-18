importScripts(
  'https://storage.googleapis.com/workbox-cdn/releases/6.4.1/workbox-sw.js'
);

if (self.workbox) {
  workbox.core.skipWaiting();
  workbox.core.clientsClaim();

  // Always prefer fresh HTML documents so Vite hashed bundles never go stale
  workbox.routing.registerRoute(
    ({ request }) => request.mode === 'navigate',
    new workbox.strategies.NetworkFirst({
      cacheName: 'rss-pages-v3',
    })
  );

  // Cache images with background revalidation
  workbox.routing.registerRoute(
    ({ request }) => request.destination === 'image',
    new workbox.strategies.StaleWhileRevalidate({
      cacheName: 'rss-images-v3',
    })
  );
}

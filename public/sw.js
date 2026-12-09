// jargon PWA Service Worker — minimal app shell offline cache
const CACHE_NAME = 'jargon-shell-v1';

const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icon.svg',
  '/apple-touch-icon-180.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS).catch(() => {
        // Safe fallback if optional precache items fail in dev
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // This separate workspace requires a fresh admission check for every resource.
  if (url.origin === self.origin && /^\/demos\/jargon(?:\/|$)/.test(url.pathname)) return;

  if (!url.protocol.startsWith('http')) return;
  if (url.hostname.includes('supabase.co') || url.pathname.includes('/rest/v1/')) return;

  if (request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse.ok) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/', copy));
          }
          return networkResponse;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const shell = await caches.match('/');
          if (shell) return shell;
          return caches.match('/index.html');
        })
    );
    return;
  }

  if (url.origin === self.origin) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse.ok && networkResponse.type === 'basic') {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(() => {
          return caches.match(request);
        })
    );
  }
});

// Daily review reminder. The server sends { title, body, url } and this shows
// it. A push that cannot be read still shows something plain, because iOS
// withdraws the permission from an app that receives a push and shows nothing.
self.addEventListener('push', (event) => {
  let message = { title: 'jargon', body: 'terms are due for review.', url: '/review' };
  try {
    const sent = event.data ? event.data.json() : null;
    if (sent && typeof sent.body === 'string') {
      message = {
        title: typeof sent.title === 'string' ? sent.title : message.title,
        body: sent.body,
        url: typeof sent.url === 'string' && sent.url.startsWith('/') && !sent.url.startsWith('//') ? sent.url : message.url,
      };
    }
  } catch {
    // Keep the plain message.
  }
  event.waitUntil(
    self.registration.showNotification(message.title, {
      body: message.body,
      icon: '/apple-touch-icon-180.png',
      // One reminder at a time: today's replaces yesterday's if it was never opened.
      tag: 'jargon-daily-review',
      data: { url: message.url },
    })
  );
});

// A tap opens the review screen, in the app window that is already open if there is one.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const path = (event.notification.data && event.notification.data.url) || '/review';
  // Stay inside the app whatever the push said.
  let target = new URL('/review', self.location.origin).href;
  try {
    const wanted = new URL(path, self.location.origin);
    if (wanted.origin === self.location.origin) target = wanted.href;
  } catch {
    // Keep the review screen.
  }
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      const open = windows.find((client) => new URL(client.url).origin === self.location.origin && 'focus' in client);
      if (!open) return self.clients.openWindow(target);
      return open
        .focus()
        .then((focused) => (focused && 'navigate' in focused ? focused.navigate(target) : null))
        .catch(() => self.clients.openWindow(target));
    })
  );
});

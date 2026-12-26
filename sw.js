/* Service Worker for أبطال براء — Offline-first PWA with instant core updates & background audio caching */
const APP_CACHE = 'baraa-heroes-v5';
const FONT_CACHE = 'baraa-fonts-v1';

const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './audio_manifest.json',
  './icon-192.png',
  './icon-512.png',
  './js/data.js',
  './js/characters.js',
  './js/audio.js',
  './js/game.js',
  './js/ui.js',
];

async function cacheAudioFiles(cache) {
  try {
    const res = await fetch('./audio_manifest.json', { cache: 'no-cache' });
    if (!res.ok) return;
    const manifest = await res.json();
    const urls = Object.values(manifest)
      .map((entry) => entry && entry.file)
      .filter(Boolean)
      .map((f) => './' + f.replace(/^\.\//, ''));

    const batchSize = 12;
    for (let i = 0; i < urls.length; i += batchSize) {
      const slice = urls.slice(i, i + batchSize);
      await Promise.allSettled(
        slice.map(async (u) => {
          try {
            const existing = await cache.match(u);
            if (existing) return;
            const r = await fetch(u);
            if (r && r.ok) {
              await cache.put(u, r);
            }
          } catch (_) {}
        })
      );
    }
  } catch (_) {}
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(APP_CACHE);
      await Promise.allSettled(
        APP_SHELL.map((url) =>
          fetch(url, { cache: 'reload' }).then((res) => (res && res.ok ? cache.put(url, res) : null))
        )
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.map((key) => {
          if (key !== APP_CACHE && key !== FONT_CACHE) {
            return caches.delete(key);
          }
          return Promise.resolve();
        })
      );
      await self.clients.claim();
      const cache = await caches.open(APP_CACHE);
      // Warm all 212 Egyptian Arabic audio clips in the background for offline play
      cacheAudioFiles(cache);
    })()
  );
});

function isCoreAsset(req, url) {
  if (req.mode === 'navigate') return true;
  const p = url.pathname;
  return (
    p === '/' ||
    p.endsWith('/index.html') ||
    p.endsWith('/styles.css') ||
    p.endsWith('/manifest.json') ||
    p.endsWith('/audio_manifest.json') ||
    p.includes('/js/')
  );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept or cache secrets (.env) or generator scripts
  if (url.pathname.includes('/.env') || url.pathname.includes('/scripts/')) {
    return;
  }

  // Google Fonts (Cairo 700/900): Cache-First for offline use
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONT_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const net = await fetch(req);
          if (net && (net.ok || net.type === 'opaque')) {
            cache.put(req, net.clone());
          }
          return net;
        } catch (_) {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Core app shell (HTML, CSS, JS, manifests): Network-First with Cache Fallback
  if (isCoreAsset(req, url)) {
    event.respondWith(
      caches.open(APP_CACHE).then(async (cache) => {
        try {
          const net = await fetch(req);
          if (net && net.ok) {
            cache.put(req, net.clone());
          }
          return net;
        } catch (_) {
          const cached = await cache.match(req);
          if (cached) return cached;
          if (req.mode === 'navigate') {
            const fallback = await cache.match('./index.html');
            if (fallback) return fallback;
          }
          return Response.error();
        }
      })
    );
    return;
  }

  // Audio clips & icons: Cache-First with Network Populate for zero-latency playback
  event.respondWith(
    caches.open(APP_CACHE).then(async (cache) => {
      const cached = await cache.match(req);
      if (cached) return cached;
      try {
        const net = await fetch(req);
        if (net && net.ok) {
          cache.put(req, net.clone());
        }
        return net;
      } catch (_) {
        return Response.error();
      }
    })
  );
});

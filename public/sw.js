const APP_CACHE = 'flipbook-shell-v3'
const MEDIA_CACHE = 'flipbook-media-v1'

const SHELL_PATHS = [
  './',
  './manifest.webmanifest',
  './api/book-data.json',
  './icons/favicon-64.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then(async (cache) => {
      const urls = SHELL_PATHS.map((p) => new URL(p, self.registration.scope).href)
      await Promise.allSettled(urls.map((url) => cache.add(url)))
    }).then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== APP_CACHE && key !== MEDIA_CACHE)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  if (request.headers.has('range')) return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (!request.url.startsWith(self.registration.scope)) return

  // Navigation requests: network-first with cached app shell fallback
  if (request.mode === 'navigate') {
    const shellUrl = new URL('./', self.registration.scope).href
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone()
            caches.open(APP_CACHE).then((cache) => cache.put(shellUrl, copy))
          }
          return response
        })
        .catch(() => caches.match(request).then((res) => res || caches.match(shellUrl)))
    )
    return
  }

  // Viewed wedding photos & covers: cache-first after lazy load
  const scopePath = new URL(self.registration.scope).pathname
  const relPath = url.pathname.startsWith(scopePath) ? url.pathname.slice(scopePath.length) : url.pathname
  if (relPath.startsWith('pages/') || relPath.startsWith('cover/')) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        const cached = await cache.match(request)
        if (cached) return cached
        const response = await fetch(request)
        if (response && response.ok) {
          cache.put(request, response.clone())
        }
        return response
      })
    )
    return
  }

  // App bundles, API data & icons: stale-while-revalidate
  event.respondWith(
    caches.open(APP_CACHE).then(async (cache) => {
      const cached = await cache.match(request)
      const networkPromise = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            cache.put(request, response.clone())
          }
          return response
        })
        .catch(() => cached)
      return cached || networkPromise
    })
  )
})

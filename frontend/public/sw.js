/**
 * CivicFix PWA Service Worker
 * Version: 1.0.0
 * 
 * Rules:
 * - Cache static application assets & offline shell
 * - NEVER cache sensitive API responses, auth tokens, or private reports (/api/*)
 * - Safe cache invalidation on deployment (skipWaiting + clients.claim)
 * - Graceful offline fallback page (/offline.html)
 */

const CACHE_VERSION = "civicfix-v1.0.0";
const STATIC_CACHE = `civicfix-static-${CACHE_VERSION}`;
const RUNTIME_CACHE = `civicfix-runtime-${CACHE_VERSION}`;

// Core static assets to precache immediately on service worker install
const PRECACHE_URLS = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/offline.html",
  "/favicon.svg",
  "/apple-touch-icon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-192.png",
  "/icons/icon-maskable-512.png",
  "/icons/badge-72.png",
];

// Install: precache application shell
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch((err) => {
        console.warn("[SW] Precache failed:", err);
      })
  );
});

// Activate: clean up previous caches and take control of all clients
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name.startsWith("civicfix-") && name !== STATIC_CACHE && name !== RUNTIME_CACHE)
            .map((name) => {
              console.log("[SW] Removing outdated cache:", name);
              return caches.delete(name);
            })
        );
      })
      .then(() => self.clients.claim())
  );
});

// Fetch: smart caching policies with strict privacy boundaries
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // 1. NON-GET requests (POST, PUT, DELETE, PATCH): Network only (NEVER CACHE)
  if (request.method !== "GET") {
    return;
  }

  // 2. SENSITIVE API CALLS (/api/*): Network only (NEVER CACHE SENSITIVE DATA)
  // Ensures user data, tokens, passwords, and private grievance reports are never stored in SW cache
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request).catch(() => {
        return new Response(
          JSON.stringify({
            error: "You are currently offline. Please reconnect to access live data.",
            offline: true,
          }),
          {
            status: 503,
            headers: { "Content-Type": "application/json" },
          }
        );
      })
    );
    return;
  }

  // 3. Navigation requests (HTML pages): Network-first with cache fallback -> offline.html
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(async () => {
          // Attempt to load from runtime or static cache first
          const cached = await caches.match(request);
          if (cached) return cached;
          const indexCached = await caches.match("/index.html");
          if (indexCached) return indexCached;

          // If completely offline and not in cache, serve dedicated offline.html
          const offlinePage = await caches.match("/offline.html");
          if (offlinePage) return offlinePage;

          return new Response("CivicFix is offline", { status: 503, headers: { "Content-Type": "text/plain" } });
        })
    );
    return;
  }

  // 4. Static versioned bundle assets (/assets/*): Cache-first (Vite assets have content hashes)
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        });
      })
    );
    return;
  }

  // 5. External fonts & CDNs (Google Fonts, unpkg, etc.): Stale-while-revalidate
  if (url.hostname.includes("fonts.googleapis.com") || url.hostname.includes("fonts.gstatic.com")) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetchPromise = fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const clone = networkResponse.clone();
              caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, clone));
            }
            return networkResponse;
          })
          .catch(() => cached);
        return cached || fetchPromise;
      })
    );
    return;
  }

  // 6. Public static images (/icons/*, /img/*, /favicon.svg): Stale-while-revalidate
  if (url.pathname.startsWith("/icons/") || url.pathname.startsWith("/img/") || url.pathname.endsWith(".svg") || url.pathname.endsWith(".png")) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetchPromise = fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const clone = networkResponse.clone();
              caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, clone));
            }
            return networkResponse;
          })
          .catch(() => cached);
        return cached || fetchPromise;
      })
    );
    return;
  }

  // Default: Network with cache fallback
  event.respondWith(
    fetch(request).catch(() => caches.match(request))
  );
});

// Communication with frontend: Allow clients to trigger skipWaiting
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
// Service Worker for Ben Alla Info PWA
// Keeps authenticated API/Supabase traffic network-first and enables standalone installability.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  // Pass through all requests to the network so live inventory, POS, and auth stay fresh.
  if (event.request.method !== "GET") return;
  event.respondWith(fetch(event.request));
});

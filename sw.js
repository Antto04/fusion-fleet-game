/* Service worker de Fusion Fleet: permite jugar sin conexión.
   Para publicar una versión nueva del juego, cambia el número de VERSION. */
const VERSION = "v5";
const CACHE = "fusionfleet-" + VERSION;
const ARCHIVOS = [
  "./", "./index.html", "./manifest.webmanifest",
  "./icons/apple-touch-icon.png", "./icons/favicon-32.png",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-512-maskable.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith("fusionfleet-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Responde al instante desde la caché y, si hay conexión, actualiza en segundo plano
   (la versión nueva se ve la siguiente vez que se abre el juego). */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(c =>
      c.match(e.request, { ignoreSearch: true }).then(hit => {
        const red = fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
        return hit || red;
      })
    )
  );
});

/* Service worker de Fusion Fleet: permite jugar sin conexión.
   Para publicar una versión nueva del juego, cambia el número de VERSION. */
/* build 3: emblemas Novatos de hierro y Destructores supremos. build 2: planetas con 20 naves por estrella (mismo número de versión; este comentario hace que el navegador detecte el cambio) */
const VERSION = "v11";
const CACHE = "fusionfleet-" + VERSION;
const ARCHIVOS = [
  "./", "./index.html", "./manifest.webmanifest",
  "./icons/apple-touch-icon.png", "./icons/favicon-32.png",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-512-maskable.png"
];

/* Al instalar una versión nueva, descarga los archivos directamente del servidor
   (sin usar copias guardadas por el navegador), para no guardar una versión vieja. */
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith("fusionfleet-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* El juego pregunta qué versión está usando (texto "Versión …" de la cabina). */
self.addEventListener("message", e => {
  if (e.data === "version" && e.source) e.source.postMessage({ v: VERSION });
});

/* El juego (la página): si hay conexión, se pide la versión más reciente al servidor
   (máximo 4 segundos de espera); si no hay conexión o tarda, se abre la copia guardada.
   Resto de archivos (iconos, manifiesto): al instante desde la copia guardada y se
   comprueba en segundo plano si hay una versión nueva. */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const red = c => fetch(e.request, { cache: "no-cache" })
    .then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; });
  if (e.request.mode === "navigate") {
    e.respondWith(caches.open(CACHE).then(c =>
      new Promise(ok => {
        let hecho = false;
        const copia = () => c.match(e.request, { ignoreSearch: true }).then(h => h || c.match("./index.html"));
        const t = setTimeout(() => copia().then(h => { if (h && !hecho) { hecho = true; ok(h); } }), 4000);
        red(c).then(r => { if (!hecho) { hecho = true; clearTimeout(t); ok(r); } })
          .catch(() => copia().then(h => { if (!hecho) { hecho = true; clearTimeout(t); ok(h || Response.error()); } }));
      })
    ));
    return;
  }
  e.respondWith(
    caches.open(CACHE).then(c =>
      c.match(e.request, { ignoreSearch: true }).then(hit => {
        const r = red(c).catch(() => hit);
        return hit || r;
      })
    )
  );
});

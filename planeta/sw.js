/* Service worker de Cosmos Colony: permite jugar sin conexión.
   Al subir una versión nueva del juego hay que cambiar VERSION; si no, los dispositivos siguen con la anterior. */
const VERSION = "1", CACHE = "cosmoscolony-" + VERSION;
const ARCHIVOS = ["./", "index.html", "estilo.css", "reglas.js", "escena.js", "menu.js", "app.js", "manifest.webmanifest",
  "iconos/icono-64.png", "iconos/icono-180.png", "iconos/icono-192.png", "iconos/icono-512.png",
  ..."acorazado-0.webp acorazado-1.webp acorazado-2.webp carguero-0.webp carguero-1.webp carguero-2.webp caza-0.webp caza-1.webp caza-2.webp contenedor-0.webp explorador-0.webp explorador-1.webp explorador-2.webp liga-0.webp liga-1.webp liga-2.webp liga-3.webp liga-4.webp liga-5.webp liga-6.webp liga-7.webp mundo-0.webp mundo-1.webp mundo-2.webp mundo-3.webp mundo-4.webp pieza-0-0.webp pieza-0-1.webp pieza-0-2.webp pieza-1-0.webp pieza-1-1.webp pieza-1-2.webp pieza-2-0.webp pieza-2-1.webp pieza-2-2.webp pieza-3-0.webp pieza-3-1.webp pieza-3-2.webp pieza-4-0.webp pieza-4-1.webp pieza-4-2.webp sector-0.webp sector-1.webp sector-2.webp".split(" ").map(x => "img/" + x)];

self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("cosmoscolony-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Todos los archivos salen de la misma versión guardada
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});

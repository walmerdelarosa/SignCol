// Modo sin conexión: guarda la aplicación, el módulo de salud y las fotos que se van viendo.
const VERSION = 'senar-v1';
const BASE = ['./', 'index.html', 'css/estilos.css', 'manifest.webmanifest', 'iconos/icono-192.png',
  'js/app.js', 'js/nucleo.js', 'js/datos.js', 'js/estado.js', 'js/practica.js', 'js/vistas.js', 'js/salud.js',
  'datos/senas.json', 'datos/lecciones.json', 'datos/salud.json'];

async function fotosDeSalud(cache) {
  const [d, s] = await Promise.all(['datos/senas.json', 'datos/salud.json'].map(async (u) => (await cache.match(u)).json()));
  const ids = new Set([...s.escenas.flatMap((e) => [...e.s, ...e.claves.flatMap((k) => k.s)]),
    ...Object.values(s.tablero).flat().map((x) => x[1]).filter(Boolean)]);
  const fotos = d.senas.filter((x) => ids.has(x.id)).flatMap((x) => x.f.map((f) => `img/senas/${f[0]}`));
  await Promise.allSettled(fotos.map((f) => cache.add(f)));
}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then(async (c) => { await c.addAll(BASE); await fotosDeSalud(c); }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== VERSION).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const deImagen = u.pathname.includes('/img/');
  const guardar = (r) => { if (r.ok) { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia)); } return r; };
  // Imágenes: primero la copia guardada. Lo demás: primero la red, para recibir correcciones.
  e.respondWith(deImagen
    ? caches.match(e.request).then((r) => r || fetch(e.request).then(guardar))
    : fetch(e.request).then(guardar).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});

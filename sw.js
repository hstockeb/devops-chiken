/* Deja el juego guardado en el telefono para jugar sin internet. La version viene de ?v=N: al cambiarla se guarda todo de nuevo y se bota lo anterior. */
'use strict';
const V = new URL(location).search,
  CAJA = 'chiken' + V;
const TEMAS = ['intro', 'crear', 'noche', 'carga', 'ciudad', 'campo', 'montana', 'turno', 'llegada'];
self.addEventListener('install', e =>
  e.waitUntil(
    (async () => {
      const c = await caches.open(CAJA),
        r = await fetch('./', { cache: 'reload' });
      if (!r.ok) throw r.status;
      await c.put('./', r.clone());
      const js = [...(await r.text()).matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
      const fijo = [
        ...js,
        'manifest.webmanifest',
        'iconos/180.png',
        'iconos/192.png',
        'fuentes/baloo2.woff2',
        'fuentes/pixelify.woff2',
        'fuentes/pressstart.woff2',
      ];
      await c.addAll(fijo.map(u => new Request(u, { cache: 'reload' })));
      /* la musica pesa mas: si alguna no baja, el juego sirve igual */
      await Promise.allSettled(TEMAS.map(t => c.add('musica/' + t + '.mp3' + V)));
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener('activate', e =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('chiken') && k !== CAJA) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', e => {
  const q = e.request,
    u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  /* la pagina siempre se pide primero a internet, para recibir las versiones nuevas */
  if (q.mode === 'navigate') return e.respondWith(fetch(q).catch(async () => (await caches.match('./', { cacheName: CAJA })) || Response.error()));
  e.respondWith((async () => (await caches.match(q, { cacheName: CAJA })) || fetch(q))());
});

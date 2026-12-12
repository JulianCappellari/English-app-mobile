// Funciona sin conexión: red primero para la página, caché primero para los archivos con hash.
const CACHE = 'cuaderno-v5';

async function cachePage(cache, request, response) {
  const html = await response.clone().text();
  const assets = [...new Set([...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((match) => match[1]))];
  const missing = await Promise.all(assets.map(async (asset) => (await cache.match(asset, { ignoreVary: true })) ? null : asset));
  const fresh = missing.filter(Boolean);
  await cache.addAll(fresh);
  await cache.put(request, response.clone());
  // Con un código nuevo, los archivos de la publicación anterior ya no se usan.
  if (fresh.some((asset) => asset.endsWith('.js'))) {
    const used = new Set(assets.map((asset) => new URL(asset, self.registration.scope).href));
    for (const entry of await cache.keys()) if (entry.url.includes('/assets/') && !used.has(entry.url)) await cache.delete(entry);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const page = await fetch('./', { cache: 'no-store' });
    if (!page.ok) throw new Error('No se pudo precargar el cuaderno.');
    await cachePage(cache, './', page);
    await cache.add('./icon-512.png?v=2');
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE && /^cuaderno-v\d+$/.test(key)) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // ignoreVary: los módulos se piden con cabecera Origin y los precacheados no la tenían.
    const cached = await cache.match(request, { ignoreVary: true });
    if (cached && request.mode !== 'navigate') return cached;
    try {
      const response = await fetch(request);
      if (response.ok) {
        try {
          if (request.mode === 'navigate') await cachePage(cache, request, response);
          else await cache.put(request, response.clone());
        } catch {
          // Un fallo de precarga no impide usar una respuesta de red válida.
        }
      }
      return response;
    } catch {
      // La página principal sólo sirve de respaldo para navegar, nunca en lugar de un script.
      return cached ?? (request.mode === 'navigate' ? await cache.match('./') : undefined) ?? Response.error();
    }
  })());
});

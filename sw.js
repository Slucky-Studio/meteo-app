/* Nimbo – service worker. I segnaposto BUILD e PRECACHE vengono compilati da scripts/postexport.js */
const VERSION = 'beae699d3a';
const SHELL = `meteo-shell-${VERSION}`;
const DATA = 'meteo-data-v1';
const IMG = 'meteo-img-v1';
const PRECACHE = ["./","./_expo/static/js/web/AppEntry-95402d6fe63f9f3aeeadcf15e13b4310.js","./fonts/bricolage.woff2","./fonts/caslon.woff2","./fonts/cinzel-latin-600-normal.woff2","./fonts/jost-latin-300-normal.woff2","./fonts/jost-latin-400-normal.woff2","./fonts/jost-latin-500-normal.woff2","./fonts/jost-latin-600-normal.woff2","./fonts/reggae-one-kanji.woff2","./fonts/reggae-one.woff2","./fonts/righteous.woff2","./fonts/shippori-mincho-kanji.woff2","./fonts/shippori-mincho.woff2","./fonts/silkscreen-latin-400-normal.woff2","./fonts/yuji-syuku-kanji.woff2","./fonts/yuji.woff2","./fonts/zen-kurenaido-kanji.woff2","./fonts/zen-kurenaido.woff2","./fonts/zen-maru-gothic-kanji.woff2","./fonts/zen-maru-gothic.woff2","./icons/apple-touch-icon.png","./icons/favicon-32.png","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./index.html","./manifest.json","./widget.js"];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(SHELL)
      .then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('meteo-shell-') && k !== SHELL).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

const isApi = (u) =>
  /open-meteo\.com|bigdatacloud\.net|meteo\.fvg\.it|osmer\.fvg\.it/.test(u.hostname);
const isImage = (u, req) =>
  req.destination === 'image' || /unsplash\.com|images\./.test(u.hostname);

// rete prima, cache come ripiego (dati meteo sempre freschi, ma l'ultimo dato resta visibile offline)
async function networkFirst(req, cacheName, timeoutMs) {
  const cache = await caches.open(cacheName);
  try {
    const res = await Promise.race([
      fetch(req),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), timeoutMs)),
    ]);
    if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req);
    if (hit) return hit;
    throw err;
  }
}

// cache subito, aggiorna in background (sfondi, radar)
async function staleWhileRevalidate(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  const fresh = fetch(req).then((res) => {
    if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
    return res;
  }).catch(() => hit);
  return hit || fresh;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // pagina: rete prima, poi index in cache (app aperta anche senza connessione)
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  if (url.origin === self.location.origin) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
    return;
  }

  if (isApi(url)) {
    // il radar cambia ogni 5–10 minuti: tempo di attesa breve, poi ultima immagine nota
    const timeout = /radar|\.png/.test(url.pathname) ? 4000 : 6000;
    e.respondWith(networkFirst(req, DATA, timeout));
    return;
  }

  if (isImage(url, req)) {
    e.respondWith(staleWhileRevalidate(req, IMG));
  }
});

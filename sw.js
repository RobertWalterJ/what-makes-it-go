/* Keeps the whole app on the device so it opens without a connection.
   VERSION and SHELL are written by tools/stamp.js. Do not edit them by hand. */
const PREFIX = 'whatgoes-';   // this address is shared with other apps: only ever touch caches that start with this
const VERSION = 'whatgoes-fe8447b9d5';
const SHELL = ["./","fonts/gabarito.woff2","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","index.html","js/app.js","js/big.js","js/energy.js","js/engine.js","js/frames.js","js/fresh.js","js/hear.js","js/install.js","js/machines.js","js/parts.js","js/real.js","js/simple.js","js/sound.js","js/stand.js","js/teach.js","js/three.min.js","js/words.js","js/works.js","media/axle.jpg","media/diesel-514.jpg","media/diesel-axle.jpg","media/diesel-engine.jpg","media/diesel-truck.jpg","media/horn.mp3","media/steam-26.jpg","media/steam-26.mp3","media/steam-boiler.jpg","media/steam-cylinder.jpg","media/steam-firebox.jpg","media/steam-smokebox.jpg"];

// cache: 'reload' goes past the browser's own short-lived copies, so a new version never stores an old file
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => Promise.all(SHELL.map(u => fetch(new Request(u, { cache: 'reload' })).then(r => { if (!r.ok) throw new Error(u); return c.put(u, r); })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (u.pathname.endsWith('manifest.webmanifest')) return;   // always from the network, so the installed app's identity never goes stale
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true, ignoreVary: true })).then(r => r ? part(e.request, r) : fetch(e.request)));
});

// sound players ask for a stretch of the file, and some refuse to play if they are sent all of it
async function part(q, r) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.get('range') || ''); if (!m) return r;
  const b = await r.blob(), a = +m[1], z = Math.min(m[2] ? +m[2] : b.size - 1, b.size - 1);
  if (a > z) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${b.size}` } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream', 'content-length': z - a + 1, 'content-range': `bytes ${a}-${z}/${b.size}`, 'accept-ranges': 'bytes' } });
}

// Offline and fast reopen. Pages: network first, so a new version shows straight away.
// Versioned scripts and styles: cache first (a new ?v= is a new file). Data: cached copy at once, refreshed behind.
const CACHE = "which-one-v1";
self.addEventListener("install", e => { self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

async function networkFirst(req) {
  const c = await caches.open(CACHE);
  try { const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }
  catch (e) { return (await c.match(req, {ignoreSearch: true})) || Response.error(); }
}
async function cacheFirst(req) {
  const c = await caches.open(CACHE), hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok || r.type === "opaque") {
    c.put(req, r.clone());
    const u = new URL(req.url);                       // drop older ?v= copies of the same file
    if (u.searchParams.has("v")) for (const k of await c.keys()) { const ku = new URL(k.url); if (ku.pathname === u.pathname && ku.search !== u.search) c.delete(k); }
  }
  return r;
}
async function staleWhileRevalidate(req, e) {
  const c = await caches.open(CACHE), key = req.url.split("?")[0], hit = await c.match(key);
  const fresh = fetch(req.url.split("?")[0], {cache: "no-cache"}).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
  if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
  return fresh;
}

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (url.origin === location.origin) {
    if (req.mode === "navigate") return e.respondWith(networkFirst(req));
    if (/\/data\/|deals\.json$/.test(url.pathname)) return e.respondWith(staleWhileRevalidate(req, e));
    if (/\.(js|css|png|json)$/.test(url.pathname)) return e.respondWith(cacheFirst(req));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return e.respondWith(cacheFirst(req));
});

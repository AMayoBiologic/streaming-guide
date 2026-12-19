// Offline and fast reopen. Pages: network first, so a new version shows straight away.
// Versioned scripts and styles: cache first (a new ?v= is a new file). Data: fresh when the network answers within 4 s, else the saved copy.
const CACHE = "which-one-v4";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.add("./")).catch(() => {})); });   // the page itself, for opening offline
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

// Pages: the network, unless it takes more than 3 s and a saved copy exists (weak mobile signal).
async function networkFirst(req, e) {
  const c = await caches.open(CACHE);
  const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; });
  e?.waitUntil(net.catch(() => {}));
  const saved = c.match(req, {ignoreSearch: true});
  const slow = new Promise(res => setTimeout(async () => res(await saved), 3000));
  try { const r = await Promise.race([net, slow.then(x => x || net)]); return r || (await saved) || Response.error(); }
  catch (err) { return (await saved) || Response.error(); }
}
async function cacheFirst(req) {
  const c = await caches.open(CACHE), hit = await c.match(req);
  if (hit) return hit;
  let r;
  try { r = await fetch(req); }
  catch (e) { return (await c.match(req, {ignoreSearch: true})) || Response.error(); }   // offline after an update: the older copy beats a blank screen
  if (r.ok || r.type === "opaque") {
    c.put(req, r.clone());
    const u = new URL(req.url);                       // drop older ?v= copies of the same file
    if (u.searchParams.has("v") || u.searchParams.has("h")) for (const k of await c.keys()) { const ku = new URL(k.url); if (ku.pathname === u.pathname && ku.search !== u.search) c.delete(k); }
  }
  return r;
}
// Data: ask the server first (a quick "not modified" when nothing changed), fall back to the saved copy
// if the network is slow or gone, and keep refreshing the saved copy behind.
async function freshOrSaved(req, e) {
  const c = await caches.open(CACHE), key = req.url.split("?")[0];
  const fresh = fetch(key, {cache: "no-cache"}).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
  e.waitUntil(fresh.catch(() => {}));
  const hit = await c.match(key);
  if (!hit) return fresh;
  const late = new Promise(res => setTimeout(() => res(hit), 4000));
  return Promise.race([fresh.then(r => r.ok ? r.clone() : hit).catch(() => hit), late]);
}

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (url.origin === location.origin) {
    if (req.mode === "navigate") return e.respondWith(networkFirst(req, e));
    if (/\/data\//.test(url.pathname) && url.searchParams.has("h")) return e.respondWith(cacheFirst(req));   // content-hashed: unchanged until the hash changes
    if (/\/data\/|(deals|services)\.json$/.test(url.pathname)) return e.respondWith(freshOrSaved(req, e));
    if (/\.(js|css|png|json)$/.test(url.pathname)) return e.respondWith(cacheFirst(req));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return e.respondWith(cacheFirst(req));
});

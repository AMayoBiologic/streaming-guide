// Builds data/all.json: every title on each service in Australia (all pages, not just the popular ones the
// catalogue keeps), plus well-known titles that aren't streaming, so Search can answer "is it on anything?".
// Also marks titles you can rent or buy. Loaded by the app only when someone searches.
// Run: TMDB_API_KEY=... node scripts/index.mjs
import fs from "node:fs/promises";

const KEY = process.env.TMDB_API_KEY;
if (!KEY) { console.error("Set TMDB_API_KEY."); process.exit(1); }
const BEARER = KEY.length > 40, REGION = "AU";
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function api(path, params = {}) {
  const u = new URL("https://api.themoviedb.org/3" + path);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  if (!BEARER) u.searchParams.set("api_key", KEY);
  for (let attempt = 0; attempt < 6; attempt++) {
    let r;
    try { r = await fetch(u, {headers: BEARER ? {Authorization: `Bearer ${KEY}`} : {}}); }
    catch { await sleep(1500 * (attempt + 1)); continue; }
    if (r.ok) return r.json();
    if (r.status === 429 || r.status >= 500) { await sleep(1500 * (attempt + 1)); continue; }
    throw new Error(`TMDB answered ${r.status} for ${path}`);   // never print the URL: it can carry the key
  }
  throw new Error(`TMDB kept failing for ${path}`);
}
// All results of one discover query. TMDB stops at page 500 (10,000 results), so a bigger set is split
// by release date until each piece fits.
async function allResults(type, params) {
  const first = await api(`/discover/${type}`, {...params, page: 1});
  if ((first.total_pages || 1) <= 500) return allPages(type, params);
  const f = type === "movie" ? "primary_release_date" : "first_air_date";
  const from = Number((params[`${f}.gte`] || "1900").slice(0, 4)), to = Number((params[`${f}.lte`] || `${new Date().getFullYear() + 2}`).slice(0, 4));
  if (to <= from) return allPages(type, params);
  const mid = Math.floor((from + to) / 2), out = [];
  for (const [a, b] of [[from, mid], [mid + 1, to]]) {
    const part = await allResults(type, {...params, [`${f}.gte`]: `${a}-01-01`, [`${f}.lte`]: `${b}-12-31`});
    out.push(...part.results);
  }
  // Titles with no date fall outside every range; the popular pages pick most of them up.
  const undated = await allPages(type, params, 50);
  const seen = new Set(out.map(x => x.id));
  out.push(...undated.results.filter(x => !seen.has(x.id)));
  return {results: out, total: first.total_results || out.length};
}
// All pages of one discover query (up to page 500), six at a time.
async function allPages(type, params, maxPages = 500) {
  const first = await api(`/discover/${type}`, {...params, page: 1});
  const total = Math.min(first.total_pages || 1, maxPages), out = [...(first.results || [])];
  let next = 2;
  const worker = async () => { while (next <= total) { const p = next++; const d = await api(`/discover/${type}`, {...params, page: p}); out.push(...(d.results || [])); } };
  await Promise.all(Array.from({length: 6}, worker));
  return {results: out, total: first.total_results || 0};
}

const services = JSON.parse(await fs.readFile(new URL("../services.json", import.meta.url), "utf8"));
const order = services.map(s => s.id);
const all = new Map();      // key -> {n, y, p, pop, m: bitmask of services, rb}
const add = (x, kind) => {
  const k = kind + x.id;
  let t = all.get(k);
  if (!t) all.set(k, t = {n: x.title || x.name, y: Number((x.release_date || x.first_air_date || "").slice(0, 4)) || 0,
    p: x.poster_path || "", pop: x.popularity || 0, v: x.vote_count || 0, m: 0, rb: 0});
  return t;
};
const base = {watch_region: REGION, include_adult: "false", language: "en-AU", sort_by: "popularity.desc"};

for (const [type, kind] of [["movie", "m"], ["tv", "s"]]) {
  const providers = (await api(`/watch/providers/${type}`, {watch_region: REGION})).results || [];
  for (const [i, svc] of services.entries()) {
    const re = new RegExp(svc.match, "i");
    const ids = providers.filter(p => re.test(p.provider_name) && !/channel/i.test(p.provider_name)).map(p => p.provider_id);
    if (!ids.length) continue;
    const {results, total} = await allResults(type, {...base, with_watch_providers: ids.join("|"), with_watch_monetization_types: "flatrate|ads|free"});
    for (const x of results) add(x, kind).m |= 1 << i;
    console.log(`${svc.name} (${type}): ${results.length} of ${total}`);
  }
  // Rent or buy: the digital stores.
  const stores = providers.filter(p => /^(Apple TV|Apple TV Store|Google Play Movies|Amazon Video|Microsoft Store|YouTube|Telstra TV Box Office|Fetch TV)$/i.test(p.provider_name)).map(p => p.provider_id);
  if (stores.length) {
    const {results} = await allPages(type, {...base, with_watch_providers: stores.join("|"), with_watch_monetization_types: "rent|buy"});
    for (const x of results) add(x, kind).rb = 1;
    console.log(`Rent or buy (${type}): ${results.length}`);
  }
  // Well-known titles, so Search can say "not streaming" rather than "not found".
  const {results} = await allPages(type, {...base, sort_by: "vote_count.desc", "vote_count.gte": 150}, 250);
  let known = 0;
  for (const x of results) { if (!all.has(kind + x.id)) known++; add(x, kind); }
  console.log(`Well-known (${type}): ${results.length}, ${known} not on a service`);
}

if (all.size < Number(process.env.MIN_INDEX || 5000)) { console.error(`Only ${all.size} titles; keeping the old index.`); process.exit(1); }
// Column by column, to keep the download small: id (negative for series), name, year, services bitmask
// (the rent-or-buy flag is bit 30), votes, and a poster for titles people are likely to look for.
// Titles already in the catalogue are left out: the catalogue has them in full, and gets their services below.
const CAT = new URL("../data/catalogue.json", import.meta.url);
const cat = JSON.parse(await fs.readFile(CAT, "utf8"));
const inCat = new Set(cat.titles.map(t => t.t + t.i));
const rows = [...all].filter(([k]) => !inCat.has(k)).sort((a, b) => b[1].v - a[1].v || b[1].pop - a[1].pop);
const out = {updated: new Date().toISOString().slice(0, 10), svcs: order,
  id: rows.map(([k]) => (k[0] === "s" ? -1 : 1) * Number(k.slice(1))),
  n: rows.map(([, t]) => t.n), y: rows.map(([, t]) => t.y), m: rows.map(([, t]) => t.m | (t.rb ? 1 << 30 : 0)), v: rows.map(([, t]) => t.v),
  p: rows.map(([, t]) => t.v >= 50 && t.p ? t.p.replace(/^\//, "").replace(/\.jpg$/, "") : "")};
await fs.writeFile(new URL("../data/all.json", import.meta.url), JSON.stringify(out));
console.log(`Index: ${rows.length} titles beyond the catalogue, ${rows.filter(([, t]) => t.m).length} of them streaming.`);

// The catalogue only lists a service where a title ranked among that service's most popular, so fill in
// every service the full index found it on.
let more = 0;
for (const t of cat.titles) {
  const x = all.get(t.t + t.i); if (!x) continue;
  for (const [i, id] of order.entries()) if (x.m & (1 << i) && !t.s.includes(id)) { t.s.push(id); more++; }
  if (x.rb) t.rb = 1;
}
await fs.writeFile(CAT, JSON.stringify(cat));
console.log(`Catalogue: ${more} more service listings filled in.`);

// Builds data/all.json: every title on each service in Australia (all pages, not just the popular ones the
// catalogue keeps), plus well-known titles that aren't streaming, so Search can answer "is it on anything?".
// Also marks titles you can rent or buy. Loaded by the app only when someone searches.
// Run: TMDB_API_KEY=... node scripts/index.mjs
import fs from "node:fs/promises";
import {createRequire} from "node:module";
const COL = createRequire(import.meta.url)("../collections.js");

const KEY = process.env.TMDB_API_KEY;
if (!KEY) { console.error("Set TMDB_API_KEY."); process.exit(1); }
const BEARER = KEY.length > 40, REGION = "AU";
// Dates are the local date where the refresh runs (the workflow sets TZ=Australia/Perth), never UTC.
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const TODAY = ymd(new Date());
const daysAgo = d => (Date.parse(TODAY) - Date.parse(d)) / 864e5;
const sleep = ms => new Promise(r => setTimeout(r, ms));
// TMDB_BASE points the script at a stand-in for testing (scripts/mock-tmdb.mjs); the real run never sets it.
const BASE = process.env.TMDB_BASE || "https://api.themoviedb.org/3";
async function api(path, params = {}) {
  const u = new URL(BASE + path);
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

const services = JSON.parse(await fs.readFile(new URL("../services.json", import.meta.url), "utf8")).filter(s => !s.sport);   // sport services (Kayo, Stan Sport) have no film or TV catalogue: the app reads them from services.json itself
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
// Leave out near-unknown titles found only on the free-with-ads libraries (thousands of them, rarely searched).
const adOnly = new Set(["tubi", "plex"].map(id => order.indexOf(id)).filter(i => i >= 0));
const onlyAds = m => m && [...order.keys()].every(i => !(m & (1 << i)) || adOnly.has(i));
const rows = [...all].filter(([k, t]) => !inCat.has(k) && !(onlyAds(t.m) && t.v < 5)).sort((a, b) => b[1].v - a[1].v || b[1].pop - a[1].pop);
const out = {updated: TODAY, svcs: order,
  id: rows.map(([k]) => (k[0] === "s" ? -1 : 1) * Number(k.slice(1))),
  n: rows.map(([, t]) => t.n), y: rows.map(([, t]) => t.y), m: rows.map(([, t]) => t.m | (t.rb ? 1 << 30 : 0)), v: rows.map(([, t]) => t.v),
  p: rows.map(([, t]) => t.v >= 50 && t.p ? t.p.replace(/^\//, "").replace(/\.jpg$/, "") : "")};
await fs.writeFile(new URL("../data/all.json", import.meta.url), JSON.stringify(out));
console.log(`Index: ${rows.length} titles beyond the catalogue, ${rows.filter(([, t]) => t.m).length} of them streaming.`);

// Arrivals and departures, week on week, from the full membership (data/members.json, every title's services).
// The first run is the baseline. Rules that keep the "Just added" and "Left" lists honest:
//  - compare only against a snapshot at least 6 days old; a second run in the same week keeps the old snapshot
//    and records nothing (several same-day runs used to log the same noise again and again);
//  - a service the catalogue lists for a title counts as membership, so it never "leaves" while the guide shows it;
//  - a title counts as left only after it's missing in two weekly runs in a row (members.json `pend` holds the
//    first miss); if it's back by the second run nothing is recorded either way;
//  - a service that dropped 20% or more is a fetch problem: no departures for it, and its old membership is kept;
//  - events are kept 60 days in data/changes.json, and a title that leaves and comes back within 14 days (or the
//    reverse) is treated as data noise and both events are dropped.
const MEM = new URL("../data/members.json", import.meta.url), CHG = new URL("../data/changes.json", import.meta.url);
let prev = null, changes = {base: TODAY, added: {}, left: {}};
try { prev = JSON.parse(await fs.readFile(MEM, "utf8")); } catch {}
try { changes = JSON.parse(await fs.readFile(CHG, "utf8")); } catch {}
const now = {};
for (const [k, t] of all) if (t.m) now[k] = order.filter((id, i) => t.m & (1 << i));
for (const t of cat.titles) { const k = t.t + t.i;                         // the catalogue's own listings count too
  for (const id of t.s) if (order.includes(id) && !(now[k] ||= []).includes(id)) now[k].push(id); }
for (const k of Object.keys(now)) now[k] = order.filter(id => now[k].includes(id));
if (prev && !prev.pend) { console.log("Changes: last snapshot predates these rules; taking a new baseline."); prev = null; }
const young = prev && daysAgo(prev.updated || "2000-01-01") < 6;
if (young) console.log(`Changes: last snapshot is from ${prev.updated}, under 6 days ago; keeping it, no arrivals or departures recorded.`);
else {
  const pend = {}, has = (m, k, id) => (m[k] || []).includes(id);
  if (prev) {
    const count = m => { const c = {}; for (const ids of Object.values(m)) for (const id of ids) c[id] = (c[id] || 0) + 1; return c; };
    const before = count(prev.m), after = count(now);
    const shaky = new Set(order.filter(id => before[id] && (after[id] || 0) < before[id] * 0.8));   // a big drop is a fetch problem, not a purge
    if (shaky.size) console.warn(`! Departures skipped for: ${[...shaky].join(", ")}`);
    const ev = (kind, k, id, d) => {
      const other = kind === "added" ? "left" : "added";
      if (changes[other][k]?.[id] && daysAgo(changes[other][k][id]) <= 14) { delete changes[other][k][id]; if (!Object.keys(changes[other][k]).length) delete changes[other][k]; return; }
      (changes[kind][k] ||= {})[id] = d;
    };
    const was = prev.pend || {};
    const known = new Set(Object.values(prev.m).flat());          // a service new to the guide is a baseline, not a week of arrivals
    for (const [k, ids] of Object.entries(now)) for (const id of ids)
      if (known.has(id) && !has(prev.m, k, id) && !was[k]?.[id]) ev("added", k, id, TODAY);    // back after one missed run: no event
    const miss = (k, id, first) => {                                  // missing now: confirm a second miss, else wait a week
      if (shaky.has(id)) { if (first === TODAY) (now[k] ||= []).push(id); else (pend[k] ||= {})[id] = first; return; }   // keep it as it was
      if (first !== TODAY) ev("left", k, id, first); else (pend[k] ||= {})[id] = first;
    };
    for (const [k, ids] of Object.entries(prev.m)) for (const id of ids) if (!has(now, k, id)) miss(k, id, TODAY);
    for (const [k, e] of Object.entries(was)) for (const [id, first] of Object.entries(e)) if (!has(now, k, id) && !has(prev.m, k, id)) miss(k, id, first);
    for (const k of Object.keys(now)) now[k] = order.filter(id => now[k].includes(id));
  }
  const sorted = Object.fromEntries(Object.keys(now).sort().map(k => [k, now[k]]));     // stable order keeps weekly git diffs small
  const pendSorted = Object.fromEntries(Object.keys(pend).sort().map(k => [k, pend[k]]));
  await fs.writeFile(MEM, JSON.stringify({updated: TODAY, m: sorted, pend: pendSorted}));
  console.log(`Changes: ${Object.values(pend).reduce((n, e) => n + Object.keys(e).length, 0)} listings missing once, waiting for next week.`);
}
for (const kind of ["added", "left"]) for (const [k, e] of Object.entries(changes[kind])) {
  for (const [id, d] of Object.entries(e)) if (daysAgo(d) > 60) delete e[id];
  if (!Object.keys(e).length) delete changes[kind][k];
}
await fs.writeFile(CHG, JSON.stringify(changes));
console.log(`Changes: ${Object.keys(changes.added).length} titles added, ${Object.keys(changes.left).length} left in the last 60 days.`);

// The catalogue only lists a service where a title ranked among that service's most popular, so fill in
// every service the full index found it on.
let more = 0;
for (const t of cat.titles) {
  delete t.a; delete t.lf;
  const k = t.t + t.i;
  if (changes.added[k]) t.a = changes.added[k];
  if (changes.left[k]) t.lf = changes.left[k];
  const x = all.get(k); if (!x) continue;
  for (const [i, id] of order.entries()) if (x.m & (1 << i) && !t.s.includes(id)) { t.s.push(id); more++; }
  if (x.rb) t.rb = 1;
}
await fs.writeFile(CAT, JSON.stringify(cat));
console.log(`Catalogue: ${more} more service listings filled in.`);

// Film series (data/collections.json, written by fetch.mjs): where each part streams, from this week's catalogue and index.
const COLS = new URL("../data/collections.json", import.meta.url);
try {
  const cols = JSON.parse(await fs.readFile(COLS, "utf8"));
  const svcOf = COL.servicesFrom(cat.titles, out);
  COL.refill(cols.c || [], k => { const w = svcOf(k); return w || (all.get(k) ? {s: order.filter((id, i) => all.get(k).m & (1 << i)), rb: all.get(k).rb} : null); });
  await fs.writeFile(COLS, JSON.stringify(cols));
  console.log(`Collections: services filled in for ${(cols.c || []).length} series.`);
} catch (e) { if (e.code !== "ENOENT") console.warn(`! Collections not updated: ${e.message}`); }

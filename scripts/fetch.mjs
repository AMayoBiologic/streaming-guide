// Builds data/catalogue.json: the most popular films and series on each
// Australian streaming service, from TMDB (watch-provider data by JustWatch).
// Run: TMDB_API_KEY=... node scripts/fetch.mjs
import fs from "node:fs/promises";
import zlib from "node:zlib";
import {credits, seasonYears} from "./credits.mjs";
import {createRequire} from "node:module";
const COL = createRequire(import.meta.url)("../collections.js");
const ROT = createRequire(import.meta.url)("../rotation.js");     // seasonShape(): a season's finale date and release pattern

const KEY = process.env.TMDB_API_KEY;
if (!KEY) { console.error("Set TMDB_API_KEY (a TMDB API key or read access token)."); process.exit(1); }
const BEARER = KEY.length > 40;          // v4 read access tokens are long JWTs
const REGION = "AU";
const PAGES = Number(process.env.PAGES || 15);   // 20 titles a page, per service, per type, per sort (trending and all-time)
const WELL_KNOWN = Number(process.env.WELL_KNOWN || 500);   // votes: every streaming title at least this well known is kept
const MAX_PAGES = Number(process.env.MAX_PAGES || 80);      // a ceiling on the well-known pass per service and type

const GENRES = ["Action","Adventure","Animation","Comedy","Crime","Documentary","Drama","Family","Fantasy","History",
  "Horror","Kids","Music","Mystery","Reality","Romance","Sci-Fi","Thriller","War","Western"];
const GENRE_MAP = {
  28:["Action"],12:["Adventure"],16:["Animation"],35:["Comedy"],80:["Crime"],99:["Documentary"],18:["Drama"],
  10751:["Family"],14:["Fantasy"],36:["History"],27:["Horror"],10402:["Music"],9648:["Mystery"],10749:["Romance"],
  878:["Sci-Fi"],53:["Thriller"],10752:["War"],37:["Western"],
  10759:["Action","Adventure"],10762:["Kids"],10764:["Reality"],10765:["Sci-Fi","Fantasy"],10766:["Drama"],10768:["War"]
};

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
  for (let attempt = 0; attempt < 5; attempt++) {
    let r;
    try { r = await fetch(u, {headers: BEARER ? {Authorization: `Bearer ${KEY}`} : {}}); }
    catch { await sleep(1500 * (attempt + 1)); continue; }
    if (r.ok) return r.json();
    if (r.status === 429 || r.status >= 500) { await sleep(1500 * (attempt + 1)); continue; }
    throw new Error(`TMDB answered ${r.status} for ${path}`);   // never print the URL: it can carry the key
  }
  throw new Error(`TMDB kept failing for ${path}`);
}

const services = JSON.parse(await fs.readFile(new URL("../services.json", import.meta.url), "utf8")).filter(s => !s.sport);   // sport services (Kayo, Stan Sport) have no film or TV catalogue: the app reads them from services.json itself
const titles = new Map();
const wide = new Set();      // "key|service" first found by the wider passes: already there, not new arrivals

for (const [type, kind] of [["movie", "m"], ["tv", "s"]]) {
  const providers = (await api(`/watch/providers/${type}`, {watch_region: REGION})).results || [];
  for (const svc of services) {
    const re = new RegExp(svc.match, "i");
    const mine = providers.filter(p => re.test(p.provider_name) && !/channel/i.test(p.provider_name));
    if (!mine.length) { console.warn(`! ${svc.name}: no ${type} provider found in ${REGION}`); continue; }
    console.log(`${svc.name} (${type}): ${mine.map(p => p.provider_name).join(", ")}`);
    let got = 0;
    const pages = Math.min(PAGES, svc.pages || PAGES);       // big free-with-ads libraries keep only their best-known titles
    // Three passes per service: what's popular now; the most-voted, carried on past `pages` while titles still have
    // WELL_KNOWN votes or more (so well-known titles on big libraries aren't left to Search alone); and titles made in
    // Australia, which get few TMDB votes (The Castle, Heartbreak High), down to 20 votes.
    const passes = [
      {sort_by: "popularity.desc", min: pages, max: pages},
      {sort_by: "vote_count.desc", min: pages, max: MAX_PAGES, until: WELL_KNOWN},     // free libraries too: a well-known free film is worth knowing about
      {sort_by: "vote_count.desc", with_origin_country: "AU", min: 1, max: svc.pages ? 2 : 10, until: 20},
    ];
    for (const {min, max, until, ...extra} of passes) for (let page = 1; page <= max; page++) {
      const d = await api(`/discover/${type}`, {
        watch_region: REGION, with_watch_providers: mine.map(p => p.provider_id).join("|"),
        with_watch_monetization_types: "flatrate|ads|free", ...extra,
        include_adult: "false", language: "en-AU", page
      });
      const wideNow = !!extra.with_origin_country || page > pages;   // found only by the wider passes
      for (const x of d.results || []) {
        const name = x.title || x.name || "", date = x.release_date || x.first_air_date || "";
        if ((x.genre_ids || []).some(id => id === 10767 || id === 10763) || /^WWE\b|\bwrestling\b/i.test(name)) continue;
        if (date > TODAY || !/[A-Za-z0-9]/.test(name)) continue;
        const key = kind + x.id;
        let t = titles.get(key);
        if (!t) {
          const g = [...new Set((x.genre_ids || []).flatMap(id => GENRE_MAP[id] || []))].map(n => GENRES.indexOf(n));
          t = {i: x.id, t: kind, n: x.title || x.name, y: Number((x.release_date || x.first_air_date || "").slice(0, 4)) || null,
            g, r: x.vote_count >= 20 ? Math.round(x.vote_average * 10) / 10 : null, v: x.vote_count || 0,
            pop: Math.round(x.popularity * 10) / 10, p: x.poster_path || null, b: (x.vote_count || 0) >= 150 ? x.backdrop_path || null : null,
            l: x.original_language || null, ...(x.origin_country?.[0] ? {oc: x.origin_country[0]} : {}), s: []};   // overviews live in data/t/NN.json
          titles.set(key, t);
        }
        if (!t.s.includes(svc.id)) { t.s.push(svc.id); got++; if (wideNow) wide.add(key + "|" + svc.id); }
      }
      if (page >= (d.total_pages || 1)) break;
      if (until && page >= min && ((d.results || []).at(-1)?.vote_count || 0) < until) break;
      await sleep(40);
    }
    console.log(`  ${got} titles`);
  }
}

if (titles.size < 200) { console.error(`Only ${titles.size} titles found; keeping the old catalogue.`); process.exit(1); }

// data/manual.json: titles TMDB's watch data misses, each checked by hand with a source and date
// ({titles: [{k: "s2354", n: "Home and Away", s: ["7plus"], src, checked}]}). Their own TMDB record gives the rest.
let manual = [];
try { manual = JSON.parse(await fs.readFile(new URL("../data/manual.json", import.meta.url), "utf8")).titles || []; } catch {}
for (const e of manual) {
  if (e.checked && daysAgo(e.checked) > 90) console.warn(`! Hand-checked title ${e.k} (${e.n || "?"}) was last checked ${e.checked}, over 90 days ago: check it again.`);
  const kind = e.k[0], id = Number(e.k.slice(1)), svcs = (e.s || []).filter(x => services.some(s => s.id === x));
  if (!svcs.length) continue;
  let t = titles.get(e.k);
  if (!t) {
    try {
      const x = await api(`/${kind === "m" ? "movie" : "tv"}/${id}`, {language: "en-AU"});
      const g = [...new Set((x.genres || []).flatMap(y => GENRE_MAP[y.id] || []))].map(n => GENRES.indexOf(n));
      t = {i: id, t: kind, n: x.title || x.name || e.n, y: Number((x.release_date || x.first_air_date || "").slice(0, 4)) || null,
        g, r: x.vote_count >= 20 ? Math.round(x.vote_average * 10) / 10 : null, v: x.vote_count || 0,
        pop: Math.round((x.popularity || 0) * 10) / 10, p: x.poster_path || null, b: (x.vote_count || 0) >= 150 ? x.backdrop_path || null : null,
        l: x.original_language || null, ...(x.origin_country?.[0] ? {oc: x.origin_country[0]} : {}), s: []};
      titles.set(e.k, t);
      for (const x of svcs) wide.add(e.k + "|" + x);
    } catch (err) { console.warn(`! Manual title ${e.k}: ${err.message}`); continue; }
  }
  for (const x of svcs) if (!t.s.includes(x)) t.s.push(x);
  t.mn = e.checked || 1;                                       // hand-checked (the date); the refresh never removes these services
}
// One title per name: a near-unknown duplicate (1 vote or none) of a better-known title is dropped.
{
  const norm = n => n.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const best = new Map();
  for (const t of titles.values()) { const n = norm(t.n); if ((best.get(n)?.v ?? -1) < t.v) best.set(n, t); }
  for (const [k, t] of titles) if (t.v <= 1 && best.get(norm(t.n)) !== t) titles.delete(k);
}
console.log(`Catalogue: ${titles.size} titles (${manual.length} hand-checked).`);

// All or nothing: if the whole catalogue, or any one service, came back much smaller than last week's, something
// went wrong upstream (a provider renamed, TMDB having a bad day). Stop before writing anything, so the old files stay.
// Per-service counts are what this script found, before index.mjs fills in more services, so they're stored in
// the catalogue as `fetched` and compared like with like. (Older catalogues without it: count only listings
// seen.json shows this script found.) ALLOW_DROP=1 skips the check for a deliberate change.
const fetched = {total: titles.size, s: {}};
for (const t of titles.values()) for (const id of t.s) fetched.s[id] = (fetched.s[id] || 0) + 1;
{
  let old = null, oldSeen = null;
  try { old = JSON.parse(await fs.readFile(new URL("../data/catalogue.json", import.meta.url), "utf8")); } catch {}
  if (old && !old.sample && old.titles?.length) {
    let prevS = old.fetched?.s;
    if (!prevS) {
      try { oldSeen = JSON.parse(await fs.readFile(new URL("../data/seen.json", import.meta.url), "utf8")).t; } catch {}
      prevS = {};
      for (const t of old.titles) for (const id of t.s) if (!oldSeen || oldSeen[t.t + t.i]?.[id]) prevS[id] = (prevS[id] || 0) + 1;
    }
    const prevTotal = old.titles.length, bad = [];
    if (fetched.total < prevTotal * 0.8) bad.push(`all services: ${fetched.total} titles, last time ${prevTotal}`);
    for (const svc of services) { const was = prevS[svc.id] || 0, now = fetched.s[svc.id] || 0;
      if (was && now < was * 0.8) bad.push(`${svc.name} (${svc.id}): ${now} titles, last time ${was}`); }
    if (bad.length) {
      for (const b of bad) console.error(`! Dropped below 80% of last time: ${b}`);
      if (process.env.ALLOW_DROP === "1") console.warn("ALLOW_DROP=1: writing anyway.");
      else { console.error("Keeping the old catalogue. If the drop is real, run again with ALLOW_DROP=1."); process.exit(1); }
    }
  }
}

// Per-title details, cached so each title is fetched once (series still airing are re-read weekly for next-episode dates).
//   data/details.json  small fields merged into the catalogue:
//     m: rt = runtime (min), c = AU rating.  s: ss seasons, ep episodes, er min/episode, en ended (1/0), c = AU rating,
//     nx = next episode air date, nxs/nxe = its season/episode number, nxf = that season's finale date (when TMDB dates
//     every episode), nxd = 1 when the whole season comes out on one day.
//   data/t/NN.json     the rest, loaded by the app when a title is opened (NN = TMDB id % 100):
//     ov full overview, tg tagline, cast (top 10), by (director or creators), tr YouTube trailer key,
//     cp/bp photo paths for cast/by, sy series: the year each season first aired (scripts/credits.mjs).
//   Cache version: films 4, series 5 (series moved to 5 when episode lengths became the median runtime, so each
//   series is read again once; films keep their v4 entries).
//   Films also keep co = the TMDB collection (film series) they belong to, if any; it lands in the catalogue too.
const CACHE_V = {m: 6, s: 6};          // films bumped to 5 for their country, to 6 for their collection (each film read once more)
const DETAILS = new URL("../data/details.json", import.meta.url);
const SHARDS = new URL("../data/t/", import.meta.url);
await fs.mkdir(SHARDS, {recursive: true});
let cache = {};
try { cache = JSON.parse(await fs.readFile(DETAILS, "utf8")); } catch {}
const shards = {};
for (let n = 0; n < 100; n++) { try { shards[n] = JSON.parse(await fs.readFile(new URL(`${n}.json`, SHARDS), "utf8")); } catch { shards[n] = {}; } }
// Titles fetched before photos and season years were kept get them over a few weekly runs, not all at once.
let backfill = Number(process.env.BACKFILL || 3000);
const stale = k => { const c = cache[k], t = titles.get(k);
  if (!c || c.v !== CACHE_V[t.t] || !shards[t.i % 100][k]) return true;
  if (!("cp" in shards[t.i % 100][k]) && backfill > 0) { backfill--; return true; }
  if (t.t === "s" && !c.en && daysAgo(c.at || "2000-01-01") >= 6) return true;   // still airing: next-episode date moves
  return daysAgo(c.at || "2000-01-01") >= 120;                                    // everything else: a light refresh every few months
};
const missing = [...titles.keys()].filter(stale);
console.log(`Details: ${missing.length} to fetch, ${titles.size - missing.length} cached`);
const pickTrailer = vs => {
  const yt = (vs || []).filter(v => v.site === "YouTube" && /Trailer|Teaser/.test(v.type));
  const best = yt.find(v => v.type === "Trailer" && v.official) || yt.find(v => v.type === "Trailer") || yt[0];
  return best ? best.key : null;
};
// Minutes an episode: the median of TMDB's episode_run_time list (the first entry is often a long pilot or special);
// with no list, the last episode's runtime if it looks like a normal episode (70 minutes or less).
const median = xs => { const a = xs.filter(x => x > 0).sort((p, q) => p - q), m = a.length >> 1;
  return !a.length ? 0 : a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2); };
const episodeLength = d => median(d.episode_run_time || []) || (d.last_episode_to_air?.runtime <= 70 ? d.last_episode_to_air.runtime : 0) || 0;
const lengthGuessed = d => !median(d.episode_run_time || []);
let done = 0;
async function worker() {
  while (missing.length) {
    const k = missing.pop(), t = titles.get(k), movie = t.t === "m";
    try {
      const d = await api(`/${movie ? "movie" : "tv"}/${t.i}`, {language: "en-AU",
        append_to_response: movie ? "videos,credits,release_dates,recommendations" : "videos,credits,content_ratings,external_ids,recommendations", include_video_language: "en,null"});
      const im = (movie ? d.imdb_id : d.external_ids?.imdb_id) || "";
      let c = "";
      if (movie) { const au = (d.release_dates?.results || []).find(r => r.iso_3166_1 === "AU");
        c = (au?.release_dates || []).map(r => r.certification).find(Boolean) || ""; }
      else c = (d.content_ratings?.results || []).find(r => r.iso_3166_1 === "AU")?.rating || "";
      const nx = d.next_episode_to_air;
      // The season with the next episode: every episode's date gives its finale (nxf) and whether it all comes out on
      // one day (nxd), so the plan can time a binge to when the season is finished. One extra call, airing series only.
      let shape = {};
      if (!movie && nx?.air_date && nx.season_number > 0) {
        try { shape = ROT.seasonShape(await api(`/tv/${t.i}/season/${nx.season_number}`, {language: "en-AU"})); } catch (e) { shape = {}; }
      }
      const eps = movie ? null : (d.seasons || []).filter(x => x.season_number > 0).sort((a, b) => a.season_number - b.season_number).map(x => x.episode_count || 0);
      const oc = d.origin_country?.[0] || d.production_countries?.[0]?.iso_3166_1 || "";   // films have no origin_country
      const co = movie && Number.isInteger(d.belongs_to_collection?.id) ? d.belongs_to_collection.id : 0;
      cache[k] = movie ? {v: CACHE_V.m, at: TODAY, rt: d.runtime || 0, c, ...(im ? {im} : {}), ...(oc ? {oc} : {}), ...(co ? {co} : {})}
        : {v: CACHE_V.s, at: TODAY, ...(im ? {im} : {}), ...(oc ? {oc} : {}), ...(eps?.length ? {eps} : {}), ss: d.number_of_seasons || 0, ep: d.number_of_episodes || 0,
           er: Math.min(70, episodeLength(d)), ...(lengthGuessed(d) ? {erg: 1} : {}),
           en: /ended|canceled/i.test(d.status || "") ? 1 : 0, c,
           ...(nx?.air_date ? {nx: nx.air_date, nxs: nx.season_number, nxe: nx.episode_number, ...shape} : {})};
      const cr = credits(d, movie), sy = movie ? null : seasonYears(d);
      shards[t.i % 100][k] = {ov: (d.overview || "").trim(), tg: (d.tagline || "").trim(), ...cr, ...(sy ? {sy} : {}), tr: pickTrailer(d.videos?.results),
        rec: (d.recommendations?.results || []).slice(0, 16).map(x => (x.media_type === "tv" ? "s" : x.media_type === "movie" ? "m" : t.t) + x.id)};
    } catch (e) { if (!cache[k]) cache[k] = {x: 1, at: TODAY}; }
    if (++done % 500 === 0) console.log(`  ${done} details`);
  }
}
await Promise.all(Array.from({length: 8}, worker));
// IMDb ratings from IMDb's public dataset (title.ratings.tsv.gz, refreshed daily by IMDb), matched on the IMDb id TMDB gives.
const imdb = new Map();
try {
  const r = await fetch(process.env.IMDB_RATINGS || "https://datasets.imdbws.com/title.ratings.tsv.gz");
  if (!r.ok) throw new Error(`IMDb ratings: ${r.status}`);
  const want = new Set(Object.values(cache).map(d => d.im).filter(Boolean));
  const text = new TextDecoder().decode(zlib.gunzipSync(Buffer.from(await r.arrayBuffer())));
  for (const line of text.split("\n")) { const tab = line.indexOf("\t"); const id = line.slice(0, tab);
    if (want.has(id)) { const [, rt, n] = line.split("\t"); imdb.set(id, [Number(rt), Number(n)]); } }
  console.log(`IMDb ratings: ${imdb.size} matched`);
} catch (e) { console.warn(`! IMDb ratings skipped: ${e.message}`); }
for (const [k, t] of titles) {
  const d = cache[k]; if (!d || d.x) continue;
  const {v, at, im, ...rest} = d; Object.assign(t, rest);
  if (t.er > 70) t.er = 70;
  // Sitcoms with no listed episode length often fall back to a long finale or special (Friends, 48 min): cap at 30.
  // Only classic sitcoms: long seasons (15+ episodes on average), so an hour-long 10-episode comedy-crime show keeps its length.
  if (t.t === "s" && t.erg && t.er > 30 && t.ss && t.ep / t.ss >= 15 && t.g.includes(GENRES.indexOf("Comedy")) && !t.g.includes(GENRES.indexOf("Drama"))) t.er = 25;
  delete t.erg;
  if (t.c) t.c = t.c.replace(/^(MA|R)\s*(\d+)\+?$/i, (m, a, n) => `${a.toUpperCase()} ${n}+`);   // "MA15+" and "MA 15+" are one label
  const ir = im && imdb.get(im);
  if (im) t.im = im;
  if (ir && ir[1] >= 50) { t.ir = ir[0]; t.iv = ir[1]; }
}

// Film series (TMDB collections): data/collections.json, for "Part 2 of 8" on a title page, the series sheet and Search.
// Each collection's parts are read once a month (cached in details.json as "c<id>": name, art, every part id, and the
// parts kept by COL.partsOf), or sooner when a catalogue film names a collection whose cached parts don't list it.
// Services come from the catalogue, else last week's search index; scripts/index.mjs fills them in again from this week's.
// If far fewer series come out than last time (TMDB having a bad day), the old file stays.
const COLS_V = 1, COLS_FILE = new URL("../data/collections.json", import.meta.url);
const colFilms = new Map();                                    // collection id → catalogue films in it
for (const [k, t] of titles) if (t.t === "m" && Number.isInteger(t.co)) { if (!colFilms.has(t.co)) colFilms.set(t.co, []); colFilms.get(t.co).push(k); }
const colStale = id => { const c = cache["c" + id];
  if (!c || c.v !== COLS_V || daysAgo(c.at || "2000-01-01") >= 30) return true;
  return daysAgo(c.at) >= 7 && colFilms.get(id).some(k => !c.all.includes(Number(k.slice(1))));
};
const colTodo = [...colFilms.keys()].filter(colStale);
console.log(`Collections: ${colFilms.size} in the catalogue, ${colTodo.length} to fetch`);
await Promise.all(Array.from({length: 8}, async () => {
  while (colTodo.length) {
    const id = colTodo.pop();
    try {
      const d = await api(`/collection/${id}`, {language: "en-AU"});
      cache["c" + id] = {v: COLS_V, at: TODAY, n: d.name || "", p: d.poster_path || null, b: d.backdrop_path || null,
        all: (d.parts || []).map(x => x.id).filter(Number.isInteger), parts: COL.partsOf(d)};
    } catch (e) { /* keep last month's copy, if any */ }
  }
}));
for (const k of Object.keys(cache)) if (k[0] === "c" && !colFilms.has(Number(k.slice(1)))) delete cache[k];   // series no longer in the catalogue
let allIndex = null;
try { allIndex = JSON.parse(await fs.readFile(new URL("../data/all.json", import.meta.url), "utf8")); } catch {}
const collections = COL.build([...colFilms.keys()].map(id => cache["c" + id] && cache["c" + id].n ? {id, ...cache["c" + id]} : null).filter(Boolean),
  COL.servicesFrom([...titles.values()], allIndex), TODAY);
let colsKeep = false;
{
  let prev = null; try { prev = JSON.parse(await fs.readFile(COLS_FILE, "utf8")); } catch {}
  const was = prev?.c?.length || 0;
  if (was && collections.length < was * 0.8 && process.env.ALLOW_DROP !== "1") {
    colsKeep = true; console.warn(`! Collections: ${collections.length} series, last time ${was}; keeping the old file.`);
  } else console.log(`Collections: ${collections.length} series of two or more films (${collections.reduce((n, c) => n + c.parts.length, 0)} films)`);
}

// When each title first showed up on each service. The first run is the baseline, so only later arrivals count as new.
const SEEN = new URL("../data/seen.json", import.meta.url);
let seen = null;
try { seen = JSON.parse(await fs.readFile(SEEN, "utf8")); } catch {}
const baseline = !seen;
seen ||= {base: TODAY, t: {}};
for (const [k, t] of titles) {
  const e = seen.t[k] ||= {};
  for (const id of t.s) if (!e[id]) e[id] = baseline || wide.has(k + "|" + id) ? seen.base : TODAY;
  const fresh = Object.entries(e).filter(([id, d]) => t.s.includes(id) && d > seen.base && daysAgo(d) <= 60);
  if (fresh.length) t.a = Object.fromEntries(fresh);
}

await fs.mkdir(new URL("../data/", import.meta.url), {recursive: true});
await fs.writeFile(DETAILS, JSON.stringify(cache));
await fs.writeFile(SEEN, JSON.stringify(seen));
if (!colsKeep) await fs.writeFile(COLS_FILE, JSON.stringify({v: 1, updated: TODAY, c: collections}));
for (const [n, sh] of Object.entries(shards)) await fs.writeFile(new URL(`${n}.json`, SHARDS), JSON.stringify(sh));
const out = {
  updated: TODAY, sample: false, region: REGION, genres: GENRES, newSince: seen.base, fetched,
  services: services.map(({match, ...s}) => s),
  titles: [...titles.values()].sort((a, b) => b.pop - a.pop)
};
await fs.writeFile(new URL("../data/catalogue.json", import.meta.url), JSON.stringify(out));
console.log(`Wrote ${out.titles.length} titles.`);

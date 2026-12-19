// Builds data/catalogue.json: the most popular films and series on each
// Australian streaming service, from TMDB (watch-provider data by JustWatch).
// Run: TMDB_API_KEY=... node scripts/fetch.mjs
import fs from "node:fs/promises";

const KEY = process.env.TMDB_API_KEY;
if (!KEY) { console.error("Set TMDB_API_KEY (a TMDB API key or read access token)."); process.exit(1); }
const BEARER = KEY.length > 40;          // v4 read access tokens are long JWTs
const REGION = "AU";
const PAGES = Number(process.env.PAGES || 15);   // 20 titles a page, per service, per type, per sort (trending and all-time)

const GENRES = ["Action","Adventure","Animation","Comedy","Crime","Documentary","Drama","Family","Fantasy","History",
  "Horror","Kids","Music","Mystery","Reality","Romance","Sci-Fi","Thriller","War","Western"];
const GENRE_MAP = {
  28:["Action"],12:["Adventure"],16:["Animation"],35:["Comedy"],80:["Crime"],99:["Documentary"],18:["Drama"],
  10751:["Family"],14:["Fantasy"],36:["History"],27:["Horror"],10402:["Music"],9648:["Mystery"],10749:["Romance"],
  878:["Sci-Fi"],53:["Thriller"],10752:["War"],37:["Western"],
  10759:["Action","Adventure"],10762:["Kids"],10764:["Reality"],10765:["Sci-Fi","Fantasy"],10766:["Drama"],10768:["War"]
};

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function api(path, params = {}) {
  const u = new URL("https://api.themoviedb.org/3" + path);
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

const services = JSON.parse(await fs.readFile(new URL("../services.json", import.meta.url), "utf8"));
const titles = new Map();

for (const [type, kind] of [["movie", "m"], ["tv", "s"]]) {
  const providers = (await api(`/watch/providers/${type}`, {watch_region: REGION})).results || [];
  for (const svc of services) {
    const re = new RegExp(svc.match, "i");
    const mine = providers.filter(p => re.test(p.provider_name) && !/channel/i.test(p.provider_name));
    if (!mine.length) { console.warn(`! ${svc.name}: no ${type} provider found in ${REGION}`); continue; }
    console.log(`${svc.name} (${type}): ${mine.map(p => p.provider_name).join(", ")}`);
    let got = 0;
    for (const sort of ["popularity.desc", "vote_count.desc"]) for (let page = 1; page <= PAGES; page++) {
      const d = await api(`/discover/${type}`, {
        watch_region: REGION, with_watch_providers: mine.map(p => p.provider_id).join("|"),
        with_watch_monetization_types: "flatrate|ads|free", sort_by: sort,
        include_adult: "false", language: "en-AU", page
      });
      for (const x of d.results || []) {
        const key = kind + x.id;
        let t = titles.get(key);
        if (!t) {
          const g = [...new Set((x.genre_ids || []).flatMap(id => GENRE_MAP[id] || []))].map(n => GENRES.indexOf(n));
          const o = (x.overview || "").trim();
          t = {i: x.id, t: kind, n: x.title || x.name, y: Number((x.release_date || x.first_air_date || "").slice(0, 4)) || null,
            g, r: x.vote_count >= 20 ? Math.round(x.vote_average * 10) / 10 : null, v: x.vote_count || 0,
            pop: Math.round(x.popularity * 10) / 10, p: x.poster_path || null, b: x.backdrop_path || null,
            l: x.original_language || null,
            o: o.length > 180 ? o.slice(0, 177).replace(/\s+\S*$/, "") + "…" : o, s: []};
          titles.set(key, t);
        }
        if (!t.s.includes(svc.id)) { t.s.push(svc.id); got++; }
      }
      if (page >= (d.total_pages || 1)) break;
      await sleep(40);
    }
    console.log(`  ${got} titles`);
  }
}

if (titles.size < 200) { console.error(`Only ${titles.size} titles found; keeping the old catalogue.`); process.exit(1); }

// Runtimes and episode counts, cached in data/details.json so each title is fetched once.
// m: rt = runtime (min). s: ss = seasons, ep = episodes, er = minutes per episode, en = ended (1/0).
const DETAILS = new URL("../data/details.json", import.meta.url);
let cache = {};
try { cache = JSON.parse(await fs.readFile(DETAILS, "utf8")); } catch {}
const missing = [...titles.keys()].filter(k => !cache[k]);
console.log(`Details: ${missing.length} to fetch, ${titles.size - missing.length} cached`);
let done = 0;
async function worker() {
  while (missing.length) {
    const k = missing.pop(), t = titles.get(k);
    try {
      const d = await api(`/${t.t === "m" ? "movie" : "tv"}/${t.i}`, {language: "en-AU"});
      cache[k] = t.t === "m" ? {rt: d.runtime || 0}
        : {ss: d.number_of_seasons || 0, ep: d.number_of_episodes || 0,
           er: (d.episode_run_time || [])[0] || d.last_episode_to_air?.runtime || 0,
           en: /ended|canceled/i.test(d.status || "") ? 1 : 0};
    } catch (e) { cache[k] = {x: 1}; }
    if (++done % 500 === 0) console.log(`  ${done} details`);
  }
}
await Promise.all(Array.from({length: 8}, worker));
for (const [k, t] of titles) { const d = cache[k]; if (d && !d.x) Object.assign(t, d); }
await fs.mkdir(new URL("../data/", import.meta.url), {recursive: true});
await fs.writeFile(DETAILS, JSON.stringify(cache));
const out = {
  updated: new Date().toISOString().slice(0, 10), sample: false, region: REGION, genres: GENRES,
  services: services.map(({match, ...s}) => s),
  titles: [...titles.values()].sort((a, b) => b.pop - a.pop)
};
await fs.mkdir(new URL("../data/", import.meta.url), {recursive: true});
await fs.writeFile(new URL("../data/catalogue.json", import.meta.url), JSON.stringify(out));
console.log(`Wrote ${out.titles.length} titles.`);

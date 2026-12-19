// A stand-in for the TMDB API, for testing the refresh scripts without a key. It serves this repo's own catalogue
// and search index back as discover pages and title details, plus a handful of film series as collections.
// The series below are test fixtures: real films (ids as in the catalogue), dates as TMDB lists them as far as we know,
// but never published by themselves; the weekly refresh reads the real /collection answers.
//
// Run it on a COPY of the repo (the scripts write into data/):
//   node scripts/mock-tmdb.mjs 8899 &
//   TMDB_API_KEY=mock TMDB_BASE=http://localhost:8899/3 IMDB_RATINGS=http://localhost:8899/imdb node scripts/fetch.mjs
//   TMDB_API_KEY=mock TMDB_BASE=http://localhost:8899/3 MIN_INDEX=1000 node scripts/index.mjs
//   node scripts/manifest.mjs
// MOCK_SHRINK=0.5 serves half of every discover answer (to see the 80% guard stop a refresh).
// GET /stats gives the number of calls by kind.
import http from "node:http";
import fs from "node:fs";

const PORT = Number(process.argv[2] || 8899);
const SHRINK = Number(process.env.MOCK_SHRINK || 1);
const root = new URL("../", import.meta.url);
const read = f => JSON.parse(fs.readFileSync(new URL(f, root), "utf8"));
const services = read("services.json"), cat = read("data/catalogue.json");
let all = null; try { all = read("data/all.json"); } catch {}

// One provider per service, named so each service's `match` pattern finds it; plus two digital stores (rent or buy).
const NAMES = {netflix: "Netflix", stan: "Stan", disney: "Disney Plus", hbomax: "HBO Max", binge: "Binge", prime: "Amazon Prime Video",
  apple: "Apple TV Plus", paramount: "Paramount Plus", foxtel: "Foxtel Now", britbox: "BritBox", hayu: "hayu", docplay: "DocPlay",
  crunchyroll: "Crunchyroll", iview: "ABC iview", sbs: "SBS On Demand", "7plus": "7plus", "9now": "9Now", 10: "10play", tubi: "Tubi TV", plex: "Plex"};
const providers = services.map((s, i) => ({provider_id: 1000 + i, provider_name: NAMES[s.id] || s.name}));
providers.push({provider_id: 2, provider_name: "Apple TV Store"}, {provider_id: 3, provider_name: "Google Play Movies"});
const svcOfProvider = new Map(services.map((s, i) => [1000 + i, s.id]));

const GENRE_ID = {Action: 28, Adventure: 12, Animation: 16, Comedy: 35, Crime: 80, Documentary: 99, Drama: 18, Family: 10751, Fantasy: 14,
  History: 36, Horror: 27, Music: 10402, Mystery: 9648, Romance: 10749, "Sci-Fi": 878, Thriller: 53, War: 10752, Western: 37, Kids: 10762, Reality: 10764};

// Everything the mock knows: catalogue titles in full, index titles with their services.
const U = [];
for (const t of cat.titles) U.push({kind: t.t, id: t.i, n: t.n, y: t.y, v: t.v, r: t.r, pop: t.pop, p: t.p, b: t.b, l: t.l, oc: t.oc, s: t.s, rb: t.rb,
  g: (t.g || []).map(i => GENRE_ID[cat.genres[i]]).filter(Boolean), rt: t.rt, c: t.c, im: t.im, ss: t.ss, ep: t.ep, er: t.er, eps: t.eps, en: t.en});
const inCat = new Set(U.map(x => x.kind + x.id));
if (all) for (let j = 0; j < all.id.length; j++) {
  const id = all.id[j], kind = id < 0 ? "s" : "m", m = all.m[j];
  if (inCat.has(kind + Math.abs(id))) continue;
  U.push({kind, id: Math.abs(id), n: all.n[j], y: all.y[j], v: all.v[j], pop: Math.min(50, all.v[j] / 100), p: all.p[j] ? `/${all.p[j]}.jpg` : null,
    s: all.svcs.filter((x, i) => m & (1 << i)), rb: m & (1 << 30) ? 1 : 0, g: []});
}
const byKey = new Map(U.map(x => [x.kind + x.id, x]));

// Film series (TMDB /collection/{id}). Parts as TMDB lists them, including one not out yet and one with no date.
const part = (id, title, release_date, extra = {}) => ({id, title, release_date, media_type: "movie", adult: false,
  poster_path: byKey.get("m" + id)?.p || null, vote_count: byKey.get("m" + id)?.v || 0, ...extra});
const COLLECTIONS = {
  1241: {name: "Harry Potter Collection", parts: [[671, "Harry Potter and the Philosopher's Stone", "2001-11-16"], [672, "Harry Potter and the Chamber of Secrets", "2002-11-13"],
    [673, "Harry Potter and the Prisoner of Azkaban", "2004-05-31"], [674, "Harry Potter and the Goblet of Fire", "2005-11-16"], [675, "Harry Potter and the Order of the Phoenix", "2007-06-28"],
    [767, "Harry Potter and the Half-Blood Prince", "2009-07-07"], [12444, "Harry Potter and the Deathly Hallows: Part 1", "2010-11-17"], [12445, "Harry Potter and the Deathly Hallows: Part 2", "2011-07-12"]]},
  726871: {name: "Dune Collection", parts: [[693134, "Dune: Part Two", "2024-02-27"], [438631, "Dune", "2021-09-15"], [1170608, "Dune: Part Three", "2026-12-16"]]},
  10194: {name: "Toy Story Collection", parts: [[862, "Toy Story", "1995-11-22"], [863, "Toy Story 2", "1999-10-30"], [10193, "Toy Story 3", "2010-06-16"], [301528, "Toy Story 4", "2019-06-19"], [1084244, "Toy Story 5", "2026-06-17"]]},
  8945: {name: "Mad Max Collection", parts: [[9659, "Mad Max", "1979-04-12"], [8810, "Mad Max 2", "1981-12-24"], [9355, "Mad Max Beyond Thunderdome", "1985-06-29"], [76341, "Mad Max: Fury Road", "2015-05-13"], [786892, "Furiosa: A Mad Max Saga", "2024-05-22"]]},
  404609: {name: "John Wick Collection", parts: [[245891, "John Wick", "2014-10-22"], [324552, "John Wick: Chapter 2", "2017-02-08"], [458156, "John Wick: Chapter 3 - Parabellum", "2019-05-15"], [603692, "John Wick: Chapter 4", "2023-03-22"], [541671, "Ballerina", "2025-06-04"]]},
  87096: {name: "Avatar Collection", parts: [[19995, "Avatar", "2009-12-15"], [76600, "Avatar: The Way of Water", "2022-12-14"], [83533, "Avatar: Fire and Ash", "2025-12-17"], [216527, "Avatar 4", "2029-12-19"], [393209, "Avatar 5", ""]]},
  119: {name: "The Lord of the Rings Collection", parts: [[120, "The Lord of the Rings: The Fellowship of the Ring", "2001-12-18"], [121, "The Lord of the Rings: The Two Towers", "2002-12-18"], [122, "The Lord of the Rings: The Return of the King", "2003-12-17"]]},
  383931: {name: "Paddington Collection", parts: [[116149, "Paddington", "2014-11-24"], [346648, "Paddington 2", "2017-11-09"], [516729, "Paddington in Peru", "2024-11-08"]]},
  264: {name: "Back to the Future Collection", parts: [[105, "Back to the Future", "1985-07-03"], [165, "Back to the Future Part II", "1989-11-22"], [196, "Back to the Future Part III", "1990-05-25"]]},
  2344: {name: "The Matrix Collection", parts: [[603, "The Matrix", "1999-03-31"], [604, "The Matrix Reloaded", "2003-05-15"], [605, "The Matrix Revolutions", "2003-11-05"], [624860, "The Matrix Resurrections", "2021-12-16"]]},
  2150: {name: "Shrek Collection", parts: [[808, "Shrek", "2001-05-18"], [809, "Shrek 2", "2004-05-19"], [810, "Shrek the Third", "2007-05-17"], [10192, "Shrek Forever After", "2010-05-16"]]},
};
const filmCol = new Map();
for (const [id, c] of Object.entries(COLLECTIONS)) for (const [fid] of c.parts) filmCol.set(fid, {id: Number(id), name: c.name, poster_path: byKey.get("m" + c.parts[0][0])?.p || null, backdrop_path: byKey.get("m" + c.parts[0][0])?.b || null});

const calls = {};
const json = (res, code, body) => { res.writeHead(code, {"content-type": "application/json"}); res.end(JSON.stringify(body)); };
const asResult = x => ({id: x.id, [x.kind === "m" ? "title" : "name"]: x.n, [x.kind === "m" ? "release_date" : "first_air_date"]: x.y ? `${x.y}-06-01` : "",
  genre_ids: x.g || [], vote_count: x.v || 0, vote_average: x.r || 6, popularity: x.pop || 0, poster_path: x.p || null, backdrop_path: x.b || null,
  original_language: x.l || "en", origin_country: x.oc ? [x.oc] : []});

http.createServer((req, res) => {
  const u = new URL(req.url, "http://localhost"), path = u.pathname.replace(/^\/3/, ""), q = Object.fromEntries(u.searchParams);
  const kind = path.split("/")[1] || "?"; calls[kind] = (calls[kind] || 0) + 1;
  let m;
  if (path === "/stats") return json(res, 200, calls);
  if (u.pathname === "/imdb") return json(res, 404, {});
  if ((m = path.match(/^\/watch\/providers\/(movie|tv)$/))) return json(res, 200, {results: providers});
  if ((m = path.match(/^\/discover\/(movie|tv)$/))) {
    const k = m[1] === "movie" ? "m" : "s", ids = String(q.with_watch_providers || "").split("|").map(Number);
    const rentBuy = /rent|buy/.test(q.with_watch_monetization_types || "") && !/flatrate/.test(q.with_watch_monetization_types || "");
    const want = new Set(ids.map(i => svcOfProvider.get(i)).filter(Boolean));
    const lo = q["primary_release_date.gte"] || q["first_air_date.gte"], hi = q["primary_release_date.lte"] || q["first_air_date.lte"];
    let rows = U.filter(x => x.kind === k && (!q.with_watch_providers ? true : rentBuy ? x.rb : x.s.some(id => want.has(id)))
      && (!q.with_origin_country || x.oc === q.with_origin_country) && (!q["vote_count.gte"] || x.v >= Number(q["vote_count.gte"]))
      && (!lo || (x.y && `${x.y}-06-01` >= lo)) && (!hi || (x.y && `${x.y}-06-01` <= hi)));
    rows.sort(q.sort_by === "vote_count.desc" ? (a, b) => b.v - a.v || a.id - b.id : (a, b) => b.pop - a.pop || b.v - a.v || a.id - b.id);
    if (SHRINK < 1) rows = rows.slice(0, Math.floor(rows.length * SHRINK));
    const page = Number(q.page || 1), total_pages = Math.max(1, Math.ceil(rows.length / 20));
    return json(res, 200, {page, total_pages, total_results: rows.length, results: rows.slice((page - 1) * 20, page * 20).map(asResult)});
  }
  if ((m = path.match(/^\/(movie|tv)\/(\d+)$/))) {
    const x = byKey.get((m[1] === "movie" ? "m" : "s") + m[2]);
    if (!x) return json(res, 404, {status_message: "not found"});
    const base = {...asResult(x), overview: `${x.n}: test overview.`, tagline: "", credits: {cast: [], crew: []}, videos: {results: []}, recommendations: {results: []}};
    if (m[1] === "movie") return json(res, 200, {...base, runtime: x.rt || 100, imdb_id: x.im || null, production_countries: x.oc ? [{iso_3166_1: x.oc}] : [],
      release_dates: {results: x.c ? [{iso_3166_1: "AU", release_dates: [{certification: x.c}]}] : []}, belongs_to_collection: filmCol.get(x.id) || null});
    return json(res, 200, {...base, number_of_seasons: x.ss || 1, number_of_episodes: x.ep || 10, episode_run_time: x.er ? [x.er] : [],
      seasons: (x.eps || [10]).map((n, i) => ({season_number: i + 1, episode_count: n})), status: x.en ? "Ended" : "Returning Series",
      external_ids: {imdb_id: x.im || null}, content_ratings: {results: x.c ? [{iso_3166_1: "AU", rating: x.c}] : []}, created_by: []});
  }
  if ((m = path.match(/^\/collection\/(\d+)$/))) {
    const c = COLLECTIONS[m[1]]; if (!c) return json(res, 404, {status_message: "not found"});
    const first = byKey.get("m" + c.parts[0][0]);
    return json(res, 200, {id: Number(m[1]), name: c.name, poster_path: first?.p || null, backdrop_path: first?.b || null,
      parts: c.parts.map(([id, title, d]) => part(id, title, d))});
  }
  json(res, 404, {status_message: "not in the mock"});
}).listen(PORT, () => console.log(`Mock TMDB on http://localhost:${PORT}/3 (${U.length} titles, ${Object.keys(COLLECTIONS).length} collections)`));

// Run: node --test tests/*.test.mjs
// Parsers and matcher for bringing in Netflix, Letterboxd and IMDb history. Fixtures are hand-written.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
const require = createRequire(import.meta.url);
globalThis.GAME = require("../game.js");
const L = require("../lib.js");
const IMP = require("../import.js");
const fx = f => readFileSync(new URL(`./fixtures/${f}`, import.meta.url), "utf8");

// A small made-up catalogue in the app's shape.
const T = [
  {t: "s", i: 66732, n: "Stranger Things", y: 2016, v: 17000, s: ["netflix"], im: "tt4574334", eps: [8, 9, 8, 9, 8], en: 1},
  {t: "s", i: 65494, n: "The Crown", y: 2016, v: 2000, s: ["netflix"], eps: [10, 10, 10, 10, 10, 10], en: 1},
  {t: "s", i: 241554, n: "Baby Reindeer", y: 2024, v: 900, s: ["netflix"], eps: [7], en: 1},
  {t: "s", i: 239770, n: "Squid Game: The Challenge", y: 2023, v: 300, s: ["netflix"], eps: [10, 9], en: 0},
  {t: "s", i: 93405, n: "Squid Game", y: 2021, v: 15000, s: ["netflix"], eps: [9, 7, 6], en: 1},
  {t: "s", i: 83880, n: "Our Planet", y: 2019, v: 700, s: ["netflix"], eps: [8, 4], en: 0},
  {t: "s", i: 71446, n: "Money Heist", y: 2017, v: 19000, s: ["netflix"], eps: [15, 6, 8, 8, 10], en: 1},
  {t: "s", i: 456, n: "The Simpsons", y: 1989, v: 11000, s: ["disney"], im: "tt0096697", eps: [13, 22]},
  {t: "m", i: 661374, n: "Glass Onion: A Knives Out Mystery", y: 2022, v: 6000, s: ["netflix"]},
  {t: "m", i: 24, n: "Kill Bill: Vol. 1", y: 2003, v: 17000, s: ["stan"]},
  {t: "m", i: 426426, n: "Roma", y: 2018, v: 4000, s: ["netflix"]},
  {t: "m", i: 9999, n: "Roma", y: 1972, v: 150, s: []},
  {t: "m", i: 496243, n: "Parasite", y: 2019, v: 18000, s: ["stan"], im: "tt6751668"},
  {t: "m", i: 438631, n: "Dune", y: 2021, v: 12000, s: ["binge"]},
  {t: "m", i: 841, n: "Dune", y: 1984, v: 2500, s: []},
  {t: "m", i: 146, n: "Crouching Tiger, Hidden Dragon", y: 2000, v: 3000, s: []},
  {t: "m", i: 666277, n: "Past Lives", y: 2023, v: 1500, s: ["stan"]},
  {t: "s", i: 2316, n: "The Office", y: 2005, v: 4000, s: ["netflix"]},
  {t: "s", i: 2996, n: "The Office", y: 2001, v: 1200, s: ["binge"]},
  {t: "m", i: 98, n: "Gladiator II", y: 2024, v: 3000, s: []},
  {t: "m", i: 324552, n: "John Wick: Chapter 2", y: 2017, v: 14000, s: ["netflix"]},
  {t: "m", i: 603692, n: "John Wick: Chapter 4", y: 2023, v: 7000, s: ["netflix"]},
];
const key = t => t.t + t.i;
const idx = IMP.makeIndex(T);
const find = name => T.find(t => t.n === name);
const resolveAll = items => items.map(item => ({item, m: IMP.match(idx, item)})).filter(x => x.m?.t).map(x => ({item: x.item, t: x.m.t}));
const ctx = {epsOf: L.epsOf, key};

test("dates: the file decides day-first or month-first", () => {
  assert.equal(IMP.dateOrder(["3/12/2026", "20/11/2026"]), "dmy");
  assert.equal(IMP.dateOrder(["12/19/26", "1/2/26"]), "mdy");
  assert.equal(IMP.dateOrder(["1/2/26"]), "dmy");                      // can't tell: Australian order
  assert.equal(IMP.isoDate("3/12/2026", "dmy"), "2026-12-03");
  assert.equal(IMP.isoDate("12/19/26", "mdy"), "2026-12-19");
  assert.equal(IMP.isoDate("2025-01-04"), "2025-01-04");
  assert.equal(IMP.isoDate("31/31/2026"), null);
  assert.equal(IMP.isoDate(""), null);
});

test("ratings: Letterboxd half stars round up, IMDb tens halve", () => {
  assert.deepEqual(["0.5", "1", "2.5", "3.5", "4.5", "5", "", "0"].map(IMP.lbStars), [1, 1, 3, 4, 5, 5, 0, 0]);
  assert.deepEqual(["1", "2", "5", "6", "7", "8", "9", "10", ""].map(IMP.imdbStars), [1, 1, 3, 3, 4, 4, 5, 5, 0]);
});

test("names: qualifiers, articles and Roman numerals", () => {
  assert.ok(IMP.keys("The Office (US)").includes("office"));
  assert.ok(IMP.keys("Baby Reindeer (Limited Series)").includes("baby reindeer"));
  assert.ok(IMP.keys("Gladiator II").includes("gladiator 2"));
  assert.ok(IMP.keys("Spider-Man").includes("spiderman"));
  assert.ok(IMP.keys("Amélie").includes("amelie"));
});

test("detect: each export is recognised from its columns", () => {
  const d = (f, n) => IMP.detect(L.parseCSV(fx(f)), n || f);
  assert.equal(d("netflix.csv", "NetflixViewingHistory.csv"), "netflix");
  assert.equal(d("lb-watched.csv", "watched.csv"), "lb-watched");
  assert.equal(d("lb-ratings.csv", "ratings.csv"), "lb-ratings");
  assert.equal(d("lb-watchlist.csv", "watchlist.csv"), "lb-watchlist");
  assert.equal(d("imdb-ratings.csv", "ratings.csv"), "imdb-ratings");
  assert.equal(d("imdb-watchlist.csv", "WATCHLIST.csv"), "imdb-list");
  assert.equal(IMP.detect(L.parseCSV("Titel,Datum\nRoma,4.8.26\n"), "x.csv"), "netflix");   // another language
  assert.equal(IMP.detect(L.parseCSV("a,b,c\n1,2,3\n"), "x.csv"), null);
  assert.equal(IMP.readFile("", "x.csv").error, "empty");
  assert.equal(IMP.readFile("a,b,c\n1,2,3\n", "x.csv").error, "unknown");
});

test("Netflix: titles split into show, season and episode", () => {
  assert.deepEqual(IMP.splitNetflix("The Crown: Season 2: Lisa"), {show: "The Crown", season: 2, episode: "Lisa"});
  assert.deepEqual(IMP.splitNetflix("Squid Game: The Challenge: Season 1: Red Light, Green Light"), {show: "Squid Game: The Challenge", season: 1, episode: "Red Light, Green Light"});
  assert.deepEqual(IMP.splitNetflix("Stranger Things: Stranger Things 4: Chapter One: The Hellfire Club"), {show: "Stranger Things", season: 4, episode: "Chapter One: The Hellfire Club"});
  assert.deepEqual(IMP.splitNetflix("Baby Reindeer: Limited Series: Episode 1"), {show: "Baby Reindeer", season: 1, episode: "Episode 1"});
  assert.deepEqual(IMP.splitNetflix("Money Heist: Part 3: Episode 2"), {show: "Money Heist", season: 3, episode: "Episode 2"});
  assert.equal(IMP.splitNetflix("Kill Bill: Vol. 1"), null);                       // nothing after the marker: a film
  assert.equal(IMP.splitNetflix("Glass Onion: A Knives Out Mystery"), null);
  assert.equal(IMP.splitNetflix("Roma"), null);
});

test("Netflix: rows become films and shows with the furthest point seen", () => {
  const r = IMP.readFile(fx("netflix.csv"), "NetflixViewingHistory.csv");
  assert.equal(r.kind, "netflix");
  const by = Object.fromEntries(r.items.map(x => [x.name, x]));
  assert.equal(by["Stranger Things"].kind, "show");
  assert.deepEqual(by["Stranger Things"].seen, {se: 4, ep: 2, total: 3});
  assert.equal(by["Stranger Things"].d, "2026-12-03");
  assert.deepEqual(by["The Crown"].seen, {se: 2, ep: 3, total: 3});
  assert.equal(by["Our Planet"].kind, "show");                                    // the same head twice: episodes
  assert.deepEqual(by["Our Planet"].seen, {se: 0, ep: 0, total: 2});
  assert.equal(by["Glass Onion: A Knives Out Mystery"].kind, "watched");          // watched twice, still one film
  assert.equal(r.items.filter(x => x.name.startsWith("Glass Onion")).length, 1);
  assert.equal(by["Glass Onion: A Knives Out Mystery"].d, "2026-08-25");
  assert.equal(by["Kill Bill: Vol. 1"].kind, "watched");
  assert.equal(r.items.length, 9);
});

test("match: Netflix items find the right titles", () => {
  const r = IMP.readFile(fx("netflix.csv"), "n.csv");
  const m = Object.fromEntries(r.items.map(x => [x.name, IMP.match(idx, x)]));
  assert.equal(m["Stranger Things"].t, find("Stranger Things"));
  assert.equal(m["Squid Game: The Challenge"].t, find("Squid Game: The Challenge"));
  assert.equal(m["Glass Onion: A Knives Out Mystery"].t, find("Glass Onion: A Knives Out Mystery"));
  assert.equal(m["Kill Bill: Vol. 1"].t, find("Kill Bill: Vol. 1"));
  assert.equal(m["Roma"].t.y, 2018);                                               // the one on Netflix
  assert.equal(m["Some Film Nobody Has Heard Of"], null);
});

test("matchAll: films sharing a name before the colon stay films; a real show stays a show", () => {
  const r = IMP.readFile('Title,Date\n"John Wick: Chapter 2",1/12/2026\n"John Wick: Chapter 4",2/12/2026\n"Our Planet: One Planet",3/12/2026\n"Our Planet: Frozen Worlds",4/12/2026\n', "n.csv");
  const got = IMP.matchAll(idx, r.items).map(x => [x.item.name, x.m?.t?.n]);
  assert.deepEqual(got, [["John Wick: Chapter 2", "John Wick: Chapter 2"], ["John Wick: Chapter 4", "John Wick: Chapter 4"], ["Our Planet", "Our Planet"]]);
});

test("match: year, type, IMDb id and ambiguity", () => {
  assert.equal(IMP.match(idx, {name: "Dune", year: 1984, type: "m"}).t.y, 1984);
  assert.equal(IMP.match(idx, {name: "Dune", year: 2021, type: "m"}).t.y, 2021);
  assert.equal(IMP.match(idx, {name: "Dune", year: 1950, type: "m"}), null);       // wrong year: not a guess
  assert.equal(IMP.match(idx, {name: "Anything", im: "tt6751668"}).t, find("Parasite"));
  assert.equal(IMP.match(idx, {name: "Gladiator 2", year: 2024, type: "m"}).t, find("Gladiator II"));
  const office = IMP.match(idx, {src: "imdb", name: "The Office", type: "s"});
  assert.equal(office.options.length, 2);                                          // no year, close in fame: ask
  assert.equal(IMP.match(idx, {src: "netflix", kind: "show", name: "The Office (U.S.)"}).t.y, 2005);   // only one on Netflix
  assert.equal(IMP.match(idx, {name: "Squid Game", type: "m"}), null);             // a show isn't a film
  const twoOffices = [{t: "s", i: 1, n: "Kingdom", y: 2019, v: 1300, eps: [6, 6]}, {t: "s", i: 2, n: "Kingdom", y: 2014, v: 900, eps: [10, 10, 10]}];
  assert.equal(IMP.match(IMP.makeIndex(twoOffices), {src: "imdb", kind: "show", name: "Kingdom", seen: {se: 3, ep: 1}}).t.y, 2014);   // only one has a season 3
});

test("Letterboxd: watched, ratings and watchlist plan together without duplicates", () => {
  const items = ["lb-watched.csv", "lb-ratings.csv", "lb-watchlist.csv"].flatMap(f => IMP.readFile(fx(f), f.replace("lb-", "")).items);
  const notFound = items.filter(x => !IMP.match(idx, x)).map(x => x.name);
  assert.deepEqual(notFound, ["An Imaginary Film"]);
  const p = {log: {}, list: [], hidden: []};
  const ops = IMP.plan(p, resolveAll(items), ctx);
  const op = n => ops.filter(o => o.t === n);
  assert.equal(op(find("Parasite")).length, 1);
  assert.deepEqual([op(find("Parasite"))[0].kind, op(find("Parasite"))[0].r], ["rating", 5]);   // rated and on the watchlist: rated wins
  assert.equal(op(T.find(t => t.n === "Dune" && t.y === 1984))[0].r, 1);
  assert.equal(op(find("Crouching Tiger, Hidden Dragon"))[0].kind, "watched");
  assert.equal(op(find("Past Lives"))[0].kind, "want");
});

test("Letterboxd zip: reads the top-level CSVs, skips deleted/ and other files", async () => {
  const buf = readFileSync(new URL("./fixtures/letterboxd.zip", import.meta.url));
  const files = IMP.zipPick(await IMP.unzip(buf));
  assert.deepEqual(files.map(f => f.name).sort(), ["ratings.csv", "watched.csv", "watchlist.csv"]);
  assert.equal(files.find(f => f.name === "watchlist.csv").text, fx("lb-watchlist.csv"));   // stored entry
  assert.equal(files.find(f => f.name === "watched.csv").text, fx("lb-watched.csv"));       // deflated entry
  await assert.rejects(IMP.unzip(new Uint8Array(40)));
});

test("IMDb: ratings, watchlist, rated watchlist titles, and episodes left out", () => {
  const a = IMP.readFile(fx("imdb-ratings.csv"), "ratings.csv"), b = IMP.readFile(fx("imdb-watchlist.csv"), "WATCHLIST.csv");
  assert.equal(a.skipped, 1);
  assert.deepEqual(a.items.map(x => [x.name, x.kind, x.r, x.type]), [["Parasite", "rating", 5, "m"], ["Stranger Things", "rating", 4, "s"], ["La casa de papel", "rating", 5, "s"]]);
  assert.deepEqual(b.items.map(x => [x.name, x.kind]), [["Past Lives", "want"], ["The Simpsons", "rating"]]);
  assert.equal(IMP.match(idx, a.items[2]), null);                                  // a Spanish title we don't hold
});

test("progress: furthest season, caught up, ended shows finish, no season numbers", () => {
  assert.deepEqual(IMP.progress({se: 2, ep: 3}, [10, 10, 10], 1), {se: 2, ep: 3, done: false, caught: false});
  assert.deepEqual(IMP.progress({se: 3, ep: 10}, [10, 10, 10], 1), {se: 3, ep: 10, done: true, caught: true});
  assert.deepEqual(IMP.progress({se: 3, ep: 10}, [10, 10, 10], 0), {se: 3, ep: 10, done: false, caught: true});   // still airing: keep following
  assert.deepEqual(IMP.progress({se: 5, ep: 2}, [10, 10, 10], 0), {se: 3, ep: 10, done: false, caught: true});    // "Part 5" past the last season
  assert.deepEqual(IMP.progress({se: 1, ep: 40}, [10, 10], 0), {se: 1, ep: 10, done: false, caught: false});
  assert.deepEqual(IMP.progress({se: 0, ep: 0, total: 12}, [8, 4], 1), {se: 2, ep: 4, done: true, caught: true});
  assert.deepEqual(IMP.progress({se: 0, ep: 0, total: 3}, [8, 4], 0), {se: 1, ep: 3, done: false, caught: false});
  assert.deepEqual(IMP.progress({se: 2, ep: 3}, null, 0), {se: 2, ep: 3, done: false});
});

test("plan and apply: never overwrite, one change per title, safe to run twice", () => {
  const items = IMP.readFile(fx("netflix.csv"), "n.csv").items.concat(IMP.readFile(fx("imdb-ratings.csv"), "r.csv").items);
  const st = key(find("Stranger Things")), crown = key(find("The Crown")), roma = key(find("Roma")), past = key(find("Past Lives"));
  const p = {log: {[crown]: {s: "p", r: 0, se: 1, ep: 2, d: "2026-01-01"}, [roma]: {s: "w", r: 2, d: "2025-01-01"}}, list: [past, st], hidden: []};
  const ops = IMP.plan(p, resolveAll(items), ctx);
  const of = k => ops.find(o => o.k === k);
  assert.equal(of(st).kind, "rating"); assert.equal(of(st).r, 4); assert.deepEqual(of(st).show, {se: 4, ep: 2, done: false, caught: false});
  assert.equal(of(crown).kind, "had");                                              // progress already set: left alone
  assert.equal(of(roma).kind, "had");                                               // rated already
  assert.equal(of(key(find("Baby Reindeer"))).kind, "going");
  const before = JSON.stringify(p.log[crown]);
  const n = IMP.apply(p, ops, "2026-12-19");
  assert.equal(JSON.stringify(p.log[crown]), before);
  assert.equal(p.log[roma].r, 2);
  assert.deepEqual(p.log[st], {s: "p", r: 4, se: 4, ep: 2, d: "2026-12-03", q: 1});
  assert.deepEqual(p.list, [past]);                                                 // now watching, so off the watchlist
  assert.equal(p.log[key(find("Glass Onion: A Knives Out Mystery"))].s, "w");
  const snap = JSON.stringify(p);
  assert.equal(IMP.apply(p, ops, "2026-12-19"), 0);                                 // twice: nothing more
  assert.equal(JSON.stringify(p), snap);
  assert.equal(n, 7);                                                                // 9 matched titles, 2 already set
});

test("plan: an unrated title already logged takes the rating but keeps its status", () => {
  const k = key(find("Parasite"));
  const p = {log: {[k]: {s: "w", r: 0, d: "2025-01-01"}}, list: [], hidden: [key(find("Past Lives"))]};
  const items = IMP.readFile(fx("imdb-ratings.csv"), "r.csv").items.concat(IMP.readFile(fx("lb-watchlist.csv"), "watchlist.csv").items);
  const ops = IMP.plan(p, resolveAll(items), ctx);
  IMP.apply(p, ops, "2026-12-19");
  assert.deepEqual(p.log[k], {s: "w", r: 5, d: "2025-01-01"});
  assert.ok(!p.list.includes(key(find("Past Lives"))));                             // hidden as Not for me: not added back
});

test("every how-to step has a checked source", () => {
  for (const [id, h] of Object.entries(IMP.HELP)) {
    assert.ok(h.steps.length >= 3, id);
    for (const s of h.sources) { assert.match(s.url, /^https:\/\//); assert.match(s.checked, /^\d{4}-\d\d-\d\d$/); }
  }
});

test("names in other scripts stay themselves: no false matches, no rows merged into one", () => {
  const cat = [...T, {t: "m", i: 433288, n: "1%", y: 2018, v: 200, s: []}];
  const ix = IMP.makeIndex(cat);
  assert.ok(IMP.keys("千と千尋の神隠し").length > 0);
  const r = IMP.readFile('Title,Date\n"千と千尋の神隠し",8/5/2020\n"パラサイト 半地下の家族",9/5/2020\n"오징어 게임: 시즌 1: 무궁화 꽃이 피었습니다",10/5/2020\n', "NetflixViewingHistory.csv");
  assert.equal(r.items.length, 3);                                                 // three titles, not one
  for (const x of IMP.matchAll(ix, r.items)) assert.equal(x.m, null, x.item.name); // "시즌 1" is not the film "1%"
  assert.ok(IMP.keys("Alien³").every(k => k !== "alien"));                         // Alien³ isn't Alien
});

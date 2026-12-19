// Film series: ordering, merging with the catalogue and the search index, and the answers the app gives.
// Run: node --test tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const require = createRequire(import.meta.url);
const COL = require("../collections.js");

const raw = {id: 726871, name: "Dune Collection", parts: [
  {id: 693134, title: "Dune: Part Two", release_date: "2024-02-27", poster_path: "/p2.jpg", vote_count: 7000},
  {id: 438631, title: "Dune", release_date: "2021-09-15", poster_path: "/p1.jpg", vote_count: 13000},
  {id: 1170608, title: "Dune: Part Three", release_date: "2026-12-16", poster_path: null},
  {id: 999, title: "Dune: Untitled", release_date: ""},                         // no date: dropped
  {id: 998, title: "Adult thing", release_date: "2020-01-01", adult: true},     // dropped
  {id: 438631, title: "Dune", release_date: "2021-09-15"},                      // listed twice: once
  {id: 997, title: "Bad art", release_date: "2022-01-01", poster_path: "javascript:alert(1)"},
]};
const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

test("partsOf keeps dated films in release order, each once", () => {
  const p = COL.partsOf(raw);
  assert.deepEqual(p.map(x => x.k), ["m438631", "m997", "m693134", "m1170608"]);
  assert.equal(p[0].y, 2021);
  assert.equal(p[1].p, null, "a poster path that isn't a plain image path is dropped");
  assert.equal(p[2].p, "/p2.jpg");
});

test("partsOf breaks a same-day tie by TMDB id, and copes with nothing", () => {
  const p = COL.partsOf({parts: [{id: 20, title: "B", release_date: "2003-11-05"}, {id: 10, title: "A", release_date: "2003-11-05"}]});
  assert.deepEqual(p.map(x => x.k), ["m10", "m20"]);
  assert.deepEqual(COL.partsOf(null), []);
  assert.deepEqual(COL.partsOf({parts: [{id: "x", title: "No", release_date: "2001-01-01"}]}), []);
});

test("servicesFrom prefers the catalogue, then the search index, and reads the rent-or-buy bit", () => {
  const cat = [{t: "m", i: 438631, s: ["stan", "binge"], rb: 1}, {t: "s", i: 5, s: ["netflix"]}];
  const all = {svcs: ["netflix", "stan", "binge"], id: [438631, 516729, -77, 42], m: [1, 2 | (1 << 30), 1, 0]};
  const f = COL.servicesFrom(cat, all);
  assert.deepEqual(f("m438631"), {s: ["stan", "binge"], rb: 1}, "the catalogue wins over the index");
  assert.deepEqual(f("m516729"), {s: ["stan"], rb: 1});
  assert.equal(f("m77"), null, "a negative id is a series, not film 77");
  assert.deepEqual(f("m42"), {s: [], rb: 0}, "known but not streaming");
  assert.equal(f("m1"), null);
});

test("build keeps series with two or more films out, adds services, best known first", () => {
  const svc = k => ({m438631: {s: ["stan"], rb: 0}, m693134: {s: ["stan", "hbomax"], rb: 1}})[k] || null;
  const cols = [
    {id: 1, n: "Dune Collection", p: "/c.jpg", b: "bad path", parts: COL.partsOf(raw)},
    {id: 2, n: "One Film Collection", parts: [{k: "m5", n: "Only", d: "2020-01-01", y: 2020, v: 10}, {k: "m6", n: "Sequel", d: "2027-01-01", y: 2027}]},
    {id: 3, n: "Small Collection", parts: [{k: "m7", n: "A", d: "2001-01-01", y: 2001, v: 1}, {k: "m8", n: "B", d: "2002-01-01", y: 2002, v: 1}]},
  ];
  const out = COL.build(cols, svc, "2026-12-01");
  assert.deepEqual(out.map(c => c.id), [1, 3], "a series with one film out so far is left out");
  const dune = out[0];
  assert.equal(dune.b, null);
  assert.deepEqual(dune.parts.map(x => x.s), [["stan"], [], ["stan", "hbomax"], []]);
  assert.equal(dune.parts[2].rb, 1);
  assert.equal(dune.parts[3].d, "2026-12-16", "a part not out yet stays, with its date");
  assert.equal(dune.v, 20000);
});

test("refill replaces services with this week's", () => {
  const cols = [{id: 1, parts: [{k: "m1", s: ["stan"], rb: 1}, {k: "m2", s: ["netflix"]}]}];
  COL.refill(cols, k => k === "m1" ? {s: ["binge"], rb: 0} : null);
  assert.deepEqual(cols[0].parts, [{k: "m1", s: ["binge"]}, {k: "m2", s: []}]);
});

test("clean drops anything malformed and unknown services", () => {
  const file = {c: [
    {id: 1, n: "Good Collection", p: "/a.jpg", parts: [{k: "m1", n: "One", d: "2001-01-01", s: ["stan", "nope", 5]}, {k: "m2", n: "Two", d: "2000-01-01", s: "stan"}, {k: "s3", n: "Series", d: "2002-01-01"}]},
    {id: "2", n: "Bad id", parts: []},
    {id: 3, n: "Too short", parts: [{k: "m9", n: "Only", d: "2001-01-01"}]},
    null,
  ]};
  const out = COL.clean(file, id => ["stan", "netflix"].includes(id));
  assert.equal(out.length, 1);
  assert.deepEqual(out[0].parts.map(x => x.k), ["m2", "m1"], "re-sorted by date");
  assert.deepEqual(out[0].parts[1].s, ["stan"]);
  assert.deepEqual(out[0].parts[0].s, []);
  assert.deepEqual(COL.clean(null), []);
  assert.deepEqual(COL.clean({c: "x"}), []);
});

test("view uses the catalogue's details where it has the film, and marks parts not out yet", () => {
  const [c] = COL.build([{id: 1, n: "Dune Collection", parts: COL.partsOf(raw)}], () => ({s: ["stan"]}), "2026-12-01");
  const cat = {m438631: {n: "Dune", y: 2021, p: "/new.jpg", s: ["netflix", "stan"], rb: 1, v: 14000}};
  const v = COL.view(c, k => cat[k] || null, "2026-12-10");
  assert.equal(v[0].p, "/new.jpg");
  assert.deepEqual(v[0].s, ["netflix", "stan"]);
  assert.equal(v[0].t, cat.m438631);
  assert.deepEqual(v[2].s, ["stan"], "not in the catalogue: the file's services");
  assert.equal(v[3].up, true);
  assert.equal(COL.view(c, null, "2026-12-20")[3].up, false, "out once its date passes");
});

test("position counts only parts that are out", () => {
  const parts = [{k: "a"}, {k: "b"}, {k: "c", up: true}];
  assert.deepEqual(COL.position(parts, "b"), {i: 2, of: 2});
  assert.equal(COL.position(parts, "c"), null);
  assert.equal(COL.position(parts, "z"), null);
});

test("best names the service with the most parts, ties to the one you'd rather use", () => {
  const parts = [{k: "a", s: ["stan", "hbomax"]}, {k: "b", s: ["hbomax", "stan"]}, {k: "c", s: ["hbomax"]}, {k: "d", s: []}, {k: "e", s: ["stan"], up: true}];
  assert.deepEqual(COL.best(parts), {id: "hbomax", n: 3, of: 4});
  const tie = [{k: "a", s: ["netflix", "stan"]}, {k: "b", s: ["stan", "netflix"]}];
  assert.equal(COL.best(tie, id => id === "netflix" ? 0 : 1).id, "netflix");
  assert.equal(COL.best(tie, id => id === "stan" ? 0 : 1).id, "stan");
  assert.equal(COL.best([{k: "a", s: []}]), null);
  assert.deepEqual(COL.best([{k: "a", s: ["x", "x"]}]), {id: "x", n: 1, of: 1}, "a service listed twice counts once");
});

test("nextAfter skips what you've seen and can answer with a part not out yet", () => {
  const parts = [{k: "a"}, {k: "b"}, {k: "c"}, {k: "d", up: true}];
  assert.equal(COL.nextAfter(parts, "a").k, "b");
  assert.equal(COL.nextAfter(parts, "a", k => k === "b").k, "c");
  assert.equal(COL.nextAfter(parts, "c").k, "d");
  assert.equal(COL.nextAfter(parts, "d"), null);
  assert.equal(COL.nextAfter(parts, "zz"), null);
});

test("upNext: after the last part seen, else the first gap", () => {
  const parts = [{k: "a"}, {k: "b"}, {k: "c"}, {k: "d", up: true}];
  assert.equal(COL.upNext(parts, () => false), null, "nothing seen: no suggestion");
  assert.equal(COL.upNext(parts, k => k === "a").k, "b");
  assert.equal(COL.upNext(parts, k => k === "b").k, "c", "seen part 2 only: part 3 next");
  assert.equal(COL.upNext(parts, k => k === "c").k, "a", "seen the last one out: go back to the first gap");
  assert.equal(COL.upNext(parts, k => k !== "d"), null, "all out seen; the next isn't out");
});

test("shortName drops the word Collection", () => {
  assert.equal(COL.shortName("Harry Potter Collection"), "Harry Potter");
  assert.equal(COL.shortName("The Lord of the Rings Collection"), "The Lord of the Rings");
  assert.equal(COL.shortName("Mad Max - Collection"), "Mad Max");
  assert.equal(COL.shortName("Collection"), "Collection");
});

test("match finds a series by name, start, extra words or a whole word inside", () => {
  const mk = (id, n, v) => ({id, n, v, parts: []});
  const cols = [mk(1, "Harry Potter Collection", 9), mk(2, "Toy Story Collection", 5), mk(3, "Mad Max Collection", 4), mk(4, "The Lord of the Rings Collection", 8),
    mk(5, "Star Wars Collection", 10), mk(6, "Star Trek: The Original Series Collection", 3), mk(7, "Home Alone Collection", 2), mk(8, "Dune Collection", 1)];
  const m = q => COL.match(cols, norm(q), norm)?.id ?? null;
  assert.equal(m("harry potter"), 1);
  assert.equal(m("Harry Pott"), 1);
  assert.equal(m("potter"), 1);
  assert.equal(m("toy story"), 2);
  assert.equal(m("mad max fury road"), 3);
  assert.equal(m("lord of the rings"), 4);
  assert.equal(m("the lord of the rings"), 4);
  assert.equal(m("star t"), 6);
  assert.equal(m("star "), null, "four letters isn't enough to guess");
  assert.equal(m("home"), null);
  assert.equal(m("dune"), 8);
  assert.equal(m("dune part two"), 8);
  assert.equal(m("du"), null);
  assert.equal(m("story"), 2);
  assert.equal(m("breaking bad"), null);
});

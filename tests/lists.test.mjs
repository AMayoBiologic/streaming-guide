// Run: node --test tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {createRequire} from "node:module";
import {buildIndex, matchItem, matchLists, format, norm} from "../scripts/lists.mjs";
const require = createRequire(import.meta.url);
const L = require("../lists.js");

const T = (k, o = {}) => ({i: Number(k.slice(1)), t: k[0], n: o.n || k, y: o.y ?? 2020, g: [], s: o.s || [], pop: o.pop || 0, v: o.v || 0, ...o});
const today = "2026-12-21";

test("weeks groups arrivals and departures by the refresh that found them, newest first", () => {
  const a = T("m1", {s: ["netflix"], pop: 5}), b = T("s2", {s: ["stan", "iview"]}), c = T("m3", {s: ["prime"]});
  const byKey = new Map([a, b, c].map(t => [t.t + t.i, t]));
  const changes = {added: {m1: {netflix: "2026-12-21"}, s2: {stan: "2026-12-14", iview: "2026-12-21"}}, left: {m3: {netflix: "2026-12-14"}}};
  const w = L.weeks(changes, byKey, {today});
  assert.deepEqual(w.map(x => x.d), ["2026-12-21", "2026-12-14"]);
  assert.equal(w[0].added.length, 2);
  assert.deepEqual(w[1].added.map(x => x.ids), [["stan"]]);
  assert.deepEqual(w[1].left.map(x => [x.t.n, x.ids]), [["m3", ["netflix"]]]);
});

test("weeks keeps only the services asked for, and only recent, real, still-true events", () => {
  const a = T("m1", {s: ["netflix"]}), b = T("m2", {s: ["stan"]}), c = T("m3", {s: ["netflix"]});
  const byKey = new Map([a, b, c].map(t => [t.t + t.i, t]));
  const changes = {added: {m1: {netflix: "2026-12-21"}, m2: {netflix: "2026-12-21", stan: "2026-09-01"}, m9: {netflix: "2026-12-21"}, m3: {netflix: "junk"}},
    left: {m3: {netflix: "2026-12-14"}}};      // left Netflix but it's back: not gone
  const w = L.weeks(changes, byKey, {today, svcs: new Set(["netflix", "iview"])});
  assert.equal(w.length, 1);
  assert.deepEqual(w[0].added.map(x => x.t.n), ["m1"]);       // m2 no longer on Netflix; its Stan arrival is old and not asked for
  assert.equal(w[0].left.length, 0);
  assert.deepEqual(L.weeks(null, byKey, {today}), []);
  assert.deepEqual(L.weeks({added: {m1: "2026-12-21"}}, byKey, {today}), []);   // malformed entries are ignored
});

test("rank puts the household's taste first and titles that aren't their thing last", () => {
  const xs = [{t: T("m1", {pop: 50})}, {t: T("m2", {pop: 1})}, {t: T("m3", {pop: 99})}];
  const score = t => ({m1: 3, m2: 9, m3: null})[t.t + t.i];
  assert.deepEqual(L.rank(xs, score).map(x => x.t.i), [2, 1, 3]);
  assert.deepEqual(L.rank(xs, null).map(x => x.t.i), [3, 1, 2]);   // no taste: popularity
});

test("weekLabel", () => {
  assert.equal(L.weekLabel("2026-12-21", today), "This week");
  assert.equal(L.weekLabel("2026-12-15", today), "This week");
  assert.equal(L.weekLabel("2026-12-14", today), "Last week");
  assert.equal(L.weekLabel("2026-11-30", today), "3 weeks ago");
});

test("best of the year needs enough votes, more for a finished year", () => {
  const ts = [T("m1", {y: 2026, ir: 8.9, iv: 4000}), T("m2", {y: 2026, ir: 8.1, iv: 6000}), T("m3", {y: 2026, ir: 8.5, iv: 50000}),
    T("m4", {y: 2025, ir: 9.0, iv: 9000}), T("m5", {y: 2025, ir: 7.0, iv: 20000}), T("m6", {y: 2025})];
  assert.deepEqual(L.COMPUTED.year(ts, {year: 2026, thisYear: 2026}).map(t => t.i), [3, 2]);
  assert.deepEqual(L.COMPUTED.year(ts, {year: 2025, thisYear: 2026}).map(t => t.i), [5]);
});

test("finish in a weekend: series of 8 hours or less, rated 7.8+ by 3,000+", () => {
  const ts = [T("s1", {ep: 6, er: 50, ir: 9, iv: 5000}), T("s2", {ep: 10, er: 50, ir: 9, iv: 5000}), T("s3", {ep: 8, er: 60, ir: 8, iv: 3000}),
    T("s4", {ep: 6, er: 30, ir: 7.7, iv: 9000}), T("m5", {ep: 1, er: 90, ir: 9, iv: 9999}), T("s6", {ep: 0, er: 30, ir: 9, iv: 9999}), T("s7", {ep: 4, er: 30, ir: 8.5, iv: 2999})];
  assert.deepEqual(L.COMPUTED.weekend(ts).map(t => t.i), [1, 3]);
});

test("hidden gems and short films", () => {
  const ts = [T("m1", {ir: 7.6, iv: 1500}), T("m2", {ir: 8, iv: 20000}), T("s3", {ir: 8.2, iv: 4000}), T("m4", {ir: 7.4, iv: 3000}), T("m5", {ir: 7.5, iv: 1499})];
  assert.deepEqual(L.COMPUTED.gems(ts).map(t => t.i), [3, 1]);
  const fs_ = [T("m1", {rt: 95, ir: 8, iv: 20000}), T("m2", {rt: 100, ir: 8, iv: 20000}), T("m3", {rt: 25, ir: 8.5, iv: 90000}),
    T("m4", {rt: 88, ir: 7.5, iv: 10000}), T("s5", {rt: 80, ir: 9, iv: 90000}), T("m6", {rt: 80, ir: 9, iv: 9999})];
  assert.deepEqual(L.COMPUTED.short(fs_).map(t => t.i), [1, 4]);
});

test("hours rounds to the half hour", () => {
  assert.equal(L.hours(300), "5 hrs");
  assert.equal(L.hours(450), "7½ hrs");
  assert.equal(L.hours(60), "1 hr");
  assert.equal(L.hours(75), "1½ hrs");
  assert.equal(L.hours(45), "45 min");
  assert.equal(L.hours(0), "");
});

test("filter applies type, where to watch, seen and the household check", () => {
  const xs = [{t: T("m1", {s: ["netflix"]})}, {t: T("s2", {s: ["sbs"]})}, {t: T("m3", {s: []})}, {t: null, n: "Unknown", kind: "m"}];
  const base = {owned: new Set(["netflix"]), free: new Set(["sbs"])};
  const ids = o => L.filter(xs, {...base, ...o}).map(x => x.t ? x.t.i : x.n);
  assert.deepEqual(ids({}), [1, 2, 3, "Unknown"]);
  assert.deepEqual(ids({type: "m"}), [1, 3, "Unknown"]);
  assert.deepEqual(ids({type: "s"}), [2]);
  assert.deepEqual(ids({where: "ours"}), [1, 2]);
  assert.deepEqual(ids({where: "free"}), [2]);
  assert.deepEqual(ids({hideSeen: true, seen: t => t.i === 1}), [2, 3, "Unknown"]);
  assert.deepEqual(ids({ok: t => t.t === "s"}), [2, "Unknown"]);
});

test("resolve keeps only well-formed items and finds their titles", () => {
  const byKey = new Map([["m1", T("m1")]]);
  const r = L.resolve({items: [{n: "One", k: "m1", y: 2020, note: "Won 2021"}, {n: "Two", k: "x9"}, {n: "", k: "m1"}, null, {n: "Three", t: "s", k: "s5"}]}, byKey);
  assert.deepEqual(r.map(x => [x.n, x.k, !!x.t, x.kind]), [["One", "m1", true, "m"], ["Two", null, false, "m"], ["Three", "s5", false, "s"]]);
  assert.deepEqual(L.resolve(null, byKey), []);
});

test("lists.mjs matches names to keys: pinned ids win, year within one, Australian first, then votes", () => {
  const cat = {titles: [{i: 1, t: "m", n: "Proof", y: 1991, v: 100, oc: "AU"}, {i: 2, t: "m", n: "Proof", y: 1991, v: 900, oc: "US"}, {i: 3, t: "s", n: "Utopia", y: 2014, v: 50, oc: "AU"}]};
  const all = {id: [-4, 5, 6], n: ["Utopia", "The Castle", "Proof"], y: [2013, 1997, 2005], v: [9000, 400, 9000]};
  const idx = buildIndex(cat, all);
  assert.equal(matchItem({n: "Proof", y: 1991}, idx), "m1");
  assert.equal(matchItem({n: "Utopia", t: "s", y: 2014}, idx), "s3");
  assert.equal(matchItem({n: "Utopia", t: "s", y: 2013}, idx), "s3");        // within a year: the Australian one
  assert.equal(matchItem({n: "Castle", y: 1997}, idx), "m5");                 // a leading "The" doesn't matter
  assert.equal(matchItem({n: "The Castle", y: 1990}, idx), null);             // years too far apart
  assert.equal(matchItem({n: "Proof", y: 1991, id: "m77"}, idx), "m77");
  assert.equal(norm("Samson & Delilah"), "samson and delilah");
  const lists = {v: 1, lists: [{id: "x", items: [{n: "Proof", y: 1991, k: "m2"}, {n: "Nowhere", y: 2000, k: "m8"}]}]};
  const r = matchLists(lists, idx);
  assert.equal(r.matched, 1); assert.equal(r.changed, 2);
  assert.equal(lists.lists[0].items[0].k, "m1");
  assert.equal(lists.lists[0].items[1].k, undefined);
  assert.deepEqual(JSON.parse(format(lists)), lists);
});

test("data/lists.json: every list has sources with dates, and items are well formed", () => {
  const d = JSON.parse(fs.readFileSync(new URL("../data/lists.json", import.meta.url), "utf8"));
  const ids = d.lists.map(l => l.id);
  assert.deepEqual(ids, ["oscars", "aacta", "aus"]);
  for (const l of d.lists) {
    assert.ok(l.name && l.blurb, l.id);
    assert.ok(l.sources.length);
    for (const s of l.sources) { assert.match(s.url, /^https:\/\//); assert.match(s.checked, /^\d{4}-\d{2}-\d{2}$/); }
    for (const it of l.items) { assert.ok(it.n); assert.ok(!it.k || /^[ms]\d+$/.test(it.k), it.n); assert.ok(Number.isInteger(it.y), it.n); }
  }
  assert.equal(d.lists[0].items.length, 98);                  // 98 ceremonies to March 2026
  assert.equal(new Set(d.lists[0].items.map(i => i.k)).size, 98);
});

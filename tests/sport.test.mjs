// Run: node --test tests/*.test.mjs
// Sport: the data file's shape and sources, and the season and cost logic in lib.js.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {createRequire} from "node:module";
const require = createRequire(import.meta.url);
globalThis.GAME = require("../game.js");
const L = require("../lib.js");

const SPORT = JSON.parse(fs.readFileSync(new URL("../data/sport.json", import.meta.url), "utf8"));
const SERVICES = JSON.parse(fs.readFileSync(new URL("../services.json", import.meta.url), "utf8"));
const svc = Object.fromEntries(SERVICES.map(s => [s.id, s]));
const comp = id => SPORT.comps.find(c => c.id === id);
// The app's pricing: the cheapest plan; an add-on costs its base service too unless that's already held.
const price = (id, have) => {
  const s = svc[id]; if (!s) return null; if (s.free) return 0;
  if (id === "foxtel") return s.plans.find(p => /sport/i.test(p.n))?.p ?? null;
  return s.from + (s.addonTo && !have.has(s.addonTo) ? svc[s.addonTo].from : 0);
};
const cover = (ids, ym, have = [], today = "2026-12-19") => L.sportCover(ids.map(comp), ym, {have: new Set(have), price, today});

test("every competition is sourced, dated and well formed", () => {
  const ids = new Set();
  for (const c of SPORT.comps) {
    assert.ok(!ids.has(c.id), `duplicate ${c.id}`); ids.add(c.id);
    assert.match(c.id, /^[a-z0-9-]{1,24}$/);
    assert.ok(c.name && c.short && c.seasonNote, c.id);
    assert.ok(SPORT.groups.includes(c.sport), `${c.id}: unknown group ${c.sport}`);
    assert.ok(c.src.length && c.src.every(u => /^https:\/\/[^\s"<>]+$/.test(u)), `${c.id}: sources`);
    assert.match(c.checked, /^\d{4}-\d\d-\d\d$/);
    assert.ok(c.months.length && c.months.every(m => Number.isInteger(m) && m >= 1 && m <= 12), `${c.id}: months`);
    assert.ok(!c.paid || c.paid.every(m => c.months.includes(m)), `${c.id}: paid months outside the season`);
    assert.match(c.start, /^\d{4}-\d\d(-\d\d)?$/); assert.match(c.end, /^\d{4}-\d\d(-\d\d)?$/);
    assert.ok(c.start.slice(0, 7) <= c.end.slice(0, 7), `${c.id}: starts after it ends`);
    assert.ok(c.watch.length, c.id);
    for (const w of c.watch) {
      assert.ok(svc[w.svc] || SPORT.others[w.svc], `${c.id}: unknown service ${w.svc}`);
      assert.ok(["all", "some"].includes(w.cover), `${c.id}: cover`);
      assert.equal(!!w.free, !!svc[w.svc]?.free, `${c.id}: ${w.svc} free flag should match the service`);
      assert.ok(w.note && !/!/.test(w.note), `${c.id}: note`);
    }
  }
});

test("sport services are flagged, priced and sourced, and the refresh scripts skip them", () => {
  for (const id of ["kayo", "stansport"]) {
    const s = svc[id];
    assert.equal(s.sport, true); assert.ok(!s.match, "no TMDB provider match");
    assert.ok(s.from > 0 && s.plans.length && s.src.length && /^\d{4}-\d\d-\d\d$/.test(s.checked));
  }
  assert.equal(svc.stansport.addonTo, "stan");
  for (const f of ["fetch.mjs", "index.mjs"]) assert.match(fs.readFileSync(new URL(`../scripts/${f}`, import.meta.url), "utf8"), /services\.json.*\.filter\(s => !s\.sport\)/);
});

test("month keys", () => {
  assert.equal(L.ymKey(new Date(2027, 0, 31)), "2027-01");
  assert.equal(L.ymKey("2027-03-17"), "2027-03");
  assert.equal(L.ymAdd("2026-12", 1), "2027-01");
  assert.equal(L.ymAdd("2027-01", -1), "2026-12");
  assert.equal(L.ymAdd("2026-11", 14), "2028-01");
  assert.deepEqual(L.sportRuns(["2027-03", "2027-04", "2027-05", "2027-08", "2027-12", "2028-01"]),
    [{from: "2027-03", to: "2027-05", n: 3}, {from: "2027-08", to: "2027-08", n: 1}, {from: "2027-12", to: "2028-01", n: 2}]);
});

test("a season is on only in its months and its window", () => {
  const bbl = comp("bbl"), wbbl = comp("wbbl"), afl = comp("afl");
  assert.equal(L.sportOn(bbl, "2026-12", "2026-12-19"), true);
  assert.equal(L.sportOn(bbl, "2027-01"), true);
  assert.equal(L.sportOn(bbl, "2027-02"), false);
  assert.equal(L.sportOn(bbl, "2027-12"), false, "next summer is outside the data");
  assert.equal(L.sportOn(wbbl, "2026-12", "2026-12-01"), true);
  assert.equal(L.sportOn(wbbl, "2026-12", "2026-12-19"), false, "the final was on 5 December");
  assert.equal(L.sportOn(afl, "2027-02"), false);
  assert.equal(L.sportOn(afl, "2027-10"), true);
  assert.equal(L.sportOn(afl, "2028-03"), false);
});

test("season status", () => {
  const afl = comp("afl");
  assert.deepEqual(L.sportStatus(afl, "2026-12-19"), {state: "next", ym: "2027-03"});
  assert.deepEqual(L.sportStatus(afl, "2027-03-10"), {state: "soon", ym: "2027-03"});
  assert.deepEqual(L.sportStatus(afl, "2027-06-01"), {state: "on", ym: "2027-06"});
  assert.deepEqual(L.sportStatus(afl, "2027-10-05"), {state: "over", ym: null});
  assert.equal(L.sportStatus(comp("cricket-white"), "2026-12-19").state, "over");
  assert.equal(L.sportStatus(comp("cricket-women"), "2026-12-19").ym, "2027-02", "skips the months without games");
});

test("AFL and the Tests: Kayo in the home-and-away months, the Tests free, finals free", () => {
  const mar = cover(["afl", "cricket-tests"], "2027-03");
  assert.deepEqual(mar.needs.map(n => [n.id, n.cost, n.comps.map(x => x.c.id)]), [["kayo", 29.99, ["afl"]]]);
  assert.deepEqual(mar.free.map(x => [x.c.id, x.w.svc]), [["cricket-tests", "7plus"]]);
  assert.equal(mar.total, 29.99);
  const sep = cover(["afl"], "2027-09");
  assert.equal(sep.needs.length, 0, "every final is free on 7plus");
  assert.deepEqual(sep.free.map(x => x.w.svc), ["7plus"]);
  assert.equal(cover(["afl", "cricket-tests"], "2027-02").on.length, 0);
});

test("one service covers several sports, and what you have costs nothing", () => {
  const apr = cover(["afl", "f1", "nrl"], "2027-04");
  assert.deepEqual(apr.needs.map(n => n.id), ["kayo"]);
  assert.equal(apr.needs[0].comps.length, 3);
  const had = cover(["afl", "f1"], "2027-04", ["kayo"]);
  assert.equal(had.needs.length, 0); assert.equal(had.total, 0);
  assert.deepEqual(had.have.map(h => [h.id, h.comps.length]), [["kayo", 2]]);
});

test("Stan Sport costs Stan plus the add-on, or just the add-on when you have Stan", () => {
  assert.equal(cover(["epl"], "2026-12").needs[0].cost, 29.99);
  assert.equal(cover(["epl"], "2026-12", ["stan"]).needs[0].cost, 20);
  const both = cover(["epl", "afl"], "2027-04");
  assert.deepEqual(both.needs.map(n => n.id).sort(), ["kayo", "stansport"]);
  assert.equal(both.total, 59.98);
});

test("no single service: the cheapest partial one, flagged; free in full needs nothing", () => {
  const nba = cover(["nba"], "2026-12");
  assert.deepEqual(nba.needs.map(n => [n.id, n.comps[0].partial]), [["disney", true]]);
  assert.equal(nba.needs[0].cost, svc.disney.from);
  assert.equal(cover(["tennis-ao", "origin", "nrlw"], "2027-01").needs.length, 0);
  assert.equal(cover(["aleague-women"], "2026-12").needs.length, 0);
  assert.equal(cover(["aleague-men"], "2026-12", ["paramount"]).have[0].id, "paramount");
});

test("nothing followed, nothing needed", () => {
  const r = cover([], "2027-04");
  assert.deepEqual([r.on.length, r.needs.length, r.total], [0, 0, 0]);
});

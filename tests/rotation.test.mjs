// Run: node --test tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const require = createRequire(import.meta.url);
const ROT = require("../rotation.js");

const TODAY = "2026-12-19";
// n titles on one service: on your watchlist, in progress, or the rest of the catalogue.
const titles = (n, s, kind = "listed", q = 8) => Array.from({length: n}, (_, i) => ({k: `${s}-${kind}-${i}`, s: [s], kind, q}));
const base = (x = {}) => ({today: TODAY, n: 6, k: 1, svcs: ["a", "b", "c"], price: {a: 10, b: 10, c: 15}, held: {}, back: [], owned: [], pool: [], ...x});
const picks = r => r.map(e => [e.m, e.id]);

/* ---------- Finale timing ---------- */

test("seasonShape: every episode dated gives the finale; one shared date is a one-day drop", () => {
  const weekly = {episodes: [1, 2, 3].map(i => ({episode_number: i, air_date: `2027-03-0${i * 2}`}))};
  assert.deepEqual(ROT.seasonShape(weekly), {nxf: "2027-03-06"});
  const drop = {episodes: [1, 2, 3, 4].map(i => ({episode_number: i, air_date: "2027-02-11"}))};
  assert.deepEqual(ROT.seasonShape(drop), {nxf: "2027-02-11", nxd: 1});
  const partly = {episodes: [{episode_number: 1, air_date: "2027-01-07"}, {episode_number: 2, air_date: "2027-01-14"}, {episode_number: 3, air_date: null}]};
  assert.deepEqual(ROT.seasonShape(partly), {});                           // the finale isn't dated yet
  const partDrop = {episodes: [{episode_number: 1, air_date: "2027-01-07"}, {episode_number: 2, air_date: "2027-01-07"}, {episode_number: 3, air_date: ""}]};
  assert.deepEqual(ROT.seasonShape(partDrop), {nxd: 1});
  assert.deepEqual(ROT.seasonShape(null), {});
  assert.deepEqual(ROT.seasonShape({episodes: [{episode_number: 0, air_date: "2027-01-01"}]}), {});   // specials don't count
});

test("season: finale from TMDB dates, from a one-day drop, from the episode count, or unknown", () => {
  const s = (x) => ROT.season({t: "s", nx: "2027-02-17", nxs: 3, nxe: 1, eps: [8, 8, 8], ...x});
  assert.deepEqual([s({nxf: "2027-04-07"}).fin, s({nxf: "2027-04-07"}).how], ["2027-04-07", "dated"]);
  assert.deepEqual([s({nxf: "2027-02-17", nxd: 1}).fin, s({nxf: "2027-02-17", nxd: 1}).how], ["2027-02-17", "drop"]);
  assert.deepEqual([s({nxd: 1}).fin, s({nxd: 1}).how], ["2027-02-17", "drop"]);
  assert.deepEqual([s({}).fin, s({}).how], ["2027-04-07", "weekly"]);       // 8 episodes, one a week: 7 weeks after the premiere
  assert.equal(s({eps: [8, 8, 1]}).how, "unknown");                         // only the premiere announced
  assert.equal(s({eps: [8, 8]}).how, "unknown");                            // the new season isn't listed at all
  const mid = ROT.season({t: "s", nx: "2027-01-14", nxs: 2, nxe: 4, eps: [10, 10]});
  assert.equal(mid.fin, "2027-02-25"); assert.equal(mid.how, "weekly");     // episodes 4 to 10, one a week
  const last = ROT.season({t: "s", nx: "2027-01-14", nxs: 2, nxe: 10, eps: [10, 10]});
  assert.deepEqual([last.fin, last.how], ["2027-01-14", "last"]);
  assert.equal(ROT.season({t: "m", nx: "2027-01-01"}), null);
  assert.equal(ROT.season({t: "s"}), null);
  assert.equal(ROT.season({t: "s", nx: "2027-02-17", nxs: 3, nxf: "2027-01-01", eps: [8, 8, 8]}).how, "weekly");   // a finale before the premiere is ignored
});

test("window: bingers get the month after the finale (or its own month in the first week)", () => {
  const w = x => ROT.window({t: "s", nx: "2027-01-10", nxs: 2, nxe: 1, eps: [8, 8], ...x}, TODAY, false);
  assert.equal(w({nxf: "2027-03-14"}).from, 4);                              // finishes 14 March: April
  assert.equal(w({nxf: "2027-03-03"}).from, 3);                              // finishes 3 March: March
  assert.equal(w({nxf: "2027-02-11", nxd: 1, nx: "2027-02-11"}).from, 2);    // all out 11 Feb: February
  assert.equal(w({nxf: "2027-02-20", nxd: 1, nx: "2027-02-20"}).from, 3);    // all out late in Feb: March
  assert.equal(w({eps: [8, 1]}).from, 2);                                    // length unknown: the month after it starts
  const x = w({nxf: "2027-03-14"});
  assert.equal(x.from, x.to); assert.equal(x.weekly, false);
});

test("window: weekly watchers get every month from the premiere to the finale", () => {
  const x = ROT.window({t: "s", nx: "2027-01-07", nxs: 3, nxe: 1, eps: [15, 15, 15]}, TODAY, true);
  assert.equal(x.weekly, true); assert.equal(x.from, 1); assert.equal(x.to, 4);     // 7 Jan to about 15 April
  const now = ROT.window({t: "s", nx: "2026-12-24", nxs: 2, nxe: 3, eps: [8, 8]}, TODAY, true);
  assert.equal(now.from, 0); assert.equal(now.to, 1);                               // airing now, ends late January
  const unknown = ROT.window({t: "s", nx: "2027-03-01", nxs: 2, nxe: 1, eps: [8, 1]}, TODAY, true);
  assert.equal(unknown.from, 3); assert.equal(unknown.to, 4);                       // a premiere month and the one after
});

/* ---------- The plan ---------- */

test("a new household with nothing: picks a service a month and stops when nothing is worth it", () => {
  const r = ROT.plan(base({pool: [...titles(3, "b"), ...titles(2, "c")]}));
  assert.deepEqual(picks(r), [[0, "b"], [1, "c"]]);
  assert.equal(r.drops.length, 0);
  assert.equal(r.months.length, 6);
  assert.equal(r.months[2].picks.length, 0);                                 // nothing left: skip the month
  assert.equal(r.total, 25);
  assert.equal(r.cands[0].id, "b");
});

test("kept services: one you pay for that's still the best value is kept; the rest are dropped before they renew", () => {
  const r = ROT.plan(base({owned: [{id: "a", renew: "2026-12-23"}, {id: "b", renew: "2026-12-28"}],
    pool: [...titles(4, "a"), ...titles(1, "b"), ...titles(1, "b", "going")]}));
  assert.equal(r[0].id, "a"); assert.equal(r[0].kept, true); assert.equal(r[0].renew, "2026-12-23");
  // b has a show in progress, so it isn't dropped mid-show: it stays a month to finish, then goes at the next renewal.
  const fin = r.find(e => e.id === "b" && e.m === 0);
  assert.ok(fin.finishing); assert.equal(fin.renew, "2026-12-28");
  const drop = r.drops.find(d => d.id === "b");
  assert.equal(drop.on, "2027-01-28"); assert.equal(drop.m, 1); assert.equal(drop.left, 0);
  assert.deepEqual(r.months[0].keeps, ["a", "b"]);
});

test("kept services: a service paid well into the month stays paid, and the decision waits for its renewal", () => {
  const r = ROT.plan(base({owned: [{id: "a", renew: "2027-01-10"}], pool: [...titles(5, "a"), ...titles(3, "b"), ...titles(100, "c", "more")]}));
  assert.deepEqual(r.months[0].sunk, ["a"]);                                 // paid until 10 Jan: December is covered
  assert.equal(r.months[0].cost, 20);                                        // a (already paid) plus this month's pick
  assert.equal(r[0].id, "b");                                                // so December's slot goes elsewhere
  const d = r.drops.find(x => x.id === "a");
  assert.equal(d.m, 1); assert.equal(d.on, "2027-01-10"); assert.equal(d.left, 0);   // watched in December: drop before it renews
});

test("kept services: \"Keep it\" on a renewal holds that month whatever the scores say, then the plan decides again", () => {
  const pool = [...titles(5, "b"), ...titles(20, "a", "more")];
  const free = ROT.plan(base({owned: [{id: "a", renew: "2026-12-23"}], pool}));
  assert.equal(free[0].id, "b");                                             // left alone, the plan would switch
  const r = ROT.plan(base({owned: [{id: "a", renew: "2026-12-23", keep: true}], pool}));
  assert.equal(r[0].id, "a"); assert.equal(r[0].kept, true);
  assert.equal(r[1].id, "b");                                                // next month it's a normal decision again
  assert.deepEqual(r.drops.map(d => [d.id, d.on]), [["a", "2027-01-23"]]);
  const later = ROT.plan(base({from: 1, owned: [{id: "a", renew: "2027-01-05", keep: true}], pool}));
  assert.equal(later[0].id, "a");                                            // even straight after its own month
});

test("kept services: the saving against keeping everything", () => {
  const r = ROT.plan(base({n: 12, owned: [{id: "a", renew: "2026-12-23"}, {id: "b", renew: "2026-12-23"}, {id: "c", renew: "2026-12-23"}],
    pool: [...titles(2, "a"), ...titles(200, "b", "more"), ...titles(200, "c", "more")]}));
  const keepAll = ROT.keepAll(35, 12);
  assert.equal(keepAll, 420);
  assert.ok(r.total < keepAll / 2, `plan ${r.total} should be well under ${keepAll}`);
  assert.equal(r.months.filter(m => m.picks.length > 1).length, 0);          // one at a time
  assert.equal(r.drops.filter(d => d.m === 0).length, 2);                    // two of the three go this month
});

test("kept services: always-keep (pinned) is never dropped and is paid every month", () => {
  const r = ROT.plan(base({svcs: ["b", "c"], pinned: ["a"], owned: [{id: "a", renew: "2026-12-23"}], pool: titles(3, "b")}));
  assert.ok(!r.drops.some(d => d.id === "a"));
  assert.ok(r.months.every(m => m.paid.includes("a")));
  assert.equal(r.months[0].cost, 20); assert.equal(r.months[3].cost, 10);
});

test("kept services: a yearly plan is never dropped mid-term", () => {
  const r = ROT.plan(base({n: 12, price: {a: 15, b: 10, c: 15}, owned: [{id: "a", renew: "2027-08-03", yearly: true}], pool: [...titles(3, "b"), ...titles(50, "a", "more")]}));
  assert.ok(!r.drops.some(d => d.m < 8));                                    // nothing dropped before the year is up
  assert.deepEqual(r.drops.map(d => [d.id, d.on, d.m]), [["a", "2027-08-03", 8]]);
  assert.deepEqual(r.months.slice(0, 7).map(m => m.sunk), Array(7).fill(["a"]));   // paid to 3 August
  assert.ok(!r.some(e => e.id === "a" && e.m < 7));
  const later = ROT.plan(base({n: 12, owned: [{id: "a", renew: "2027-04-03", yearly: true}], pool: titles(3, "b")}));
  assert.equal(later.drops[0].on, "2027-04-03");                             // the year ends inside the plan: decide then
});

test("kept services: a free trial costs nothing until it ends, then is dropped if it isn't worth paying for", () => {
  const r = ROT.plan(base({owned: [{id: "c", renew: "2027-01-12", trial: true}], pool: [...titles(2, "c"), ...titles(3, "b")]}));
  assert.equal(r.months[0].cost, 10);                                        // the trial is free; b is this month's pick
  const d = r.drops.find(x => x.id === "c");
  assert.equal(d.trial, true); assert.equal(d.on, "2027-01-12");
});

test("households: services either person pays for rotate together, one at a time", () => {
  // Alex pays for a, Sam for b: the plan treats both as the household's.
  const r = ROT.plan(base({owned: [{id: "a", renew: "2026-12-21"}, {id: "b", renew: "2026-12-22"}], pool: [...titles(3, "a"), ...titles(2, "b")]}));
  assert.deepEqual(r.months[0].paid, ["a"]);
  assert.equal(r.drops[0].id, "b"); assert.equal(r.drops[0].back, 2);       // not straight back: a month's gap first
});

test("held: a service cancelled lately doesn't come straight back, unless a show in progress needs it", () => {
  const held = {b: "2027-01-20"};
  const r = ROT.plan(base({held, pool: [...titles(4, "b"), ...titles(1, "c")]}));
  assert.equal(r[0].id, "c");                                                // b was just had
  assert.ok(!r.some(e => e.id === "b" && e.m === 0));
  const going = ROT.plan(base({held, pool: [...titles(1, "b", "going"), ...titles(1, "c")]}));
  assert.equal(going[0].id, "b");
});

test("no repeat within two months, unless a new season brings it back", () => {
  const pool = [...titles(2, "a"), ...titles(300, "a", "more"), ...titles(1, "b"), ...titles(1, "c")];
  const r = ROT.plan(base({pool}));
  const aMonths = r.filter(e => e.id === "a").map(e => e.m);
  for (let i = 1; i < aMonths.length; i++) assert.ok(aMonths[i] - aMonths[i - 1] > 2, `a in months ${aMonths}`);
  const back = [{k: "show", s: ["a"], fan: 100, pop: 50, from: 1, to: 1, weekly: false}];
  const r2 = ROT.plan(base({pool, back}));
  assert.deepEqual(r2.slice(0, 2).map(e => e.id), ["a", "a"]);              // straight back for the new season
  assert.equal(r2[1].back[0].k, "show");
});

test("w < 30 skips a month without ending the plan: a returning season later still gets its month", () => {
  const r = ROT.plan(base({pool: titles(1, "b"), back: [{k: "show", s: ["c"], fan: 70, pop: 1, from: 4, to: 4, weekly: false}]}));
  assert.deepEqual(picks(r), [[0, "b"], [4, "c"]]);
  assert.deepEqual(r.months.map(m => m.picks.length), [1, 0, 0, 0, 1, 0]);
});

test("binge watchers: the season's service in the month after it finishes, not before", () => {
  const w = ROT.window({t: "s", nx: "2027-01-07", nxs: 3, nxe: 1, eps: [15, 15, 15]}, TODAY, false);   // ends about 15 April
  const r = ROT.plan(base({back: [{k: "pitt", s: ["c"], fan: 100, pop: 60, from: w.from, to: w.to, weekly: false}]}));
  assert.deepEqual(picks(r), [[5, "c"]]);
});

test("weekly watchers: the service every month the season airs, then dropped", () => {
  const w = ROT.window({t: "s", nx: "2027-01-07", nxs: 3, nxe: 1, eps: [15, 15, 15]}, TODAY, true);
  const pool = [...titles(3, "a"), ...titles(300, "a", "more"), ...titles(300, "b", "more")];
  const r = ROT.plan(base({pool, back: [{k: "pitt", s: ["c"], fan: 70, pop: 60, from: w.from, to: w.to, weekly: true}]}));
  assert.deepEqual(r.filter(e => e.id === "c").map(e => e.m), [1, 2, 3, 4]);   // January to April, even against big libraries
  assert.ok(!r.some(e => e.id === "c" && e.m === 5));                          // no catch-up needed: every week was covered
});

test("weekly watchers: a missed weekly month leaves a catch-up after the finale", () => {
  const back = [{k: "show", s: ["c"], fan: 70, pop: 1, from: 1, to: 2, weekly: true}];
  const r = ROT.plan(base({back}));
  assert.deepEqual(r.map(e => [e.m, e.id]), [[1, "c"], [2, "c"]]);
  // Both weekly months taken by a must-have elsewhere (two shows weekly at once, one slot): catch up in month 3.
  const clash = [...back, {k: "other", s: ["b"], fan: 100, pop: 99, from: 1, to: 2, weekly: true}];
  const r2 = ROT.plan(base({back: clash}));
  assert.deepEqual(r2.map(e => [e.m, e.id]), [[1, "b"], [2, "b"], [3, "c"]]);
});

test("fixed monthly needs (sport) are paid on top, cover their titles and don't take the slot", () => {
  const r = ROT.plan(base({svcs: ["a", "b", "c"], fixed: m => m < 2 ? ["c"] : [], pool: [...titles(5, "c"), ...titles(2, "b")]}));
  assert.deepEqual(r.months[0].fixed, ["c"]);
  assert.equal(r[0].id, "b");                                                // c's titles are covered by the fixed month
  assert.equal(r.months[0].cost, 25);
  assert.equal(r.months[2].cost, 0);
});

test("a fixed need for a service you pay for keeps it without a drop", () => {
  const r = ROT.plan(base({owned: [{id: "c", renew: "2026-12-24"}], fixed: m => m < 3 ? ["c"] : [], pool: titles(1, "b")}));
  assert.ok(!r.drops.some(d => d.id === "c" && d.m < 3));
  assert.equal(r.drops.find(d => d.id === "c").m, 3);
});

test("this month's pick still running: the plan starts later, and what you have counts as watched", () => {
  const r = ROT.plan(base({from: 1, owned: [{id: "a", renew: "2027-01-05"}], pool: [...titles(3, "a"), ...titles(2, "b")]}));
  assert.equal(r[0].id, "b"); assert.equal(r[0].m, 0);
  assert.equal(r.drops[0].id, "a"); assert.equal(r.drops[0].m, 0);
  assert.equal(r.drops[0].left, 0);
  assert.equal(r.months[0].cost, 10);                                        // the pick's renewal isn't charged twice
  assert.deepEqual(r.months[0].sunk, []);
});

test("a month is the month you pay in: a renewal late in a month is decided that month, not counted as paid", () => {
  const r = ROT.plan(base({owned: [{id: "a", renew: "2027-01-28"}], pool: titles(3, "b")}));
  assert.deepEqual(r.months[0].sunk, ["a"]);                                 // paid in December
  assert.equal(r.drops[0].m, 1); assert.equal(r.drops[0].on, "2027-01-28");  // January: renew on the 28th or drop
});

test("two at a time: two slots a month, never the same service twice", () => {
  const r = ROT.plan(base({k: 2, pool: [...titles(3, "a"), ...titles(3, "b"), ...titles(3, "c")]}));
  assert.deepEqual(r.months[0].picks.sort(), ["a", "b"]);
  assert.equal(new Set(r.filter(e => e.m === 0).map(e => e.id)).size, 2);
});

test("date helpers: month steps keep the day, or the month's last day", () => {
  assert.equal(ROT.addMonths("2027-01-31", 1), "2027-02-28");
  assert.equal(ROT.addMonths("2026-12-20", 1), "2027-01-20");
  assert.equal(ROT.addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(ROT.monthIdx("2027-03-14", TODAY), 3);
});

test("a service with a show part-way through isn't dropped at its renewal: it stays a month to finish", () => {
  const I = base({owned: [{id: "a", renew: "2026-12-20"}, {id: "b", renew: "2026-12-22"}],
    pool: [...titles(6, "a"), ...titles(2, "b", "going")]});
  const r = ROT.plan(I);
  const fin = r.find(e => e.id === "b" && e.m === 0);
  assert.ok(fin && fin.finishing && fin.kept, "b kept to finish the shows in progress");
  assert.ok(!r.drops.some(d => d.id === "b" && d.m === 0), "b not dropped this month");
  assert.ok(r.drops.some(d => d.id === "b" && d.m === 1), "b dropped at the next renewal once finished");
});

test("shows in progress: hours left decide how long a service stays, at two hours a day", () => {
  const going = h => [{k: "g", s: ["b"], kind: "going", q: 8, h}];
  const plan = h => ROT.plan(base({owned: [{id: "b", renew: "2026-12-22"}], pool: [...titles(6, "a"), ...going(h)]}));
  // 5 hours: watched in the three days before it renews, so cancel before the 22nd.
  assert.ok(plan(5).drops.some(d => d.id === "b" && d.m === 0));
  // 40 hours: 6 watched before the renewal, the rest in the month after it. Kept once, dropped at the next renewal.
  const r40 = plan(40);
  assert.ok(r40.some(e => e.id === "b" && e.m === 0 && e.kept));
  assert.equal(r40.drops.find(d => d.id === "b").m, 1);
  // 100 hours: two months.
  const r100 = plan(100);
  assert.ok(r100.some(e => e.id === "b" && e.m === 1 && e.kept));
  assert.equal(r100.drops.find(d => d.id === "b").m, 2);
});

test("this month's pick still running: a service renewing before the plan starts is kept through it while a show there isn't finished", () => {
  const I = (h) => base({from: 1, owned: [{id: "b", renew: "2026-12-23"}], pool: [...titles(4, "a"), ...(h ? [{k: "g", s: ["b"], kind: "going", q: 8, h}] : [])]});
  const kept = ROT.plan(I(50));
  assert.deepEqual(kept.gapKeeps.map(g => [g.id, g.on, g.m]), [["b", "2026-12-23", -1]]);
  assert.ok(!kept.drops.some(d => d.on === "2026-12-23"), "not dropped mid-show");
  assert.deepEqual(kept.drops.filter(d => d.id === "b").map(d => [d.on, d.m]), [["2027-01-23", 0]]);
  const idle = ROT.plan(I(0));
  assert.deepEqual(idle.gapKeeps, []);
  assert.deepEqual(idle.drops.filter(d => d.id === "b").map(d => [d.on, d.m]), [["2026-12-23", -1]]);   // in the month before the plan
});

test("a service joined for a show in progress stays until it's finished, despite the gap rule", () => {
  const r = ROT.plan(base({pool: [{k: "g", s: ["b"], kind: "going", q: 8, h: 100}, ...titles(3, "a", "more"), ...titles(3, "c", "more")]}));
  assert.deepEqual(r.filter(e => e.id === "b").map(e => e.m), [0, 1]);
});

test("a show part-way through beats a big library you've had lately: it isn't left waiting for months", () => {
  const lib = (s, n) => Array.from({length: n}, (_, i) => ({k: `${s}-more-${i}`, s: [s], kind: "more", q: 7}));
  const r = ROT.plan(base({n: 4, price: {a: 10, b: 10, c: 12}, pool: [...lib("a", 470), ...lib("b", 470), ...lib("c", 280), {k: "got", s: ["c"], kind: "going", q: 9, h: 50}]}));
  assert.equal(r[0].id, "c", "the service with the show in progress comes first");
});

test("switching away from a paid service needs titles you want, not just a bigger catalogue", () => {
  const r = ROT.plan(base({owned: [{id: "a", renew: "2026-12-28"}], pool: [...titles(300, "a", "more"), ...titles(400, "b", "more")]}));
  assert.ok(!r.some(e => e.m === 0 && e.id === "b"), "no switch to b for its library while a renews");
  const r2 = ROT.plan(base({owned: [{id: "a", renew: "2026-12-28"}], pool: [...titles(300, "a", "more"), ...titles(3, "b")]}));
  assert.equal(r2.find(e => e.m === 0)?.id, "b", "titles on the watchlist still earn the switch");
});

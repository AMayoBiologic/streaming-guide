// Title page logic in lib.js. Run: node --test tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const require = createRequire(import.meta.url);
const GAME = globalThis.GAME = require("../game.js");
const L = require("../lib.js");
const today = GAME.today();
const addDays = n => { const d = new Date(today + "T12:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

test("seasonRows marks seen, current and unseen seasons from progress", () => {
  const t = {t: "s", y: 2016, eps: [8, 9, 8], er: 50};
  const rows = L.seasonRows(t, {s: "p", se: 2, ep: 3});
  assert.deepEqual(rows.map(r => r.state), ["done", "now", "todo"]);
  assert.deepEqual(rows.map(r => r.seen), [8, 3, 0]);
  assert.equal(rows[0].year, 2016);
  assert.equal(rows[1].year, null);
});

test("seasonRows: watched means every aired season seen; not started means none", () => {
  const t = {t: "s", eps: [6, 6]};
  assert.deepEqual(L.seasonRows(t, {s: "w"}).map(r => r.state), ["done", "done"]);
  assert.deepEqual(L.seasonRows(t, undefined).map(r => r.state), ["todo", "todo"]);
});

test("seasonRows: starting a season you haven't watched any of yet counts as current", () => {
  assert.deepEqual(L.seasonRows({t: "s", eps: [6, 6]}, {s: "p", se: 2, ep: 0}).map(r => r.state), ["done", "now"]);
});

test("seasonRows uses season years when the data has them", () => {
  const rows = L.seasonRows({t: "s", y: 2019, eps: [9, 9]}, null, [2019, 2022]);
  assert.deepEqual(rows.map(r => r.year), [2019, 2022]);
});

test("seasonRows shows an announced season with its start date", () => {
  const nx = addDays(20);
  const t = {t: "s", eps: [10, 10, 0], nx, nxs: 3, nxe: 1};
  const rows = L.seasonRows(t, {s: "p", se: 2, ep: 10});
  assert.equal(rows.length, 3);
  assert.equal(rows[2].state, "soon");
  assert.equal(rows[2].date, nx);
  assert.equal(rows[1].state, "done");
});

test("seasonRows adds a premiere TMDB hasn't listed as a season yet, and drops other empty trailing seasons", () => {
  const nx = addDays(5);
  assert.equal(L.seasonRows({t: "s", eps: [8, 8], nx, nxs: 3, nxe: 1}).length, 3);
  assert.equal(L.seasonRows({t: "s", eps: [8, 8, 0, 0]}).length, 2);
});

test("seasonRows: a season still airing counts only episodes out so far", () => {
  const t = {t: "s", eps: [10, 8], nx: addDays(3), nxs: 2, nxe: 6};
  const r = L.seasonRows(t, {s: "p", se: 2, ep: 5})[1];
  assert.equal(r.count, 8);
  assert.equal(r.out, 5);
  assert.equal(r.state, "done");               // caught up with what's out
});

test("seasonRows: no episode data gives no rows", () => {
  assert.deepEqual(L.seasonRows({t: "s"}), []);
});

test("minutesLeftIn counts aired episodes still to watch", () => {
  const t = {t: "s", eps: [8, 9], er: 50};
  assert.equal(L.minutesLeftIn(t, undefined), 17 * 50);
  assert.equal(L.minutesLeftIn(t, {s: "p", se: 2, ep: 3}), 6 * 50);
  assert.equal(L.minutesLeftIn(t, {s: "w"}), 0);
  assert.equal(L.minutesLeftIn({t: "s"}, undefined), null);
});

test("aboutTime reads naturally", () => {
  assert.equal(L.aboutTime(0), "");
  assert.equal(L.aboutTime(42), "about 40 minutes");
  assert.equal(L.aboutTime(3), "about 5 minutes");
  assert.equal(L.aboutTime(70), "about an hour");
  assert.equal(L.aboutTime(355), "about 6 hours");
});

test("tasteFit: similar titles you loved make a great match, with the reason", () => {
  const f = L.tasteFit({likes: ["Sci-Fi", "Drama"], recs: [{n: "Severance", r: 5}, {n: "Dark", r: 5}], q: 8.6});
  assert.equal(f.lv, 3);
  assert.equal(f.label, "Great match");
  assert.equal(f.why, "You rated Severance and Dark 5 stars and like sci-fi and dramas");
});

test("tasteFit speaks about a partner in the third person", () => {
  const f = L.tasteFit({name: "Sam", you: false, likes: ["Comedy"], q: 7.4});
  assert.equal(f.why, "Sam likes comedies");
  assert.equal(f.lv, 2);
  const g = L.tasteFit({name: "Sam", you: false, recs: [{n: "Dark", r: 5}, {n: "Lost", r: 4}], q: 7});
  assert.equal(g.why, "Sam rated Dark 5 stars and Lost 4");
});

test("tasteFit is honest about a poor fit", () => {
  const f = L.tasteFit({dislikes: ["Horror"], q: 6.2});
  assert.equal(f.lv, 0);
  assert.equal(f.label, "Probably not");
  assert.equal(f.why, "You don't usually go for horror");
  const g = L.tasteFit({name: "Sam", you: false, likes: ["Drama"], dislikes: ["Horror"], q: 7});
  assert.equal(g.why, "Sam likes dramas, but doesn't usually go for horror");
  assert.equal(L.tasteFit({q: 6}).why, "Not much like what you usually watch");
  assert.equal(L.tasteFit({q: 8.2}).why, "Not your usual genres, but rated 8.2");
});

test("tasteFit says when there's nothing to go on", () => {
  assert.equal(L.tasteFit({known: false}).lv, -1);
  assert.equal(L.tasteFit({known: false}).label, "Hard to say");
  assert.match(L.tasteFit({taste: false, name: "Sam", you: false}).why, /Once Sam rates/);
  // ...but a loved similar title is enough even for a title with little data
  assert.ok(L.tasteFit({known: false, recs: [{n: "Dark", r: 5}]}).lv >= 1);
});

test("householdFit sums up two people", () => {
  assert.equal(L.householdFit([3, 2], ["you", "Sam"]), "Good for both of you");
  assert.equal(L.householdFit([3, 0], ["you", "Sam"]), "More one for you");
  assert.equal(L.householdFit([1, 2], ["you", "Sam"]), "More one for Sam");
  assert.equal(L.householdFit([0, 0], ["you", "Sam"]), "Probably not for either of you");
  assert.equal(L.householdFit([1, -1], ["you", "Sam"]), "Worth a look");
  assert.equal(L.householdFit([3, 3], ["you", "Sam"], true), "You've both seen it");
  assert.equal(L.householdFit([-1, -1], ["you", "Sam"]), "Hard to say");
});

test("costLine answers what it costs this household", () => {
  const nf = {name: "Netflix", from: 9.99}, sbs = {name: "SBS On Demand", free: true}, stan = {name: "Stan", from: 9.99}, para = {name: "Paramount+", from: 7.99};
  assert.equal(L.costLine([{...nf, who: "Sam"}, sbs]).text, "Included in Netflix, which Sam has");
  assert.equal(L.costLine([{...nf, who: "you"}]).text, "Included in Netflix, which you have");
  assert.equal(L.costLine([nf, sbs]).text, "Free on SBS On Demand");
  assert.equal(L.costLine([{...stan, pick: "March"}, nf]).text, "On Stan, $9.99 a month: your pick for March");
  assert.equal(L.costLine([{...stan, pick: "this month"}]).text, "On Stan, $9.99 a month: your pick this month");
  assert.equal(L.costLine([{...para, pick: "March", at: 2}, {...stan, pick: "this month", at: 0}]).text, "On Stan, $9.99 a month: your pick this month");
  assert.equal(L.costLine([nf, para]).text, "On Paramount+, from $7.99 a month (or 1 other service). You don't have it");
  assert.equal(L.costLine([]).kind, "none");
});

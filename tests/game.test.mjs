// Run: node --test tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const require = createRequire(import.meta.url);
const GAME = require("../game.js");

const svc = {
  netflix: {id: "netflix", name: "Netflix", from: 9.99},
  stan: {id: "stan", name: "Stan", from: 9.99},
  sbs: {id: "sbs", name: "SBS", from: 0, free: true},
};
const titles = [
  {i: 1, t: "m", n: "A", g: [0], s: ["netflix"], rt: 120, r: 8, v: 1000},
  {i: 2, t: "s", n: "B", g: [1], s: ["stan"], ss: 2, ep: 20, er: 50, r: 7, v: 500, eps: [10, 10]},
  {i: 3, t: "m", n: "C", g: [0], s: ["sbs"], rt: 90, r: 7, v: 200},
];
const DATA = {svc, byKey: new Map(titles.map(t => [t.t + t.i, t])), genres: ["Drama", "Comedy"]};
const today = GAME.today();

test("levels climb and are named", () => {
  assert.equal(GAME.level(0).level, 1);
  assert.ok(GAME.level(GAME.need(5)).level === 5);
  assert.ok(GAME.level(100000).name);
});

test("a long series marked watched counts at most 100 hours", () => {
  const huge = {t: "s", ss: 40, ep: 4000, er: 60};
  assert.equal(GAME.minutes(huge, {s: "w"}), 100 * 60);
});

test("tracked episodes give exact minutes", () => {
  assert.equal(GAME.minutes(titles[1], {s: "p", se: 2, ep: 3}), (10 + 3) * 50);
});

test("your own price beats the cheapest plan", () => {
  const p = {price: {netflix: 20.99}};
  assert.equal(GAME.priceOf(p, DATA, "netflix"), 20.99);
  assert.equal(GAME.priceOf(p, DATA, "stan"), 9.99);
});

test("spend by month counts a subscription in every month it was on", () => {
  const p = {owned: ["netflix"], price: {}, subs: [{id: "netflix", a: today, b: null}]};
  const months = GAME.spendByMonth(p, DATA, 3);
  assert.equal(months.length, 3);
  assert.equal(months[2].total, 9.99);
  assert.equal(months[0].total, 0);
});

test("value per title charges a watch to a service you pay for", () => {
  const p = {owned: ["netflix"], price: {}, log: {m1: {s: "w", r: 4, d: today}, m3: {s: "w", r: 3, d: today}}};
  const v = GAME.value(p, DATA, null);
  const nf = v.find(x => x.s.id === "netflix");
  assert.equal(nf.n, 1);
  assert.equal(nf.each, 9.99);
  assert.ok(!v.find(x => x.s.id === "sbs"), "free services aren't billed");
});

test("backlog entries from Quick rate don't count towards streaks", () => {
  const p = {log: {m1: {s: "w", r: 4, d: today, q: 1}}};
  const sum = GAME.summary(p, DATA, {others: []});
  assert.equal(sum.streak.current, 0);
});

// Run: node --test tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const require = createRequire(import.meta.url);
const GAME = globalThis.GAME = require("../game.js");
const L = require("../lib.js");

test("parseCSV handles quotes, commas and blank lines", () => {
  const rows = L.parseCSV('Const,Title,Year\r\ntt1,"Crouching Tiger, Hidden Dragon",2000\r\ntt2,"He said ""hi""",1999\r\n');
  assert.equal(rows.length, 2);
  assert.equal(rows[0].Title, "Crouching Tiger, Hidden Dragon");
  assert.equal(rows[1].Title, 'He said "hi"');
  assert.equal(rows[1].Year, "1999");
});

test("parseCSV drops a byte-order mark from the first header", () => {
  const rows = L.parseCSV("\uFEFFName,Year\nParasite,2019\n");
  assert.equal(rows[0].Name, "Parasite");
});

test("episodes: progress, up next and rolling into the next season", () => {
  const t = {t: "s", eps: [3, 2], ss: 2, ep: 5};
  const e = {s: "p", se: 1, ep: 0};
  assert.deepEqual(L.upNext(t, e), {se: 1, ep: 1});
  const p = {log: {s1: e}};
  for (let i = 0; i < 3; i++) L.bumpEpisode(p, "s1", t, 1);
  assert.equal(e.se, 1); assert.equal(e.ep, 3);
  L.bumpEpisode(p, "s1", t, 1);                       // end of season 1 rolls into season 2
  assert.equal(e.se, 2); assert.equal(e.ep, 1);
  assert.equal(L.progressOf(t, e).done, 4);
  L.bumpEpisode(p, "s1", t, -1); L.bumpEpisode(p, "s1", t, -1);   // back past the start returns to season 1's last
  assert.equal(e.se, 1); assert.equal(e.ep, 3);
  e.se = 2; e.ep = 2;
  assert.equal(L.upNext(t, e), null);                 // caught up
});

test("episodes: an even split when TMDB has no per-season counts", () => {
  assert.deepEqual(L.epsOf({ss: 3, ep: 30}), [10, 10, 10]);
  assert.equal(L.epsOf({}), null);
});

test("next renewal steps monthly, and yearly on a yearly plan", () => {
  const today = GAME.today();
  const [y, m] = today.split("-").map(Number);
  const anchor = `${y - 1}-${String(m).padStart(2, "0")}-28`;
  const p = {renew: {x: anchor}, subs: [], yearly: {}};
  const r = L.nextRenewal(p, "x");
  assert.ok(r >= today, `${r} is not after ${today}`);
  assert.equal(r.slice(8), "28");
  p.yearly.x = 100;
  const ry = L.nextRenewal(p, "x");
  assert.equal(ry.slice(5), anchor.slice(5));         // same day of the year
});

test("next renewal on the 31st falls on the last day of short months", () => {
  const p = {renew: {x: "2026-01-31"}, subs: [], yearly: {}};
  const r = L.nextRenewal(p, "x");
  const last = new Date(Number(r.slice(0, 4)), Number(r.slice(5, 7)), 0).getDate();
  assert.equal(Number(r.slice(8)), Math.min(31, last));
});

test("dayBefore crosses month and year boundaries", () => {
  assert.equal(L.dayBefore("2027-01-01"), "2026-12-31");
  assert.equal(L.dayBefore("2028-03-01"), "2028-02-29");
});

test("Australian classifications group correctly", () => {
  assert.equal(L.certGroup("PG"), "kids");
  assert.equal(L.certGroup("G"), "kids");
  assert.equal(L.certGroup("M"), "m");
  assert.equal(L.certGroup("MA 15+"), "adult");
  assert.equal(L.certGroup("R 18+"), "adult");
  assert.equal(L.certGroup(""), null);
});

test("leftOf: whole runtime when not started, the rest when part-way", () => {
  const film = {t: "m", rt: 120};
  assert.equal(L.leftOf(film, null, GAME.minutes), 120);
  const show = {t: "s", eps: [10, 10], ss: 2, ep: 20, er: 30};
  assert.equal(L.leftOf(show, null, GAME.minutes), 600);
  assert.equal(L.leftOf(show, {s: "p", se: 2, ep: 0}, GAME.minutes), 300);   // season 1 done
  assert.equal(L.leftOf(show, {s: "p", se: 2, ep: 10}, GAME.minutes), 0);
});

test("epsOf counts only aired episodes", () => {
  const real = GAME.today; GAME.today = () => "2027-01-01";
  // Bluey-style trailing empty season
  assert.deepEqual(L.epsOf({eps: [52, 52, 49, 0]}), [52, 52, 49]);
  // season 9 announced (18 eps) but its first episode airs 6 Jan: not watchable yet
  assert.deepEqual(L.epsOf({eps: [10, 10, 18], nx: "2027-01-06", nxs: 3, nxe: 1}), [10, 10]);
  // mid-season: episode 8 airs next week, so 7 have aired
  assert.deepEqual(L.epsOf({eps: [10, 10, 18], nx: "2027-01-06", nxs: 3, nxe: 8}), [10, 10, 7]);
  // caught up on what's aired
  assert.equal(L.upNext({eps: [10, 10, 18], nx: "2027-01-06", nxs: 3, nxe: 8}, {s: "p", se: 3, ep: 7}), null);
  // the next episode aired 9 days ago (weekly): episodes 8 and 9 are out
  assert.deepEqual(L.epsOf({eps: [10, 10, 18], nx: "2026-12-23", nxs: 3, nxe: 8}), [10, 10, 9]);
  GAME.today = real;
});

// Run: node --test tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const require = createRequire(import.meta.url);
const P = require("../pick.js");

const keys = ["s1396", "m27205", "s136315", "m1866031", "s1", "m8388607"];

test("title codes round-trip, four characters each", () => {
  for (const k of keys) { const c = P.codeOf(k); assert.equal(c.length, 4); assert.equal(P.keyOf(c), k); }
  assert.equal(P.codeOf("m8388608"), null);            // too big for 24 bits
  assert.equal(P.codeOf("m0"), null);
  assert.equal(P.codeOf("x12"), null);
  assert.equal(P.codeOf("m12<b>"), null);
  assert.equal(P.keyOf("AAAA"), null);                 // id 0
  assert.equal(P.keyOf("AA$A"), null);
});

test("answers round-trip, including none and all", () => {
  for (const v of [[], [true], [false], [true, false, true], Array(30).fill(true), Array(20).fill(false), Array.from({length: 17}, (_, i) => i % 3 === 0)]) {
    const s = P.answersOut(v);
    assert.deepEqual(P.answersIn(s, 30), v);
  }
  assert.equal(P.answersIn("3", 2), null);             // more answers than cards
  assert.equal(P.answersIn("2z", 2), null);            // yes bits past the answered cards
  assert.equal(P.answersIn("A1", 5), null);
  assert.equal(P.answersIn("", 5), null);
});

test("a link round-trips, first person only and with the reply", () => {
  const a = [true, false, true, true, false, false];
  const s = P.encode({seed: 4242, keys, a, an: "Alex"});
  assert.match(s, /^1\.[0-9a-z]+\.[A-Za-z0-9_-]{24}\.[0-9a-z]+\.Alex$/);
  assert.deepEqual(P.decode(s), {seed: 4242, keys, a, an: "Alex"});
  assert.deepEqual(P.decode("#pick=" + s), {seed: 4242, keys, a, an: "Alex"});
  const b = [true, true, false, true, false, true];
  const r = P.encode({seed: 4242, keys, a, an: "Alex", b, bn: "Sam"});
  assert.deepEqual(P.decode(r), {seed: 4242, keys, a, an: "Alex", b, bn: "Sam"});
  // The reply with no name for the second person doesn't end in a dot.
  const r2 = P.encode({seed: 4242, keys, a, an: "Alex", b, bn: ""});
  assert.ok(!r2.endsWith("."));
  assert.deepEqual(P.decode(r2), {seed: 4242, keys, a, an: "Alex", b, bn: ""});
});

test("twenty titles make a short link", () => {
  const k20 = Array.from({length: 20}, (_, i) => (i % 2 ? "s" : "m") + (1500000 + i * 7919));
  const s = P.encode({seed: 1679615, keys: k20, a: Array(20).fill(true), an: "Alex", b: Array(20).fill(true), bn: "Sam"});
  assert.ok(s.length < 110, `link part is ${s.length} characters`);
});

test("names: odd characters are escaped or dropped, never break the link", () => {
  const tricky = ["Zoë", "Mary-Jane", "J.R.", "a_b~c", "<img src=x onerror=1>", "Tom & Jerry", "Name\u202Egnp.exe", "x".repeat(40), "  spaced   out  "];
  for (const n of tricky) {
    const s = P.encode({seed: 1, keys: keys.slice(0, 2), a: [true, false], an: n});
    const d = P.decode(s);
    assert.ok(d, n);
    assert.equal(d.an, P.cleanName(n));
    assert.ok(d.an.length <= 20);
    assert.ok(!/[\u202a-\u202e]/.test(d.an));
  }
  assert.equal(P.cleanName("  spaced   out  "), "spaced out");
});

test("bad links are refused, not half-read", () => {
  const good = P.encode({seed: 9, keys: keys.slice(0, 3), a: [true, true, false], an: "Alex"});
  const bad = [
    "", "1", "2" + good.slice(1), good.replace(/^1\./, "1.ZZ."), good + ".", good + ".3.Sam.extra.more",
    good.replace(/\.[A-Za-z0-9_-]{12}\./, ".AAA.") ,                     // not a whole number of titles
    good.replace(/\.[A-Za-z0-9_-]{12}\./, "." + P.codeOf("s1").repeat(3) + "."),   // the same title twice
    good.replace(/\.3[0-9a-z]*\./, ".5v."),                            // five answers for three cards
    good.replace(/Alex$/, "%E0%A4%A"),                                  // broken encoding
    "1.1." + "AAAB".repeat(31) + ".1.Alex",                             // too many cards
    "x".repeat(700),
  ];
  for (const s of bad) assert.equal(P.decode(s), null, s);
  assert.equal(P.decode(null), null);
  assert.equal(P.encode({seed: 1, keys: [], a: []}), null);
  assert.equal(P.encode({seed: 1, keys: ["m99999999"], a: []}), null);
});

test("deck: same seed, same deck; best titles kept; no title twice", () => {
  const pool = Array.from({length: 30}, (_, i) => ({k: (i % 3 ? "m" : "s") + (100 + i), w: 30 - i, g: i % 6, t: i % 3 ? "m" : "s"}));
  pool.push({...pool[0]});                                               // a duplicate
  const d1 = P.buildDeck(pool, 20, 77), d2 = P.buildDeck([...pool].reverse(), 20, 77), d3 = P.buildDeck(pool, 20, 78);
  assert.equal(d1.length, 20);
  assert.deepEqual(d1, d2);
  assert.notDeepEqual(d1, d3);
  assert.equal(new Set(d1).size, 20);
  for (const k of pool.slice(0, 5).map(x => x.k)) assert.ok(d1.includes(k), k);   // the strongest five are in
  assert.ok(d1.indexOf("s100") < 10, "the strongest is near the front");
});

test("deck: no more than a third from one genre while others are there, and a mix of films and series", () => {
  const pool = [
    ...Array.from({length: 20}, (_, i) => ({k: "m" + (1000 + i), w: 100 - i, g: 3, t: "m"})),     // lots of strong films in one genre
    ...Array.from({length: 20}, (_, i) => ({k: "s" + (2000 + i), w: 50 - i, g: i % 4 + 4, t: "s"})),
  ];
  const d = P.buildDeck(pool, 20, 5);
  assert.equal(d.length, 20);
  assert.ok(d.filter(k => +k.slice(1) < 2000).length <= 7);
  assert.ok(d.filter(k => k[0] === "s").length >= 5);
});

test("deck: a small pool gives a small deck; bad keys are skipped", () => {
  assert.deepEqual(P.buildDeck([], 20, 1), []);
  const d = P.buildDeck([{k: "m1", w: 1, g: 0, t: "m"}, {k: "bad", w: 9, g: 0, t: "m"}, {k: "s2", w: 2, g: 0, t: "s"}], 20, 1);
  assert.deepEqual([...d].sort(), ["m1", "s2"]);
});

test("matches, one-sided yeses and ranking", () => {
  const a = [true, true, false, true, false], b = [true, false, false, true];
  assert.deepEqual(P.matches(a, b), [0, 3]);
  assert.deepEqual(P.halfYes(a, b), [1]);                                  // card 4 wasn't reached by the second person
  assert.deepEqual(P.rank([0, 3, 5], i => ({0: 1, 3: 9, 5: null})[i]), [3, 0, 5]);
  assert.deepEqual(P.rank([4, 2], () => 0), [2, 4]);
});

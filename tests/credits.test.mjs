// The weekly refresh's credits and season years (scripts/credits.mjs), against mock TMDB responses.
import test from "node:test";
import assert from "node:assert/strict";
import {credits, seasonYears} from "../scripts/credits.mjs";

const person = (name, profile_path = null, extra = {}) => ({name, profile_path, ...extra});

test("credits: top 10 cast with photo paths in the same order, nulls where TMDB has none", () => {
  const cast = Array.from({length: 12}, (_, i) => person(`Actor ${i}`, i % 2 ? null : `/p${i}.jpg`));
  const c = credits({credits: {cast, crew: [person("Dee Rector", "/d.jpg", {job: "Director"}), person("Ed Itor", "/e.jpg", {job: "Editor"})]}}, true);
  assert.equal(c.cast.length, 10);
  assert.equal(c.cp.length, 10);
  assert.equal(c.cp[0], "/p0.jpg");
  assert.equal(c.cp[1], null);
  assert.deepEqual(c.by, ["Dee Rector"]);
  assert.deepEqual(c.bp, ["/d.jpg"]);
});

test("credits: series use their creators; a director listed twice counts once", () => {
  const s = credits({created_by: [person("Cree Ator", "/c.png"), person("Two", null)], credits: {cast: []}}, false);
  assert.deepEqual(s.by, ["Cree Ator", "Two"]);
  assert.deepEqual(s.bp, ["/c.png", null]);
  const m = credits({credits: {crew: [person("Same", null, {job: "Director"}), person("Same", null, {job: "Director"})]}}, true);
  assert.deepEqual(m.by, ["Same"]);
  assert.deepEqual(m.cast, []);
});

test("credits: odd photo paths are dropped, not passed through", () => {
  const c = credits({credits: {cast: [person("A", "javascript:alert(1)"), person("B", "/ok_1-2.jpg"), person("C", "/../x.jpg")]}}, true);
  assert.deepEqual(c.cp, [null, "/ok_1-2.jpg", null]);
});

test("credits: a response with no credits gives empty lists", () => {
  assert.deepEqual(credits({}, true), {cast: [], cp: [], by: [], bp: []});
});

test("seasonYears: one year per season, specials left out, unknown years null", () => {
  const d = {seasons: [{season_number: 0, air_date: "2015-01-01"}, {season_number: 2, air_date: "2018-07-04"}, {season_number: 1, air_date: "2016-07-15"}, {season_number: 3, air_date: null}]};
  assert.deepEqual(seasonYears(d), [2016, 2018, null]);
  assert.equal(seasonYears({seasons: [{season_number: 1}]}), null);
  assert.equal(seasonYears({}), null);
});

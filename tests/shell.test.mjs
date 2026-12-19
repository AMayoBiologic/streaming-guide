// The page shell: every script and style the page loads exists and carries a real version, so the
// service worker (cache first by ?v=) picks up a new release. A placeholder like ?v=X never changes,
// so returning visitors would keep old scripts next to new ones.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync, existsSync} from "node:fs";

const root = new URL("../", import.meta.url);
const html = readFileSync(new URL("index.html", root), "utf8");
const local = [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"]+\.(?:js|css)(?:\?[^"]*)?)"/g)].map(m => m[1]).filter(u => !/^https?:/.test(u));

test("index.html: every local script and stylesheet exists", () => {
  assert.ok(local.length >= 3);
  for (const u of local) assert.ok(existsSync(new URL(u.split("?")[0], root)), `${u} is missing`);
});

test("index.html: every local script and stylesheet has a numeric ?v=", () => {
  for (const u of local) assert.match(u, /\?v=\d{8,}$/, `${u} needs a numeric version`);
});

test("index.html: all scripts share one version, so a release never mixes old and new", () => {
  const vs = new Set(local.filter(u => /\.js\?/.test(u)).map(u => u.split("?v=")[1]));
  assert.equal(vs.size, 1, [...vs].join(", "));
});

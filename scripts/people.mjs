// Builds data/people.json from the per-title files in data/t/: everyone in the catalogue's cast (top 10),
// directors and creators, with the titles they're in. Loaded by the app only when someone searches.
// Kept small: people in at least two catalogue titles, plus every director and creator.
import fs from "node:fs/promises";
const dir = new URL("../data/", import.meta.url);
const cat = JSON.parse(await fs.readFile(new URL("catalogue.json", dir), "utf8"));
const keys = new Set(cat.titles.map(t => t.t + t.i));
const pop = Object.fromEntries(cat.titles.map(t => [t.t + t.i, t.pop]));
const people = new Map();                       // name -> {k: Set, crew: bool}
for (let n = 0; n < 100; n++) {
  let sh = {};
  try { sh = JSON.parse(await fs.readFile(new URL(`t/${n}.json`, dir), "utf8")); } catch {}
  for (const [k, x] of Object.entries(sh)) {
    if (!keys.has(k)) continue;
    for (const [list, crew] of [[x.cast || [], false], [x.by || [], true]])
      for (const name of list) { const p = people.get(name) || {k: new Set(), crew: false}; p.k.add(k); p.crew ||= crew; people.set(name, p); }
  }
}
const out = [...people].filter(([, p]) => p.k.size >= 2 || p.crew)
  .map(([name, p]) => [name, [...p.k].sort((a, b) => pop[b] - pop[a])])
  .sort((a, b) => b[1].length - a[1].length);
await fs.writeFile(new URL("people.json", dir), JSON.stringify(out));
console.log(`People: ${out.length}`);

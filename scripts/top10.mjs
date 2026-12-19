// Netflix's own weekly Top 10 for Australia (films and series), from the public file Netflix publishes at
// netflix.com/tudum/top10. Matched to the catalogue or the full index by name. Writes data/top10.json:
//   {week, top: [{cat, rank, title, season, weeks, k}], extra: [{k, n, y, p, s, rb}]}
// `extra` carries the basics of matched titles that aren't in the catalogue (from data/all.json), so the app can
// show the whole Top 10 without downloading the full index: n name, y year, p poster path ("/abc.jpg" or null),
// s service ids, rb 1 if it can be rented or bought.
import fs from "node:fs/promises";
const r = await fetch("https://www.netflix.com/tudum/top10/data/all-weeks-countries.tsv");
if (!r.ok) { console.error(`Top 10: ${r.status}`); process.exit(1); }
const rows = (await r.text()).split("\n").map(l => l.split("\t")).filter(c => c[1] === "AU");
const week = rows.map(c => c[2]).sort().pop();
const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const dir = new URL("../data/", import.meta.url);
const cat = JSON.parse(await fs.readFile(new URL("catalogue.json", dir), "utf8"));
let all = null; try { all = JSON.parse(await fs.readFile(new URL("all.json", dir), "utf8")); } catch {}
// Name -> key, preferring titles on Netflix, then the most popular.
const byName = new Map();
const offer = (n, k, kind, onNetflix, weight) => { const key = kind + "|" + norm(n), cur = byName.get(key);
  if (!cur || onNetflix > cur.nf || (onNetflix === cur.nf && weight > cur.w)) byName.set(key, {k, nf: onNetflix, w: weight}); };
for (const t of cat.titles) offer(t.n, t.t + t.i, t.t, t.s.includes("netflix") ? 1 : 0, t.v);
if (all) { const nf = all.svcs.indexOf("netflix");
  all.id.forEach((id, j) => offer(all.n[j], (id < 0 ? "s" : "m") + Math.abs(id), id < 0 ? "s" : "m", all.m[j] & (1 << nf) ? 1 : 0, all.v[j])); }
const top = rows.filter(c => c[2] === week).map(c => {
  const kind = /TV/i.test(c[3]) ? "s" : "m";
  let hit = byName.get(kind + "|" + norm(c[5]));
  if (!hit) {   // "Dr. Seuss' The Grinch" is "The Grinch" on TMDB: try the longest known name the title ends with, on Netflix
    const n = norm(c[5]);
    let best = null;
    for (const [key, v] of byName) { const [kd, nm] = key.split("|"); if (kd === kind && v.nf && nm.length >= 6 && n.endsWith(" " + nm) && (!best || nm.length > best.len)) best = {...v, len: nm.length}; }
    hit = best;
  }
  return {cat: kind, rank: Number(c[4]), title: c[5], season: c[6] === "N/A" ? null : c[6], weeks: Number(c[7]), k: hit ? hit.k : null};
}).sort((a, b) => a.cat.localeCompare(b.cat) || a.rank - b.rank);
const inCat = new Set(cat.titles.map(t => t.t + t.i)), extra = [];
if (all) {
  const row = new Map(all.id.map((id, j) => [(id < 0 ? "s" : "m") + Math.abs(id), j]));
  for (const k of new Set(top.map(x => x.k).filter(k => k && !inCat.has(k)))) {
    const j = row.get(k); if (j === undefined) continue;
    extra.push({k, n: all.n[j], y: all.y[j] || null, p: all.p[j] ? `/${all.p[j]}.jpg` : null,
      s: all.svcs.filter((id, i) => all.m[j] & (1 << i)), rb: all.m[j] & (1 << 30) ? 1 : 0});
  }
}
await fs.writeFile(new URL("top10.json", dir), JSON.stringify({week, top, extra}));
console.log(`Top 10: week of ${week}, ${top.length} entries, ${top.filter(x => x.k).length} matched, ${extra.length} from the full index.`);

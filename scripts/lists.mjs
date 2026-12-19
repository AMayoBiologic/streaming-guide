// Keeps data/lists.json matched to the catalogue. Each hand-made list (Best Picture, AACTA Best Film,
// Australian essentials) stores names and years from its sources; this script finds each one's key
// (m123 = TMDB film 123, s456 = TMDB series 456) in data/catalogue.json or data/all.json and writes it as `k`.
//  - `id` is a key pinned from the source (Wikidata gives TMDB ids) or by hand to fix a wrong match: it always wins.
//  - Otherwise the name must match (ignoring case, punctuation and a leading "The") and the year be within one,
//    same type (film or series); among several, Australian titles first, then the most votes.
//  - A title found nowhere keeps `k` empty: the app shows it as not streaming.
// Run after index.mjs in the weekly refresh: node scripts/lists.mjs   (no network, no key)
import fs from "node:fs/promises";
import {fileURLToPath} from "node:url";

export const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ")
  .replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/^(the|a|an) /, "");

// Every known title as {k, n, y, v, au}: the catalogue in full, all.json for the rest.
export function buildIndex(cat, all) {
  const byName = new Map(), keys = new Set();
  const add = x => { keys.add(x.k); const n = norm(x.n); if (!byName.has(n)) byName.set(n, []); byName.get(n).push(x); };
  for (const t of cat?.titles || []) add({k: t.t + t.i, n: t.n, y: t.y || 0, v: t.v || 0, au: t.oc === "AU"});
  if (all?.id) for (let j = 0; j < all.id.length; j++) {
    const id = all.id[j], k = (id < 0 ? "s" : "m") + Math.abs(id);
    if (!keys.has(k)) add({k, n: all.n[j], y: all.y[j] || 0, v: all.v[j] || 0, au: false});
  }
  return {byName, keys};
}

export function matchItem(it, idx) {
  if (it.id) return it.id;
  const cands = (idx.byName.get(norm(it.n)) || []).filter(x => x.k[0] === (it.t || "m") && (!it.y || !x.y || Math.abs(x.y - it.y) <= 1));
  cands.sort((a, b) => (b.au - a.au) || (b.v - a.v));
  return cands[0]?.k || null;
}

// Returns a summary; changes `lists` in place.
export function matchLists(lists, idx) {
  const out = {matched: 0, missing: [], changed: 0};
  for (const l of lists.lists || []) for (const it of l.items || []) {
    const k = matchItem(it, idx), was = it.k || null;
    if (k && (it.id || idx.keys.has(k))) { if (was !== k) out.changed++; it.k = k; out.matched++; }
    else { if (was) out.changed++; delete it.k; out.missing.push(`${l.id}: ${it.n}${it.y ? ` (${it.y})` : ""}`); }
  }
  return out;
}

// One item a line keeps the weekly git diff readable.
export function format(lists) {
  const {lists: ls, ...head} = lists;
  const meta = l => { const {items, ...m} = l; return m; };
  return `{${Object.entries(head).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)},`).join("\n")}\n"lists":[\n`
    + ls.map(l => `${JSON.stringify(meta(l)).slice(0, -1)},"items":[\n${l.items.map(i => JSON.stringify(i)).join(",\n")}\n]}`).join(",\n") + "\n]}\n";
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const read = async f => JSON.parse(await fs.readFile(new URL(`../data/${f}`, import.meta.url), "utf8"));
  const lists = await read("lists.json"), cat = await read("catalogue.json");
  let all = null;
  try { all = await read("all.json"); } catch { console.warn("! data/all.json missing: matching against the catalogue only."); }
  const r = matchLists(lists, buildIndex(cat, all));
  await fs.writeFile(new URL("../data/lists.json", import.meta.url), format(lists));
  for (const l of lists.lists) for (const s of l.sources || [])
    if (s.checked && (Date.parse(new Date().toISOString().slice(0, 10)) - Date.parse(s.checked)) / 864e5 > 365)
      console.warn(`! ${l.id}: source "${s.name}" was last checked ${s.checked}, over a year ago.`);
  console.log(`Lists: ${r.matched} titles matched, ${r.changed} keys changed, ${r.missing.length} not found.`);
  for (const m of r.missing) console.log(`  not found: ${m}`);
}

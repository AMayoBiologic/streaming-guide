// Writes data/manifest.json: a short content hash of each data file the app loads, so the app and service worker
// can ask for exactly the version that's live (and know when it changed). Run last, after every other script.
//   {v: 1, catalogue, all, top10, changes, people, lists, collections, t}  (t = one hash over data/t/0.json ... 99.json in order)
// A missing file hashes to null.
import fs from "node:fs/promises";
import crypto from "node:crypto";
const dir = new URL("../data/", import.meta.url);
const read = async f => { try { return await fs.readFile(new URL(f, dir)); } catch { return null; } };
const sha8 = bufs => { bufs = bufs.filter(Boolean); if (!bufs.length) return null;
  const h = crypto.createHash("sha256"); for (const b of bufs) h.update(b); return h.digest("hex").slice(0, 8); };
const out = {v: 1};
for (const name of ["catalogue", "all", "top10", "changes", "people", "lists", "collections"]) out[name] = sha8([await read(`${name}.json`)]);
const shards = [];
for (let n = 0; n < 100; n++) shards.push(await read(`t/${n}.json`));
out.t = sha8(shards);
await fs.writeFile(new URL("manifest.json", dir), JSON.stringify(out));
console.log(`Manifest: ${JSON.stringify(out)}`);

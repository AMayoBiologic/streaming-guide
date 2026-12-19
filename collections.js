// Film series (TMDB collections) in release order, with where each part streams.
// Shared by the app (a plain global script, loaded before app.js), the weekly refresh (scripts/fetch.mjs and
// scripts/index.mjs) and the tests (tests/collections.test.mjs). Nothing here touches the page.
//
// data/collections.json: {v: 1, updated, c: [{id, n, p, b, v, parts: [{k, n, d, y, p, v, s, rb}]}]}
//   id TMDB collection id, n its name ("Harry Potter Collection"), p poster, b backdrop, v votes over all parts
//   (for ranking search matches). Parts are oldest first: k "m671", n title, d release date, y year, p poster,
//   v votes, s services it streams on (ids from services.json; [] when it isn't streaming), rb 1 = rent or buy.
//   Parts that aren't out yet are kept (with their date) so "what's next" can say when; undated ones are dropped.
var COL = (() => {
  const IMG = /^\/[A-Za-z0-9_-]+\.(jpg|jpeg|png)$/;
  const img = p => typeof p === "string" && IMG.test(p) ? p : null;
  const DATE = /^\d{4}-\d\d-\d\d$/;
  const byDate = (a, b) => a.d.localeCompare(b.d) || Number(a.k.slice(1)) - Number(b.k.slice(1));

  // One TMDB /collection/{id} answer → its parts in release order: dated, not adult, each film once.
  function partsOf(raw) {
    const seen = new Set(), out = [];
    for (const x of raw?.parts || []) {
      if (!x || !Number.isInteger(x.id) || x.adult || (x.media_type && x.media_type !== "movie")) continue;
      const n = String(x.title || x.name || "").trim(), d = x.release_date || "";
      if (!n || !DATE.test(d) || seen.has(x.id)) continue;
      seen.add(x.id);
      out.push({k: "m" + x.id, n, d, y: Number(d.slice(0, 4)), p: img(x.poster_path), v: x.vote_count || 0});
    }
    return out.sort(byDate);
  }

  // Where a title streams, from the catalogue first (it's fuller), then the search index (data/all.json).
  function servicesFrom(catTitles, all) {
    const m = new Map();
    for (const t of catTitles || []) m.set(t.t + t.i, {s: t.s || [], rb: t.rb ? 1 : 0});
    if (all?.id) for (let j = 0; j < all.id.length; j++) {
      const id = all.id[j]; if (id < 0) continue;                      // series have negative ids; collections are films
      const k = "m" + id; if (m.has(k)) continue;
      const bits = all.m[j] || 0;
      m.set(k, {s: all.svcs.filter((x, i) => bits & (1 << i)), rb: bits & (1 << 30) ? 1 : 0});
    }
    return k => m.get(k) || null;
  }

  // The file the app loads: collections with at least two parts out by `today`, best known first.
  //   cols: [{id, n, p, b, parts: partsOf(...)}]; svcOf: k → {s, rb} or null.
  function build(cols, svcOf, today) {
    const out = [];
    for (const c of cols) {
      if (!c || !Number.isInteger(c.id) || !c.n) continue;
      const parts = (c.parts || []).slice().sort(byDate).map(x => {
        const w = svcOf(x.k);
        return {k: x.k, n: x.n, d: x.d, y: x.y, p: x.p, v: x.v || 0, s: w?.s ? [...w.s] : [], ...(w?.rb ? {rb: 1} : {})};
      });
      if (parts.filter(x => x.d <= today).length < 2) continue;
      out.push({id: c.id, n: c.n, p: img(c.p), b: img(c.b), v: parts.reduce((a, x) => a + x.v, 0), parts});
    }
    return out.sort((a, b) => b.v - a.v || a.id - b.id);
  }
  // Fill in services again (scripts/index.mjs runs after the full index is rebuilt).
  function refill(cols, svcOf) {
    for (const c of cols) for (const x of c.parts) { const w = svcOf(x.k); x.s = w?.s ? [...w.s] : []; if (w?.rb) x.rb = 1; else delete x.rb; }
    return cols;
  }

  // A collections.json from the network, checked: anything malformed is dropped, services kept only if known.
  function clean(file, known) {
    const out = [];
    for (const c of Array.isArray(file?.c) ? file.c : []) {
      if (!c || !Number.isInteger(c.id) || typeof c.n !== "string" || !Array.isArray(c.parts)) continue;
      const parts = c.parts.filter(x => x && /^m\d{1,9}$/.test(x.k) && typeof x.n === "string" && DATE.test(x.d || ""))
        .map(x => ({k: x.k, n: x.n, d: x.d, y: Number(x.d.slice(0, 4)), p: img(x.p), v: Number(x.v) || 0,
          s: (Array.isArray(x.s) ? x.s : []).filter(id => typeof id === "string" && (!known || known(id))), rb: x.rb ? 1 : 0}))
        .sort(byDate);
      if (parts.length < 2) continue;
      out.push({id: c.id, n: c.n, p: img(c.p), b: img(c.b), v: Number(c.v) || 0, parts});
    }
    return out;
  }
  // Film key → its collection.
  const index = cols => { const m = new Map(); for (const c of cols) for (const x of c.parts) if (!m.has(x.k)) m.set(x.k, c); return m; };
  // "Harry Potter Collection" → "Harry Potter".
  const shortName = n => String(n).replace(/\s*[-:–]?\s*(the\s+)?(film\s+)?collection$/i, "").trim() || String(n);

  // The parts as the app shows them: the catalogue's current details where it has the film (`get`), the file's otherwise.
  // up = not out yet by `today`.
  function view(c, get, today) {
    return c.parts.map(x => {
      const t = get ? get(x.k) : null;
      return {k: x.k, n: t?.n || x.n, y: t?.y || x.y, d: x.d, p: t?.p || x.p, v: Math.max(t?.v || 0, x.v || 0),
        s: t ? t.s || [] : x.s, rb: t ? (t.rb ? 1 : 0) : x.rb, up: x.d > today, t: t || null};
    });
  }
  // "Part 2 of 8": counted over the parts that are out.
  function position(parts, k) {
    const out = parts.filter(x => !x.up), i = out.findIndex(x => x.k === k);
    return i < 0 ? null : {i: i + 1, of: out.length};
  }
  // The one service with the most parts that are out. `rank(id)` breaks ties (lower is better: one you have, free, cheaper).
  function best(parts, rank = () => 0) {
    const out = parts.filter(x => !x.up), n = new Map();
    for (const x of out) for (const id of new Set(x.s)) n.set(id, (n.get(id) || 0) + 1);
    let top = null;
    for (const [id, c] of n) if (!top || c > top.n || (c === top.n && rank(id) < rank(top.id))) top = {id, n: c};
    return top ? {...top, of: out.length} : null;
  }
  // What to watch after `k`: the first later part not `seen`. Parts not out yet count, so "what's after Dune: Part Two"
  // can answer with a date.
  function nextAfter(parts, k, seen = () => false) {
    const i = parts.findIndex(x => x.k === k);
    if (i < 0) return null;
    return parts.slice(i + 1).find(x => !seen(x.k)) || null;
  }
  // Where you're up to: the first part that's out and not seen, once at least one has been seen.
  function upNext(parts, seen) {
    if (!parts.some(x => seen(x.k))) return null;
    let last = -1; parts.forEach((x, i) => { if (seen(x.k)) last = i; });
    return parts.slice(last + 1).find(x => !x.up && !seen(x.k)) || parts.find(x => !x.up && !seen(x.k)) || null;
  }

  // A search for a series by name: "harry potter", "mad max", "lotr". `norm` is the app's name normaliser; `q` is
  // already normalised (and any alias applied). Best match first: the whole name, then the start of it (five letters
  // or more, so "home" isn't Home Alone), then the name plus more words ("mad max fury road"), then a whole word or
  // more inside it ("potter"); better-known series win a tie.
  function match(cols, q, norm) {
    if (!q || q.length < 3) return null;
    const strip = s => s.replace(/^(the|a|an) /, "");
    const qq = strip(q);
    let top = null;
    for (const c of cols) {
      const n = c._q ??= strip(norm(shortName(c.n)));
      const r = n === qq ? 0 : qq.length >= 5 && n.startsWith(qq) ? 1
        : qq.startsWith(n + " ") && n.length >= 4 ? 2 : qq.length >= 5 && (" " + n + " ").includes(" " + qq + " ") ? 3 : 9;
      if (r === 9) continue;
      if (!top || r < top.r || (r === top.r && c.v > top.c.v)) top = {c, r};
    }
    return top ? top.c : null;
  }

  return {partsOf, servicesFrom, build, refill, clean, index, shortName, view, position, best, nextAfter, upNext, match};
})();
if (typeof module !== "undefined") module.exports = COL;

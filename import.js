// Bringing in what someone has already watched: Netflix viewing history, Letterboxd and IMDb exports.
// Pure functions only (no screen, no storage), shared by the app and the tests (tests/import.test.mjs).
// Loaded after lib.js and before app.js; in the browser everything hangs off the global IMP.
// The flow: read files (CSV, or Letterboxd's zip) -> items -> match each to a title -> plan the changes
// against the profile (never overwriting what the person set) -> apply them in one go (one Undo).
const IMP = (() => {
  const parseCSV = typeof module !== "undefined" && typeof window === "undefined" ? require("./lib.js").parseCSV : globalThis.parseCSV;

  // How to get each file, for someone on an iPhone. Every step was checked against the service's own help
  // page (or, where it has none we could read, the sources named) on the date given.
  const HELP = {
    netflix: {
      name: "Netflix", what: "Every show and film watched on your Netflix profile, with the episodes.",
      steps: [
        "Open Safari (not the Netflix app) and go to netflix.com/account.",
        "Sign in if it asks. Tap Profiles, then tap your profile.",
        "Tap Watch history (it may say Viewing activity).",
        "Scroll to the very bottom and tap Download All. If Safari asks, tap Download.",
        "Come back here, tap Choose the file, then Browse, iCloud Drive, Downloads. It's called NetflixViewingHistory.csv.",
      ],
      file: "NetflixViewingHistory.csv",
      sources: [
        {url: "https://help.netflix.com/en/node/101917", checked: "2026-12-19", says: "Account page in a web browser, Profiles, choose a profile, Watch history, Download All at the bottom; the file is a CSV."},
        {url: "https://support.apple.com/102440", checked: "2026-12-19", says: "Files downloaded on iPhone go to the Downloads folder in the Files app (Browse, iCloud Drive, Downloads)."},
      ],
    },
    letterboxd: {
      name: "Letterboxd", what: "Films you've logged, your star ratings and your watchlist.",
      steps: [
        "Open Safari and go to letterboxd.com. Sign in.",
        "Open Settings (tap your name or photo), then the Data tab.",
        "Tap Export your data. Safari saves a zip file. If it asks, tap Download.",
        "Come back here, tap Choose the file, then Browse, iCloud Drive, Downloads, and pick the zip file. You can also pick watched.csv, ratings.csv and watchlist.csv from inside it.",
      ],
      file: "letterboxd-yourname-….zip",
      sources: [
        {url: "https://letterboxd.com/about/", checked: "2026-12-19", says: "Letterboxd's own page: the export bundle can be downloaded in Settings."},
        {url: "https://www.thecouchcritic.com/guides/letterboxd-import", checked: "2026-12-19", says: "Settings, Data tab, Export Your Data; a zip of CSV files; no Pro needed. (Third-party guide: Letterboxd's help pages blocked our check.)"},
        {url: "https://support.apple.com/102440", checked: "2026-12-19", says: "Files downloaded on iPhone go to the Downloads folder in the Files app."},
      ],
    },
    imdb: {
      name: "IMDb", what: "Titles you've rated on IMDb, and your IMDb watchlist.",
      steps: [
        "Open Safari and go to imdb.com. Sign in.",
        "Tap your name, then Your ratings.",
        "Tap Export at the top right. Save the .csv file. If Safari asks, tap Download.",
        "For your watchlist too: open Watchlist, tap Export at the top right and save that file as well.",
        "Come back here, tap Choose the file, then Browse, iCloud Drive, Downloads. You can pick both files at once.",
      ],
      file: "ratings.csv",
      sources: [
        {url: "https://help.imdb.com/article/imdb/track-movies-tv/ratings-faq/G67Y87TFYYP6TWAV", checked: "2026-12-19", says: "Your Ratings page via your profile, Export icon at the top right, makes a .csv file."},
        {url: "https://help.imdb.com/article/imdb/track-movies-tv/lists-faq/GNQMN47VZSE7KW38", checked: "2026-12-19", says: "Open the list and select the Export icon at the top right."},
        {url: "https://support.apple.com/102440", checked: "2026-12-19", says: "Files downloaded on iPhone go to the Downloads folder in the Files app."},
      ],
    },
  };

  /* ---------- names ---------- */
  // Letters in any script count (a Korean or Japanese profile's history), so those names don't shrink to nothing
  // or to a stray digit ("시즌 1" must not match "1%"); accents and other marks are dropped.
  const norm = s => String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/&/g, " and ").replace(/['’`]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const ROMAN = {ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10};
  // Every spelling a name might be filed under: as written, without "The", without a trailing qualifier like
  // "(Limited Series)", "(US)" or "- Part 1", and with a trailing Roman numeral as a number.
  function keys(name) {
    const out = new Set();
    const raw = String(name ?? "");
    const stripped = raw
      .replace(/\s*[([](?:limited series|mini ?series|miniseries|the series|tv series|series|us|u\.s\.|uk|au|dubbed|subbed|subtitled|english|original|\d{4})[)\]]\s*$/i, "")
      .replace(/\s*[-–:]\s*(?:the )?(?:limited series|miniseries|mini series)\s*$/i, "")
      .replace(/\s*[-–:]\s*part (?:1|one|i)\s*$/i, "");
    for (const s of [raw, stripped]) {
      const n = norm(s); if (!n) continue;
      out.add(n);
      const bare = n.replace(/^(the|a|an) /, "");
      out.add(bare);
      const m = bare.match(/^(.*) (ii|iii|iv|v|vi|vii|viii|ix|x)$/);
      if (m) out.add(`${m[1]} ${ROMAN[m[2]]}`);
      out.add(bare.replace(/ /g, ""));               // "Spider-Man" vs "Spiderman"
    }
    return [...out].filter(Boolean);
  }
  // Year written into a name, "Dune (2021)".
  const yearIn = s => { const m = String(s ?? "").match(/\((\d{4})\)\s*$/); return m ? Number(m[1]) : 0; };

  /* ---------- dates ---------- */
  // Netflix writes dates the way the account's region does: 19/12/2026 in Australia, 12/19/26 in the US.
  // The whole file decides the order: a first part over 12 means day first; a second part over 12, month first.
  function dateOrder(list) {
    let dmy = 0, mdy = 0;
    for (const s of list) { const p = String(s || "").split(/[^0-9]+/).filter(Boolean).map(Number);
      if (p.length < 3 || String(p[0]).length === 4) continue;
      if (p[0] > 12) dmy++; else if (p[1] > 12) mdy++; }
    return mdy > dmy ? "mdy" : "dmy";
  }
  function isoDate(s, order = "dmy") {
    const p = String(s || "").trim().split(/[^0-9]+/).filter(Boolean);
    if (p.length < 3) return null;
    let y, m, d;
    if (p[0].length === 4) [y, m, d] = p.map(Number);
    else { [d, m] = order === "mdy" ? [Number(p[1]), Number(p[0])] : [Number(p[0]), Number(p[1])]; y = Number(p[2]); if (p[2].length <= 2) y += 2000; }
    if (!(y > 1900 && y < 2200 && m >= 1 && m <= 12 && d >= 1 && d <= 31)) return null;
    return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  /* ---------- ratings ---------- */
  // The app rates 1 to 5 whole stars. Letterboxd's half stars round up (3.5 becomes 4); IMDb's 1 to 10 halves.
  const clamp5 = n => Math.max(1, Math.min(5, n));
  const lbStars = x => { const n = Number(x); return n > 0 ? clamp5(Math.round(n)) : 0; };
  const imdbStars = x => { const n = Number(x); return n > 0 ? clamp5(Math.round(n / 2)) : 0; };

  /* ---------- which file is this ---------- */
  function detect(rows, filename = "") {
    if (!rows.length) return null;
    const h = Object.keys(rows[0]), has = c => h.includes(c), f = String(filename).toLowerCase();
    if (has("Const")) return has("Position") ? "imdb-list" : has("Your Rating") ? "imdb-ratings" : "imdb-list";
    if (has("Letterboxd URI")) {
      if (has("Watched Date")) return "lb-diary";
      if (has("Rating") && !has("Review")) return "lb-ratings";
      if (has("Review")) return null;                      // reviews.csv: the ratings come from ratings.csv
      if (/watchlist/.test(f)) return "lb-watchlist";
      if (/watched/.test(f) || !/list|like|comment/.test(f)) return "lb-watched";
      return null;
    }
    if (has("Title") && has("Date") && h.length <= 3) return "netflix";
    // Netflix in another language: two columns, the second a date.
    if (h.length === 2 && rows.slice(0, 5).every(r => isoDate(r[h[1]], "dmy") || isoDate(r[h[1]], "mdy"))) return "netflix";
    return null;
  }

  /* ---------- Netflix titles ---------- */
  // "Show: Season 2: Episode" (also Series, Part, Volume, Book, Collection, Limited Series, Miniseries, and
  // "Stranger Things: Stranger Things 4: Chapter One"). Returns {show, season, episode} or null for a film.
  const MARK = /^(?:season|series|part|volume|vol\.?|book|collection|temporada|saison|staffel)\s+(\d+)\b/i;
  const LIMITED = /^(?:the )?(?:limited series|miniseries|mini-series|mini series)$/i;
  function splitNetflix(title) {
    const seg = String(title || "").split(": ").map(s => s.trim());
    for (let i = 1; i < seg.length - 1; i++) {           // a marker with an episode after it
      const s = seg[i], show = seg.slice(0, i).join(": ");
      let m = s.match(MARK);
      if (m) return {show, season: Number(m[1]), episode: seg.slice(i + 1).join(": ")};
      if (LIMITED.test(s)) return {show, season: 1, episode: seg.slice(i + 1).join(": ")};
      m = norm(s).match(/^(.*) (\d{1,2})$/);              // "Stranger Things 4" under "Stranger Things"
      if (m && keys(m[1]).some(k => keys(show).includes(k))) return {show, season: Number(m[2]), episode: seg.slice(i + 1).join(": ")};
    }
    return null;
  }

  // Netflix rows -> items. Episodes are grouped into one show item; a title with colons and no season
  // ("Glass Onion: A Knives Out Mystery") is a film unless the part before the colon turns up more than once.
  function fromNetflix(rows) {
    const h = Object.keys(rows[0] || {}), tc = h.includes("Title") ? "Title" : h[0], dc = h.includes("Date") ? "Date" : h[1];
    const order = dateOrder(rows.map(r => r[dc]));
    const shows = new Map(), loose = [];
    const showOf = name => { const k = norm(name); if (!shows.has(k)) shows.set(k, {src: "netflix", kind: "show", type: "s", name, seasons: {}, loose: new Set(), parts: [], d: null, rows: 0}); return shows.get(k); };
    for (const r of rows) {
      const title = String(r[tc] || "").trim(); if (!title) continue;
      const d = isoDate(r[dc], order), sp = splitNetflix(title);
      if (sp) { const s = showOf(sp.show); (s.seasons[sp.season] ||= new Set()).add(norm(sp.episode) || String(s.rows)); s.rows++; if (d && (!s.d || d > s.d)) s.d = d; }
      else loose.push({title, d});
    }
    // Loose rows sharing the part before the first colon with a different row (or a known show) are episodes.
    const firstPart = new Map();
    for (const x of loose) { const i = x.title.indexOf(": "); if (i > 0) { const k = norm(x.title.slice(0, i)); if (!firstPart.has(k)) firstPart.set(k, new Set()); firstPart.get(k).add(norm(x.title)); } }
    const films = new Map();
    for (const x of loose) {
      const i = x.title.indexOf(": "), head = i > 0 ? x.title.slice(0, i) : null;
      if (head && (firstPart.get(norm(head)).size > 1 || shows.has(norm(head)))) {
        const s = showOf(head); s.loose.add(norm(x.title.slice(i + 2))); s.parts.push(x); s.rows++; if (x.d && (!s.d || x.d > s.d)) s.d = x.d; continue;
      }
      const k = norm(x.title), f = films.get(k);
      if (f) { if (x.d && (!f.d || x.d > f.d)) f.d = x.d; continue; }
      films.set(k, {src: "netflix", kind: "watched", type: null, name: x.title, alt: head, d: x.d});
    }
    // A group with no season numbers may be a film series instead ("John Wick: Chapter 2", "John Wick: Chapter 4"):
    // it keeps its rows so matchAll can try them as films.
    return [...films.values(), ...[...shows.values()].map(s => ({...s, seen: seenOf(s), films: Object.keys(s.seasons).length ? null : s.parts.map(x => ({src: "netflix", kind: "watched", type: null, name: x.title, d: x.d}))}))]
      .map(x => { delete x.parts; return x; });
  }
  // A show's furthest point: the latest season seen and how many of its episodes; or, with no season
  // numbers, how many episodes in all.
  function seenOf(s) {
    const nums = Object.keys(s.seasons).map(Number).filter(n => n > 0);
    if (nums.length) { const se = Math.max(...nums); return {se, ep: s.seasons[se].size, total: nums.reduce((a, n) => a + s.seasons[n].size, 0) + s.loose.size}; }
    return {se: 0, ep: 0, total: s.loose.size};
  }

  /* ---------- Letterboxd and IMDb rows -> items ---------- */
  function fromLetterboxd(rows, kind) {
    return rows.map(r => {
      const name = r.Name; if (!name) return null;
      const d = isoDate(r["Watched Date"] || r.Date, "dmy");
      if (kind === "lb-watchlist") return {src: "letterboxd", kind: "want", type: "m", name, year: Number(r.Year) || 0, d};
      const rr = lbStars(r.Rating);
      return {src: "letterboxd", kind: rr ? "rating" : "watched", type: "m", name, year: Number(r.Year) || 0, r: rr, d};
    }).filter(Boolean);
  }
  const IMDB_TYPE = s => /episode|game|podcast|music/i.test(s || "") ? "skip" : /series|mini/i.test(s || "") ? "s" : /movie|film|video|short|special/i.test(s || "") ? "m" : null;
  function fromImdb(rows, kind) {
    const out = []; let skipped = 0;
    for (const r of rows) {
      const type = IMDB_TYPE(r["Title Type"]);
      if (type === "skip") { skipped++; continue; }
      const name = r.Title || r["Original Title"]; if (!name) continue;
      const rr = imdbStars(r["Your Rating"]);
      const im = /^tt\d+$/.test(r.Const || "") ? r.Const : null;
      const base = {src: "imdb", type, name, alt: r["Original Title"] && r["Original Title"] !== r.Title ? r["Original Title"] : null, year: Number(r.Year) || Number(String(r["Release Date"] || "").slice(0, 4)) || 0, im};
      // A rated title is seen, even when it came from the watchlist file.
      if (rr) out.push({...base, kind: "rating", r: rr, d: isoDate(r["Date Rated"], "dmy")});
      else if (kind === "imdb-list") out.push({...base, kind: "want", d: isoDate(r.Created, "dmy")});
    }
    return {items: out, skipped};
  }

  // One file's text -> {kind, items, skipped} or {error}.
  function readFile(text, filename) {
    const rows = parseCSV(String(text || ""));
    if (!rows.length) return {error: "empty"};
    const kind = detect(rows, filename);
    if (!kind) return {error: "unknown"};
    if (kind === "netflix") return {kind, items: fromNetflix(rows), skipped: 0};
    if (kind.startsWith("lb-")) return {kind, items: fromLetterboxd(rows, kind), skipped: 0};
    const x = fromImdb(rows, kind); return {kind, items: x.items, skipped: x.skipped};
  }

  /* ---------- zip (Letterboxd's export) ---------- */
  // Enough of the zip format to read the CSVs at the top of an export, with the browser's own inflater
  // (DecompressionStream, Safari 16.4 and later). Returns [{name, text}] for .csv files.
  async function unzip(buf) {
    const b = new Uint8Array(buf), v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    let eocd = -1;
    for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error("not a zip");
    const count = v.getUint16(eocd + 10, true);
    let p = v.getUint32(eocd + 16, true);
    const out = [], dec = new TextDecoder();
    for (let n = 0; n < count && p + 46 <= b.length; n++) {
      if (v.getUint32(p, true) !== 0x02014b50) break;
      const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true);
      const nl = v.getUint16(p + 28, true), el = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
      const name = dec.decode(b.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + el + cl;
      if (!/\.csv$/i.test(name) || /(^|\/)(__MACOSX|\.)/.test(name)) continue;
      const start = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true), data = b.subarray(start, start + size);
      let text;
      if (method === 0) text = dec.decode(data);
      else if (method === 8 && typeof DecompressionStream !== "undefined") text = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
      else continue;
      out.push({name, text});
    }
    return out;
  }
  // From a Letterboxd zip, the files that matter, at the top level (not deleted/ or lists/).
  const ZIP_WANT = /^(?:[^/]*\/)?(watched|ratings|watchlist|diary)\.csv$/i;
  const zipPick = files => {
    const top = files.filter(f => ZIP_WANT.test(f.name) && !/(^|\/)(deleted|orphaned|lists|likes)\//i.test(f.name));
    // diary.csv repeats watched.csv; use it only when watched.csv is missing.
    return top.some(f => /watched\.csv$/i.test(f.name)) ? top.filter(f => !/diary\.csv$/i.test(f.name)) : top;
  };

  /* ---------- matching ---------- */
  // Titles -> an index by every spelling, plus IMDb ids. Titles look like the catalogue's: {t, i, n, y, v, s, im}.
  function makeIndex(titles) {
    const byName = new Map(), byIm = new Map();
    for (const t of titles) {
      if (!t || !t.n) continue;
      if (t.im) byIm.set(t.im, t);
      for (const k of keys(t.n)) { const a = byName.get(k); if (!a) byName.set(k, [t]); else if (!a.includes(t)) a.push(t); }
    }
    return {byName, byIm};
  }
  // One item -> {t} (sure), {options: [t, …]} (needs a quick pick) or null (not found).
  // Type and year narrow it; with several left, one far better known than the rest wins (Netflix: one on Netflix).
  function match(index, item) {
    if (item.im && index.byIm.has(item.im)) return {t: index.byIm.get(item.im)};
    const year = item.year || yearIn(item.name);
    const tryName = (name, type) => {
      let c = [];
      for (const k of keys(name)) for (const t of index.byName.get(k) || []) if (!c.includes(t)) c.push(t);
      if (type) c = c.filter(t => t.t === type);
      if (!c.length) return null;
      if (year) {
        const near = c.filter(t => t.y && Math.abs(t.y - year) <= 1);
        if (near.length === 1) return {t: near[0]};
        if (near.length > 1) { const exact = near.filter(t => t.y === year); if (exact.length === 1) return {t: exact[0]}; c = near; }
        else if (c.length === 1 && c[0].y && Math.abs(c[0].y - year) <= 2) return {t: c[0]};
        else return c.every(t => t.y) ? null : {options: rank(c).slice(0, 4)};
      }
      if (c.length === 1) return {t: c[0]};
      if (item.seen?.se > 1) { const fit = c.filter(t => (t.eps?.length || t.ss || 99) >= item.seen.se); if (fit.length === 1) return {t: fit[0]}; if (fit.length) c = fit; }   // seen season 4: not the one with 2
      if (item.src === "netflix") { const nf = c.filter(t => (t.s || []).includes("netflix")); if (nf.length === 1) return {t: nf[0]}; if (nf.length > 1) c = nf; }
      const r = rank(c);
      if ((r[0].v || 0) >= 20 * Math.max(1, r[1].v || 0)) return {t: r[0]};
      return {options: r.slice(0, 4)};
    };
    // A Netflix show is a series; a Netflix film row may be either (a single-episode special, say).
    const type = item.kind === "show" ? "s" : item.type || null;
    return tryName(item.name, type) || (item.alt ? tryName(item.alt, type || (item.src === "netflix" ? "s" : null)) : null);
  }
  const rank = c => [...c].sort((a, b) => (b.v || 0) - (a.v || 0));
  // Every item -> [{item, m}]. A Netflix group with no season numbers whose rows are mostly films by their
  // full names becomes those films; otherwise it stays one show.
  function matchAll(index, items) {
    const out = [];
    for (const item of items) {
      if (item.films?.length) {
        const fm = item.films.map(f => ({item: f, m: match(index, {...f, type: "m"})}));
        if (fm.filter(x => x.m).length * 2 >= fm.length) { out.push(...fm.map(x => x.m ? x : {item: x.item, m: match(index, x.item)})); continue; }
      }
      out.push({item, m: match(index, item)});
    }
    return out;
  }

  /* ---------- plan ---------- */
  // Where a show is up to. Netflix's "Part 3" may be TMDB's season 2, so anything past the last aired
  // season counts as caught up. Caught up on a show that has ended means watched.
  function progress(seen, eps, ended) {
    if (!eps || !eps.length) return {se: Math.max(1, seen.se || 1), ep: seen.se ? seen.ep : seen.total, done: false};
    let se, ep;
    if (seen.se) {
      se = seen.se; ep = seen.ep;
      if (se > eps.length) { se = eps.length; ep = eps[se - 1]; }
      ep = Math.min(ep, eps[se - 1]);
    } else {                                               // no season numbers: count from the start
      let left = Math.max(1, seen.total || 1); se = 1;
      while (se < eps.length && left > eps[se - 1]) { left -= eps[se - 1]; se++; }
      ep = Math.min(left, eps[se - 1]);
    }
    const caught = se === eps.length && ep >= eps[se - 1];
    return {se, ep, done: caught && !!ended, caught};
  }

  // Matched items -> one change per title, merged (a rating and a watched row for the same film is one),
  // then checked against the profile: anything the person already set is left alone and counted.
  // `resolved` is [{item, t}], `epsOf(t)` the aired episodes per season, `key(t)` the app's title key.
  function plan(p, resolved, {epsOf, key}) {
    const by = new Map();
    for (const {item, t} of resolved) {
      const k = key(t), o = by.get(k) || {k, t, r: 0, watched: false, want: false, show: null, d: null, src: new Set()};
      o.src.add(item.src);
      if (item.d && (!o.d || item.d > o.d)) o.d = item.d;
      if (item.kind === "rating") { o.r = Math.max(o.r, item.r || 0); o.watched = true; }
      else if (item.kind === "watched") o.watched = true;
      else if (item.kind === "want") o.want = true;
      else if (item.kind === "show") {
        const seen = t.t === "s" ? item.seen : null;
        if (seen) { const pr = progress(seen, epsOf(t), t.en); if (!o.show || pr.se > o.show.se || (pr.se === o.show.se && pr.ep > o.show.ep)) o.show = pr; }
        o.watched = true;
      }
      by.set(k, o);
    }
    const ops = [];
    for (const o of by.values()) {
      const has = p.log[o.k], listed = p.list.includes(o.k), hidden = (p.hidden || []).includes(o.k);
      const op = {k: o.k, t: o.t, d: o.d, src: [...o.src]};
      if (o.watched) {
        if (has) {
          if (o.r && !has.r) ops.push({...op, kind: "rating", r: o.r, keep: true});      // rate it, keep its status
          else ops.push({...op, kind: "had"});
          continue;
        }
        if (o.r) ops.push({...op, kind: "rating", r: o.r, show: o.show && !o.show.done ? o.show : null});
        else if (o.show && !o.show.done) ops.push({...op, kind: "going", show: o.show});
        else ops.push({...op, kind: o.t.t === "s" ? "finished" : "watched"});
        continue;
      }
      if (o.want) ops.push(has || listed || hidden ? {...op, kind: "had"} : {...op, kind: "want"});
    }
    return ops;
  }

  // Make the changes. Never overwrites a rating, a status or progress the person set; safe to run twice.
  function apply(p, ops, today) {
    let n = 0;
    const ok = d => /^\d{4}-\d\d-\d\d$/.test(d || "") && d <= today ? d : today;
    for (const op of ops) {
      const k = op.k, has = p.log[k];
      if (op.kind === "had") continue;
      if (op.kind === "want") { if (!has && !p.list.includes(k) && !(p.hidden || []).includes(k)) { p.list.push(k); n++; } continue; }
      if (has) { if (op.kind === "rating" && !has.r && op.r) { has.r = op.r; n++; } continue; }
      if (op.kind === "going" || (op.kind === "rating" && op.show)) p.log[k] = {s: "p", r: op.r || 0, se: op.show.se, ep: op.show.ep, d: ok(op.d), q: 1};
      else p.log[k] = {s: "w", r: op.r || 0, d: ok(op.d), q: 1};
      p.list = p.list.filter(x => x !== k);
      n++;
    }
    return n;
  }

  return {HELP, norm, keys, dateOrder, isoDate, lbStars, imdbStars, fromLetterboxd, fromImdb, detect, splitNetflix, fromNetflix, readFile, unzip, zipPick, makeIndex, match, matchAll, progress, plan, apply};
})();
if (typeof module !== "undefined") module.exports = IMP;

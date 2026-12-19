// Logic with no screen of its own, shared by the app and the tests (tests/lib.test.mjs).
// Loaded after game.js and before app.js; everything here is a plain global in the browser.
function parseCSV(text) {
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cur); cur = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
    else cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const head = (rows.shift() || []).map(h => h.trim().replace(/^\uFEFF/, ""));
  return rows.filter(r => r.length > 1).map(r => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

// Minutes still to watch: all of it for a title not started, the rest for one in progress.
// `minutes` is GAME.minutes (passed in so this stays testable on its own).
function leftOf(t, e, minutes) {
  const whole = minutes(t, {s: "w"});
  if (!e || e.s !== "p") return whole;
  return Math.max(0, whole - minutes(t, e));
}

// Episodes per season that have AIRED. TMDB counts announced episodes and empty future seasons, so trailing empty
// seasons are dropped and a season still airing stops before its next episode (when that date is in the future).
function epsOf(t) {
  let eps = t.eps?.length ? [...t.eps] : t.ss && t.ep ? Array.from({length: t.ss}, () => Math.max(1, Math.round(t.ep / t.ss))) : null;
  if (!eps) return null;
  while (eps.length > 1 && !eps[eps.length - 1]) eps.pop();
  const today = typeof GAME !== "undefined" ? GAME.today() : new Date().toISOString().slice(0, 10);
  if (t.nx && t.nxs && t.nxs <= eps.length) {
    let aired = null;
    if (t.nx > today) aired = Math.max(0, (t.nxe || 1) - 1);
    else if ((t.nxe || 1) > 1) {                                        // mid-season and weekly: one more a week since
      const days = Math.floor((new Date(today + "T12:00") - new Date(t.nx + "T12:00")) / 864e5);
      aired = Math.min(eps[t.nxs - 1], t.nxe + Math.floor(days / 7));
    }
    if (aired !== null) { eps = eps.slice(0, t.nxs); eps[t.nxs - 1] = aired; if (!eps[eps.length - 1] && eps.length > 1) eps.pop(); }
  }
  return eps.length && eps.some(Boolean) ? eps : null;
}

function progressOf(t, e) {
  const eps = epsOf(t); if (!eps) return null;
  const se = Math.min(e.se || 1, eps.length), done = eps.slice(0, se - 1).reduce((a, x) => a + x, 0) + Math.min(e.ep || 0, eps[se - 1]);
  const total = eps.reduce((a, x) => a + x, 0);
  return {done, total, pct: total ? done / total : 0, se, ep: e.ep || 0, inSeason: eps[se - 1], seasons: eps.length};
}

function upNext(t, e) {
  const pr = progressOf(t, e); if (!pr) return null;
  if (pr.ep < pr.inSeason) return {se: pr.se, ep: pr.ep + 1};
  if (pr.se < pr.seasons) return {se: pr.se + 1, ep: 1};
  return null;                       // caught up
}

function bumpEpisode(p, k, t, dir) {
  const e = p.log[k], eps = epsOf(t); if (!e) return;
  e.se ||= 1; e.ep ||= 0;
  if (dir > 0) {
    if (eps && e.ep >= eps[Math.min(e.se, eps.length) - 1]) { if (e.se < eps.length) { e.se++; e.ep = 1; } }
    else e.ep++;
  } else if (e.ep > 0) e.ep--;
  else if (e.se > 1) { e.se--; e.ep = eps ? eps[e.se - 1] : 0; }
  e.d = GAME.today();
}

function nextRenewal(p, id) {
  const anchor = p.renew[id] || p.subs.filter(x => x.id === id && !x.b).map(x => x.a)[0];
  if (!anchor) return null;
  const [y, m, d] = anchor.split("-").map(Number), today = GAME.today(), yearly = !!p.yearly[id];
  for (let i = 0; i < 600; i++) {
    const mm = yearly ? m - 1 : m - 1 + i, yy = yearly ? y + i : y;
    const last = new Date(yy, mm + 1, 0).getDate();                 // the 31st bills on the last day of short months
    const dt = new Date(yy, mm, Math.min(d, last)), iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
    if (iso > today || (iso === today && p.renew[id])) return iso;   // a start date of today means the next bill is next month
  }
  return null;
}

const dayBefore = d => { const x = new Date(d + "T12:00"); x.setDate(x.getDate() - 1); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };

const certGroup = c => !c ? null : /^(G|PG|E|Exempt)$/i.test(c) ? "kids" : /^M$/i.test(c) ? "m" : /^(MA|R|X)/i.test(c) ? "adult" : null;

if (typeof module !== "undefined") module.exports = {leftOf, parseCSV, epsOf, progressOf, upNext, bumpEpisode, nextRenewal, dayBefore, certGroup};

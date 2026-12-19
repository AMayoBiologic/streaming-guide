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

/* ===== Sport: season months and the cheapest way to see every game (tests/sport.test.mjs) ===== */
// Months are "YYYY-MM" keys. A competition from data/sport.json has `months` (calendar months with play), an optional
// `paid` (the months when seeing every game costs money; defaults to `months`) and `start`/`end`, this season's window
// (YYYY-MM-DD, or YYYY-MM when only the month is known). Nothing is claimed outside that window.
const ymKey = d => typeof d === "string" ? d.slice(0, 7) : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const ymAdd = (ym, n) => { const [y, m] = ym.split("-").map(Number), t = y * 12 + m - 1 + n; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, "0")}`; };
// Is there play in this month? In the current month, a season whose last day has passed is over.
function sportOn(c, ym, today) {
  if (ym < c.start.slice(0, 7) || ym > c.end.slice(0, 7) || !c.months.includes(Number(ym.slice(5)))) return false;
  return !(today && ym === today.slice(0, 7) && c.end.length === 10 && today > c.end);
}
// The free, live way to see every game, if there is one.
const sportFreeAll = c => c.watch.find(w => w.free && w.live && w.cover === "all") || null;
// Does seeing every game this month cost money?
const sportPaidOn = (c, ym, today) => sportOn(c, ym, today) && (c.paid || c.months).includes(Number(ym.slice(5))) && !sportFreeAll(c);
// Where the season stands today: "on" (games this month), "soon" (starts later this month), "next" (starts in a later
// month, `ym` says which), or "over" (no more games in the season we have data for).
function sportStatus(c, today, ahead = 18) {
  const now = today.slice(0, 7);
  if (sportOn(c, now, today)) return c.start.length === 10 && today < c.start ? {state: "soon", ym: now} : {state: "on", ym: now};
  for (let i = 1; i <= ahead; i++) { const ym = ymAdd(now, i); if (sportOn(c, ym, today)) return {state: "next", ym}; }
  return {state: "over", ym: null};
}
// The months a paid service is needed, as runs: [{from, to, n}] over `n` months from `fromYm`.
function sportRuns(months) {
  const out = [];
  for (const ym of months) { const last = out[out.length - 1]; if (last && ymAdd(last.to, 1) === ym) { last.to = ym; last.n++; } else out.push({from: ym, to: ym, n: 1}); }
  return out;
}
// What a set of followed competitions needs in one month.
// opts.have: Set of service ids the household already has (counted as paid for). opts.price(id, haveSet): the monthly
// price of a service, given what's already held (an add-on is cheaper when its base service is held), or null when
// unknown (such a service is shown but never recommended). opts.today: "YYYY-MM-DD".
// Returns {on, free, have, needs, none, total}:
//   on: competitions with games this month; free: [{c, w}] those you can see in full for free (w: where); have: [{id, comps}] covered by what's held;
//   needs: [{id, cost, comps: [{c, partial}]}], the cheapest set of services that covers the rest (partial: no single
//   service shows every game, so this one shows the most for the least); none: competitions nothing priced covers.
function sportCover(comps, ym, opts) {
  const {have = new Set(), price, today} = opts;
  const on = comps.filter(c => sportOn(c, ym, today));
  // Free in full: every game free, or (in a month left out of `paid`, such as AFL finals) the free games are all there is.
  const free = on.filter(c => !sportPaidOn(c, ym, today)).map(c => ({c, w: sportFreeAll(c) || c.watch.find(w => w.free && w.live)})).filter(x => x.w);
  const need = on.filter(c => sportPaidOn(c, ym, today));
  const priced = w => w.live && price(w.svc, have) !== null;
  const haveMap = new Map(), left = [], none = [];
  for (const c of need) {
    let opt = c.watch.filter(w => priced(w) && w.cover === "all"), partial = false;
    if (!opt.length) { opt = c.watch.filter(w => priced(w) && !w.free); partial = true; }
    if (!opt.length) { none.push(c); continue; }
    const held = opt.find(w => have.has(w.svc));
    if (held) { if (!haveMap.has(held.svc)) haveMap.set(held.svc, []); haveMap.get(held.svc).push({c, partial}); continue; }
    left.push({c, partial, ids: [...new Set(opt.map(w => w.svc))]});
  }
  // Fewest dollars that cover every remaining competition: a small exact search (a handful of candidate services).
  const cand = [...new Set(left.flatMap(x => x.ids))].slice(0, 12);
  let best = null;
  for (let mask = 1; mask < 1 << cand.length && left.length; mask++) {
    const pick = cand.filter((id, i) => mask & (1 << i));
    if (!left.every(x => x.ids.some(id => pick.includes(id)))) continue;
    const held = new Set([...have, ...pick]);
    const cost = pick.reduce((a, id) => a + price(id, held), 0);
    if (!best || cost < best.cost - 0.001 || (Math.abs(cost - best.cost) < 0.001 && pick.length < best.pick.length)) best = {pick, cost, held};
  }
  const needs = best ? best.pick.map(id => ({id, cost: Math.round(price(id, best.held) * 100) / 100, comps: []})) : [];
  for (const x of left) { const id = x.ids.find(i => best.pick.includes(i)); needs.find(n => n.id === id).comps.push({c: x.c, partial: x.partial}); }
  const total = needs.reduce((a, n) => a + n.cost, 0);
  return {on, free, have: [...haveMap].map(([id, cs]) => ({id, comps: cs})), needs: needs.filter(n => n.comps.length), none, total: Math.round(total * 100) / 100};
}

if (typeof module !== "undefined") Object.assign(module.exports, {ymKey, ymAdd, sportOn, sportFreeAll, sportPaidOn, sportStatus, sportRuns, sportCover});

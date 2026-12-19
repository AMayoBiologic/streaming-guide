// Game layer: everything here is derived from a profile's log, so XP, levels, badges and
// quests can never drift out of step with what was actually watched. No storage of its own.
//
// Log entry, keyed by title key ("m123" film / "s456" series):
//   {s: "w" watched | "p" in progress, r: 0-5 stars (0 = unrated), d: "YYYY-MM-DD",
//    se: season reached (series in progress), q: 1 when logged from the backlog (Quick rate / "watched ages ago")}
// Backlog entries earn less XP and never count towards streaks or monthly challenges.
const GAME = (() => {
  const LEVEL_NAMES = [[1, "Couch Rookie"], [2, "Popcorn Popper"], [3, "Remote Holder"], [4, "Trailer Watcher"], [5, "Snack Strategist"],
    [6, "Popcorn Regular"], [7, "Cliffhanger Survivor"], [8, "Binge Apprentice"], [9, "Plot Twister"], [10, "Season Finisher"],
    [12, "Box-Set Boss"], [15, "Director's Cut"], [20, "Screen Legend"], [25, "Critic's Choice"], [30, "Streaming Royalty"]];
  const TIER = ["", "Bronze", "Silver", "Gold"];
  const TIER_XP = [0, 50, 150, 400];
  const QUEST_XP = 150;

  const need = L => L <= 1 ? 0 : Math.round(120 * Math.pow(L - 1, 1.55) / 10) * 10;   // total XP to reach level L
  function level(xp) {
    let L = 1; while (need(L + 1) <= xp) L++;
    const name = [...LEVEL_NAMES].reverse().find(([n]) => L >= n)[1];
    const from = need(L), to = need(L + 1);
    return {level: L, name, xp, from, to, pct: Math.min(1, (xp - from) / (to - from)), toNext: to - xp};
  }

  const today = () => iso(new Date());
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const month = d => d.slice(0, 7);
  // Week number counting Mondays since 1970, so consecutive weeks differ by exactly 1.
  const week = d => { const t = new Date(d + "T12:00:00"); return Math.floor((t.getTime() / 864e5 + 3) / 7); };

  const entries = (p, DATA) => Object.entries(p.log || {}).map(([k, e]) => ({k, e, t: DATA.byKey.get(k)})).filter(x => x.t);
  const live = es => es.filter(x => !x.e.q);
  const watched = es => es.filter(x => x.e.s === "w");

  function minutes(t, e) {
    if (t.t === "m") return t.rt || 110;
    const per = t.er || 45, eps = t.ep || (t.ss || 1) * 8;
    if (e.s === "w") return Math.min(eps * per, 100 * 60);                  // a long-running show marked watched: cap at 100 hours
    if (t.eps?.length && e.ep !== undefined) {                              // exact, when episodes are tracked
      const se = Math.min(e.se || 1, t.eps.length);
      return (t.eps.slice(0, se - 1).reduce((a, x) => a + x, 0) + Math.min(e.ep || 0, t.eps[se - 1])) * per;
    }
    const ss = t.ss || 1, se = Math.min(e.se || 1, ss);
    return Math.round(eps * per * (se - 1) / ss + eps * per / ss / 2);     // halfway through the current season
  }

  const isFree = (t, DATA) => t.s.some(id => DATA.svc[id]?.free);

  function streak(es) {
    const weeks = new Set(live(es).map(x => week(x.e.d)));
    const now = week(today());
    let cur = 0, w = weeks.has(now) ? now : now - 1;
    while (weeks.has(w)) { cur++; w--; }
    let best = 0, run = 0;
    const sorted = [...weeks].sort((a, b) => a - b);
    sorted.forEach((x, i) => { run = i && x === sorted[i - 1] + 1 ? run + 1 : 1; best = Math.max(best, run); });
    const last8 = Array.from({length: 8}, (_, i) => weeks.has(now - 7 + i));
    return {current: cur, best, last8, activeThisWeek: weeks.has(now)};
  }

  // Which paid service a watch "counts against": one you pay for, else this month's pick, else the first paid one.
  function payer(t, p, DATA, pick) {
    const paid = t.s.filter(id => !DATA.svc[id]?.free);
    if (!paid.length || isFree(t, DATA)) return null;
    return paid.find(id => (p.owned || []).includes(id)) || (pick && paid.includes(pick) ? pick : paid[0]);
  }

  // What this person pays for a service a month: their own plan price if they set one, else the cheapest plan.
  const priceOf = (p, DATA, id) => { const own = p.price && p.price[id]; return own != null ? own : (DATA.svc[id]?.from || 0); };

  // Subscription history: p.subs = [{id, a: "YYYY-MM-DD" started, b: "YYYY-MM-DD" stopped | null}].
  // A month counts as paid if the subscription was on for any part of it (services bill monthly in advance).
  function monthsBack(n, from = today()) {
    const [y, mo] = from.split("-").map(Number), out = [];
    for (let i = n - 1; i >= 0; i--) { const d = new Date(y, mo - 1 - i, 1); out.push(iso(d).slice(0, 7)); }
    return out;
  }
  function spendByMonth(p, DATA, n = 6) {
    return monthsBack(n).map(m => {
      const items = (p.subs || []).filter(x => DATA.svc[x.id] && !DATA.svc[x.id].free && month(x.a) <= m && (!x.b || month(x.b) >= m))
        .map(x => x.id).filter((id, i, a) => a.indexOf(id) === i).map(id => ({id, price: priceOf(p, DATA, id)}));
      return {m, items, total: items.reduce((a, x) => a + x.price, 0)};
    });
  }
  // Last day something that "counts against" a service was logged (backlog entries ignored).
  function lastUsed(p, DATA, id, pick) {
    return live(entries(p, DATA)).filter(x => payer(x.t, p, DATA, pick) === id).map(x => x.e.d).sort().pop() || null;
  }
  const daysSince = d => d ? Math.round((new Date(today() + "T12:00") - new Date(d + "T12:00")) / 864e5) : null;

  function value(p, DATA, pick, m = month(today())) {
    const by = {};
    for (const x of live(entries(p, DATA)).filter(x => month(x.e.d) === m)) {
      const id = payer(x.t, p, DATA, pick); if (!id) continue;
      (by[id] ||= {s: DATA.svc[id], n: 0, mins: 0}).n++;
      by[id].mins += minutes(x.t, x.e);
    }
    const owned = (p.owned || []).filter(id => DATA.svc[id] && !DATA.svc[id].free);
    for (const id of owned) by[id] ||= {s: DATA.svc[id], n: 0, mins: 0};
    return Object.values(by).map(v => ({...v, owned: owned.includes(v.s.id), price: priceOf(p, DATA, v.s.id), each: priceOf(p, DATA, v.s.id) && v.n ? priceOf(p, DATA, v.s.id) / v.n : null}))
      .sort((a, b) => b.n - a.n);
  }

  function quests(p, DATA, pick, m = month(today())) {
    const es = live(entries(p, DATA)).filter(x => month(x.e.d) === m);
    const ws = es.filter(x => x.e.s === "w");
    const perSvc = {};
    for (const x of es) { const id = payer(x.t, p, DATA, pick); if (id) perSvc[id] = (perSvc[id] || 0) + 1; }
    const bestSvc = Object.entries(perSvc).sort((a, b) => b[1] - a[1])[0];
    const usual = new Set(p.genres || []);
    const pickName = pick && DATA.svc[pick] ? DATA.svc[pick].name : null;
    const q = [
      {id: "worth", icon: "tag", name: "Get your money's worth", desc: `Watch 4 titles on one paid service${pickName ? `. ${pickName} is your pick this month` : ""}`,
        have: bestSvc ? bestSvc[1] : 0, goal: 4},
      {id: "rate", icon: "star", name: "Say what you thought", desc: "Rate 5 things you watch this month", have: es.filter(x => x.e.r).length, goal: 5},
      {id: "new", icon: "compass", name: "Out of your comfort zone", desc: "Watch 2 titles outside your usual genres",
        have: ws.filter(x => x.t.g.length && !x.t.g.some(g => usual.has(g))).length, goal: 2},
      {id: "free", icon: "coin", name: "Free night in", desc: "Watch something on a free service", have: ws.filter(x => isFree(x.t, DATA)).length, goal: 1},
    ];
    return q.map(x => ({...x, have: Math.min(x.have, x.goal), done: x.have >= x.goal, xp: QUEST_XP}));
  }

  function tasteMatch(a, b, DATA) {
    const ra = a.log || {}, rb = b.log || {};
    const both = Object.keys(ra).filter(k => ra[k].r && rb[k]?.r && DATA.byKey.has(k));
    if (both.length < 3) return {n: both.length, pct: null, both};
    const diff = both.reduce((s, k) => s + Math.abs(ra[k].r - rb[k].r), 0) / both.length;
    return {n: both.length, pct: Math.max(0, Math.round(100 - diff * 25)), both};
  }

  function tasteProfile(p, DATA) {
    const g = DATA.genres.map((name, i) => ({i, name, n: 0, sum: 0, w: (p.genres || []).includes(i) ? 2 : 0}));
    for (const x of entries(p, DATA)) {
      if (!x.e.r) continue;
      for (const i of x.t.g) { g[i].n++; g[i].sum += x.e.r; g[i].w += x.e.r - 3; }
    }
    return g.map(x => ({...x, avg: x.n ? x.sum / x.n : null}));
  }

  // Badges: each returns a number; tiers are the thresholds for bronze, silver, gold.
  function badges(p, DATA, ctx = {}) {
    const es = entries(p, DATA), ws = watched(es), rated = es.filter(x => x.e.r);
    const genresSeen = new Set(ws.flatMap(x => x.t.g));
    const st = streak(es);
    const others = (ctx.others || []);
    const bothRated = others.length ? Math.max(0, ...others.map(o => tasteMatch(p, o, DATA).n)) : 0;
    const twin = others.some(o => { const m = tasteMatch(p, o, DATA); return m.pct !== null && m.n >= 5 && m.pct >= 80; });
    const months = [...new Set(live(es).map(x => month(x.e.d)))];
    const valueMonths = months.filter(m => value(p, DATA, null, m).some(v => v.each !== null && v.each <= 3)).length;
    const list = [
      {id: "critic", icon: "star", name: "Critic", desc: "Rate titles", tiers: [5, 25, 100], have: rated.length},
      {id: "film", icon: "film", name: "Film Buff", desc: "Watch films", tiers: [5, 25, 100], have: ws.filter(x => x.t.t === "m").length},
      {id: "binge", icon: "tv", name: "Box-Set Binger", desc: "Finish series", tiers: [3, 10, 30], have: ws.filter(x => x.t.t === "s").length},
      {id: "marathon", icon: "clock", name: "Marathoner", desc: "Hours watched", tiers: [50, 250, 1000], have: Math.floor(live(es).reduce((s, x) => s + minutes(x.t, x.e), 0) / 60)},
      {id: "explorer", icon: "compass", name: "Genre Explorer", desc: "Genres watched", tiers: [5, 10, 15], have: genresSeen.size},
      {id: "subs", icon: "globe", name: "Subtitles On", desc: "Non-English titles watched", tiers: [2, 10, 25], have: ws.filter(x => x.t.l && x.t.l !== "en").length},
      {id: "classic", icon: "hourglass", name: "Time Traveller", desc: "Titles from before 1990", tiers: [2, 10, 25], have: ws.filter(x => x.t.y && x.t.y < 1990).length},
      {id: "fresh", icon: "spark", name: "First in Line", desc: "Titles from the last two years", tiers: [3, 15, 40], have: ws.filter(x => x.t.y >= new Date().getFullYear() - 1).length},
      {id: "free", icon: "coin", name: "Free Rider", desc: "Watched on a free service", tiers: [3, 15, 40], have: ws.filter(x => isFree(x.t, DATA)).length},
      {id: "streak", icon: "flame", name: "On a Roll", desc: "Weeks in a row", tiers: [3, 8, 20], have: st.best},
      {id: "value", icon: "tag", name: "Value Hunter", desc: "Months under $3 a title", tiers: [1, 3, 6], have: valueMonths},
      {id: "planner", icon: "bookmark", name: "Planner", desc: "Titles on your list", tiers: [5, 20, 50], have: (p.list || []).length},
      {id: "five", icon: "heart", name: "Five Star General", desc: "Five-star ratings", tiers: [3, 15, 40], have: rated.filter(x => x.e.r === 5).length},
      {id: "tough", icon: "thumb", name: "Tough Crowd", desc: "One or two-star ratings", tiers: [1, 5, 15], have: rated.filter(x => x.e.r <= 2).length},
      {id: "quick", icon: "bolt", name: "Rapid Fire", desc: "Titles rated in Quick rate", tiers: [10, 50, 150], have: rated.filter(x => x.e.q).length},
    ];
    if (others.length) {
      list.push({id: "date", icon: "users", name: "Rated Together", desc: "Titles you've both rated", tiers: [1, 10, 30], have: bothRated});
      list.push({id: "twins", icon: "link", name: "Taste Twins", desc: "80% taste match over 5 shared ratings", tiers: [1, 1, 1], have: twin ? 1 : 0, single: true});
    }
    return list.map(b => {
      const tier = b.single ? (b.have ? 3 : 0) : b.tiers.filter(t => b.have >= t).length;
      const next = b.single ? 1 : b.tiers[Math.min(tier, 2)];
      return {...b, tier, tierName: TIER[tier], next, pct: tier === 3 ? 1 : Math.min(1, b.have / next), xp: TIER_XP.slice(0, tier + 1).reduce((a, x) => a + x, 0)};
    });
  }

  function xp(p, DATA, ctx = {}) {
    const es = entries(p, DATA);
    let watchXp = 0, rateXp = 0;
    for (const x of es) {
      if (x.e.q) watchXp += x.e.s === "w" ? 25 : 10;
      else if (x.e.s === "w") watchXp += x.t.t === "m" ? 100 : 100 + 20 * Math.min(x.t.ss || 2, 10);
      else watchXp += 30 + 20 * Math.max(0, (x.e.se || 1) - 1);
      if (x.e.r) rateXp += 15;
    }
    const listXp = Math.min((p.list || []).length, 20) * 5;
    const bs = badges(p, DATA, ctx);
    const badgeXp = bs.reduce((s, b) => s + b.xp, 0);
    const months = [...new Set(live(es).map(x => month(x.e.d)))];
    const questXp = months.reduce((s, m) => s + quests(p, DATA, null, m).filter(q => q.done).length * QUEST_XP, 0);
    const total = watchXp + rateXp + listXp + badgeXp + questXp;
    return {total, parts: {watchXp, rateXp, listXp, badgeXp, questXp}, badges: bs};
  }

  function summary(p, DATA, ctx = {}) {
    const es = entries(p, DATA);
    const x = xp(p, DATA, ctx);
    const ws = watched(es);
    const rated = es.filter(e => e.e.r);
    return {
      xp: x, level: level(x.total), badges: x.badges, streak: streak(es),
      counts: {watched: ws.length, films: ws.filter(e => e.t.t === "m").length, series: ws.filter(e => e.t.t === "s").length,
        watching: es.filter(e => e.e.s === "p").length, rated: rated.length,
        avg: rated.length ? rated.reduce((s, e) => s + e.e.r, 0) / rated.length : null,
        hours: Math.round(live(es).reduce((s, e) => s + minutes(e.t, e.e), 0) / 60)},   // "seen before" ratings aren't hours watched here
    };
  }

  function recap(p, DATA, m = month(today())) {
    const es = live(entries(p, DATA)).filter(x => month(x.e.d) === m);
    const ws = es.filter(x => x.e.s === "w");
    const g = {};
    for (const x of ws) for (const i of x.t.g) g[i] = (g[i] || 0) + 1;
    const topG = Object.entries(g).sort((a, b) => b[1] - a[1])[0];
    const best = es.filter(x => x.e.r).sort((a, b) => b.e.r - a.e.r || b.t.r - a.t.r)[0];
    return {n: ws.length, active: es.length, hours: Math.round(es.reduce((s, x) => s + minutes(x.t, x.e), 0) / 60),
      topGenre: topG ? DATA.genres[topG[0]] : null, best: best?.t || null, bestR: best?.e.r || 0};
  }

  return {level, need, summary, badges, quests, value, priceOf, spendByMonth, lastUsed, daysSince, monthsBack, streak, tasteMatch, tasteProfile, recap, minutes, today, month, TIER};
})();
if (typeof module !== "undefined") module.exports = GAME;

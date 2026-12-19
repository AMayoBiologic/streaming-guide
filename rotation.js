// The rotation plan: which paid service to have each month, when to drop the ones you already pay for and when
// to come back, and the month a returning season is worth joining for. Pure logic with no screen, shared by
// app.js (plan(), longPlan(), the Spend timeline) and the tests (tests/rotation.test.mjs). Loaded after lib.js and
// before app.js; `ROT` is a plain global in the browser. The weekly refresh (scripts/fetch.mjs) uses seasonShape().
const ROT = (() => {
  const D = s => new Date(s + "T12:00");
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const addDays = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
  // A month later on the same day, or the last day of a shorter month (31 Jan -> 28 Feb).
  const addMonths = (s, n) => { const [y, m, d] = s.split("-").map(Number); const last = new Date(y, m - 1 + n + 1, 0).getDate(); return iso(new Date(y, m - 1 + n, Math.min(d, last))); };
  // Calendar months from `today`'s month to `s`'s month (0 = this month).
  const monthIdx = (s, today) => { const a = D(s), b = D(today); return (a.getFullYear() - b.getFullYear()) * 12 + a.getMonth() - b.getMonth(); };
  const firstOf = (today, i) => { const b = D(today); return iso(new Date(b.getFullYear(), b.getMonth() + i, 1)); };
  const day = s => Number(s.slice(8, 10));

  /* ---------- Returning seasons ---------- */
  // TMDB episode list for one season -> what the catalogue keeps: nxf = the finale's date when every episode has
  // one, nxd = 1 when the whole season comes out on one day. Used by the weekly refresh.
  function seasonShape(season) {
    const eps = (season?.episodes || []).filter(e => e && e.episode_number > 0);
    if (!eps.length) return {};
    const dates = eps.map(e => e.air_date || "");
    const out = {};
    if (dates.every(d => /^\d{4}-\d\d-\d\d$/.test(d))) {
      const sorted = [...dates].sort();
      out.nxf = sorted[sorted.length - 1];
      if (eps.length > 1 && sorted[0] === out.nxf) out.nxd = 1;
    } else {
      // Only some dates known: a season whose known episodes all share the premiere date is still a one-day drop.
      const known = dates.filter(Boolean);
      if (known.length > 1 && known.every(d => d === known[0]) && dates[0] === known[0]) out.nxd = 1;
    }
    return out;
  }

  // When the season with the next episode ends. Best: TMDB's dates for every episode (nxf). Else: from the number
  // of episodes announced, one a week (TMDB counts announced episodes, so this can run short). Else: not known.
  // how: "drop" (all on one day), "dated" (every date listed), "weekly" (estimated), "last" (the next one is the last
  // announced), "unknown".
  function season(t) {
    if (!t || t.t !== "s" || !t.nx || !t.nxs) return null;
    const e = t.nxe || 1, count = Number(t.eps?.[t.nxs - 1]) || 0, premiere = e === 1;
    let fin = null, how = "unknown";
    if (t.nxf && t.nxf >= t.nx) { fin = t.nxf; how = t.nxd || t.nxf === t.nx && count > 1 ? "drop" : "dated"; }
    else if (t.nxd && premiere) { fin = t.nx; how = "drop"; }
    else if (count > e) { fin = addDays(t.nx, 7 * (count - e)); how = "weekly"; }
    else if (!premiere) { fin = t.nx; how = "last"; }
    return {season: t.nxs, start: t.nx, premiere, count: Math.max(count, e), fin, how};
  }

  // The months (0 = this month) a returning season is worth paying for.
  //  - Bingeing (the default): the month after it finishes, or the same month when it finishes in the first week.
  //    A season dropped all at once: its own month, unless it lands after the 15th. Length unknown: the month after
  //    it starts, so most of it is out.
  //  - Watching weekly as it airs: every month from the premiere (or now, mid-season) to the finale.
  function window_(t, today, weekly) {
    const s = season(t); if (!s) return null;
    const startM = Math.max(0, monthIdx(s.start, today));
    if (weekly) {
      const endM = s.fin ? Math.max(startM, monthIdx(s.fin, today)) : startM + 1;
      return {...s, weekly: true, from: startM, to: endM};
    }
    let m;
    if (s.how === "drop") m = monthIdx(s.fin, today) + (day(s.fin) > 15 ? 1 : 0);
    else if (s.fin) m = monthIdx(s.fin, today) + (day(s.fin) > 7 ? 1 : 0);
    else m = monthIdx(s.start, today) + 1;
    m = Math.max(0, m);
    return {...s, weekly: false, from: m, to: m};
  }

  /* ---------- The plan ---------- */
  // Greedy, month by month. Each month gets up to k "slots" (one service at a time, or two). Services the
  // household already pays for are in the rotation too: each stays paid until its renewal, then it either earns
  // the slot that month (keep paying) or is dropped before it renews, and can come back later. Services marked
  // always-keep (`pinned`) and fixed monthly needs (sport) sit outside the slots.
  //
  // I (all plain data, so the tests can build it by hand):
  //   today, from (calendar months to the plan's first month), n months, k slots a month
  //   svcs:   ids of paid services that can rotate (not pinned, not free)
  //   price:  id -> what the household pays a month (owned) or the cheapest plan (not owned)
  //   owned:  [{id, renew, trial, keep}] services paid for now, with their next renewal (a yearly plan's renewal is a
  //           year out, so it stays paid); keep: the person chose to keep paying at that renewal
  //   pinned: ids kept every month whatever the plan says (they and free services are out of the pool already)
  //   pool:   [{k, s: [ids], kind: "going"|"listed"|"more", q, h}] titles you can't get on a free or pinned service;
  //           h: hours left of a show in progress (without it, a show takes one month to finish)
  //   rate:   hours a day of watching (2, as Keep or cancel assumes): how fast shows in progress get finished
  //   back:   [{k, s, fan, pop, from, to, weekly}] returning seasons (window_ above), months relative to today
  //   held:   id -> date: services cancelled lately (not straight back until then, unless a show needs it)
  //   fixed(m): ids needed in plan month m whatever happens (the place for sport); optional
  function plan(I) {
    const {today, from = 0, n = 3, k = 1} = I;
    const price = id => I.price?.[id] ?? 12;
    const weight = id => Math.max(5, price(id) || 12);
    const mFirst = m => firstOf(today, m + from);
    const pool = new Map((I.pool || []).map(x => [x.k, {...x}]));
    const rate = I.rate ?? 2, MONTH = 30 * rate;
    const daysBetween = (a, b) => Math.max(0, Math.round((D(b) - D(a)) / 864e5));
    const pinned = new Set(I.pinned || []);
    // Returning seasons as month items: one for a binge month; one per month for weekly watchers, plus a catch-up
    // binge after the finale in case a weekly month went to another service.
    const back = [];
    for (const b of I.back || []) {
      if (b.s.every(id => pinned.has(id))) continue;
      if (!b.weekly) { back.push({...b, m: b.from - from}); continue; }
      for (let i = b.from; i <= b.to; i++) back.push({...b, m: i - from, wk: true, last: i === b.to});
      back.push({...b, m: b.to + 1 - from, catchUp: true});
    }
    const live = b => (b.wk ? b.m === mNow : b.m <= mNow) && !b.served;
    let mNow = 0;
    const hist = [];                 // {id, m}: months a service was had, for the gap before it comes round again
    // Owned services: paid until their renewal. A month is the month you pay (or switch) in, so every month before
    // the renewal's month is already paid for, and the renewal's month is when the plan decides: keep paying, or
    // drop before it renews.
    const st = new Map();
    for (const o of I.owned || []) {
      if (pinned.has(o.id) || !o.renew) continue;
      st.set(o.id, {id: o.id, renew: o.renew, trial: !!o.trial, d: 0, live: true, kept: 0, chosen: !!o.keep});
    }
    const out = [], months = [], drops = [], dropped = new Map(), gapKeeps = [];
    // Shows in progress get watched on what you already have, up to each renewal. Before the plan starts (the month's
    // pick still running), the rest of what you have there has been watched too. A service that renews before the plan
    // starts is kept through that renewal while a show there isn't finished; otherwise it's dropped before it renews.
    const start = from > 0 ? firstOf(today, from) : today;
    for (const o of st.values()) {
      watchGoing(o.id, daysBetween(today, from > 0 && o.renew > start ? start : o.renew) * rate, false);
      if (from > 0) { consume(o.id, -1, 0); hist.push({id: o.id, m: -1}); }
      if (o.renew < start) {
        const on = o.renew, left = [...pool.values()].filter(x => x.kind === "going" && x.s.includes(o.id));
        if (left.length) {
          while (o.renew < start) o.renew = addMonths(o.renew, 1);
          gapKeeps.push({id: o.id, on, m: monthIdx(on, today) - from, goingK: left.map(x => x.k)});
          watchGoing(o.id, daysBetween(on, start) * rate, false);
        } else {
          o.live = false;
          drops.push({id: o.id, on, m: monthIdx(on, today) - from, left: [...pool.values()].filter(x => x.kind === "listed" && x.s.includes(o.id)).length, trial: o.trial});
          dropped.set(o.id, 0);
          continue;
        }
      }
      if (from > 0) watchGoing(o.id, daysBetween(start, o.renew) * rate, false);
      o.d = Math.min(n, Math.max(0, monthIdx(o.renew, today) - from));
    }

    // Hours of the shows in progress on a service, shortest first. A show with no hours given takes a whole month.
    function watchGoing(id, hours, whole) {
      const gs = [...pool.values()].filter(x => x.kind === "going" && x.s.includes(id)).sort((a, b) => (a.h ?? Infinity) - (b.h ?? Infinity));
      for (const x of gs) {
        if (x.h == null) { if (whole) pool.delete(x.k); continue; }
        const use = Math.min(hours, x.h); x.h -= use; hours -= use;
        if (x.h <= 0.01) pool.delete(x.k);
      }
    }
    // A month on a service: your list there, a month of the shows in progress (hours: already counted for services you
    // have, up to their renewal), and the best of the rest.
    function consume(id, m, hours = MONTH) {
      const here = [...pool].filter(([, x]) => x.s.includes(id));
      for (const [kk, x] of here) if (x.kind === "listed") pool.delete(kk);
      watchGoing(id, hours, true);
      // About a month's worth of the rest: the best 40.
      here.filter(([, x]) => x.kind === "more").sort((a, b) => b[1].q - a[1].q).slice(0, 40).forEach(([kk]) => pool.delete(kk));
      for (const b of back) if (b.s.includes(id) && (b.wk ? b.m === m : b.m <= m) && !b.served) {
        b.served = true;
        if (b.wk && b.last) back.forEach(x => { if (x.k === b.k && x.catchUp) x.served = true; });
        if (b.catchUp) back.forEach(x => { if (x.k === b.k && x.wk) x.served = true; });
      }
    }
    const retFor = (id, m) => {
      const seen = new Set(), out = [];
      for (const b of back.filter(b => b.s.includes(id) && live(b)).sort((a, b) => b.fan - a.fan || b.pop - a.pop))
        if (!seen.has(b.k)) { seen.add(b.k); out.push(b); }
      return out;
    };

    for (let m = 0; m < n; m++) {
      mNow = m;
      const fixed = [...new Set((I.fixed ? I.fixed(m) : []) || [])].filter(id => !pinned.has(id));
      const sunk = [...st.values()].filter(o => o.live && m < o.d).map(o => o.id);
      for (const id of sunk) consume(id, m, 0);
      for (const id of fixed) if (!sunk.includes(id)) consume(id, m);
      for (const id of sunk) hist.push({id, m});
      const keptFixed = [];
      for (const id of fixed) { const o = st.get(id); if (o?.live && o.d === m) { o.d = m + 1; o.renew = addMonths(o.renew, 1); o.kept++; keptFixed.push(id); } }
      const busy = new Set([...sunk, ...fixed]);
      const picks = [];
      for (let j = 0; j < k; j++) {
        const cands = [];
        for (const id of I.svcs || []) {
          if (busy.has(id) || picks.includes(id)) continue;
          const ret = retFor(id, m), o = st.get(id), keep = !!(o?.live && o.d === m), chosen = keep && o.chosen;
          const goingK = [];
          let listed = 0, more = 0;
          for (const x of pool.values()) if (x.s.includes(id)) { if (x.kind === "going") goingK.push(x.k); else if (x.kind === "listed") listed++; else more++; }
          // A gap before it comes round again, unless a show there isn't finished yet.
          if (!chosen && !ret.length && !goingK.length && hist.some(h => h.id === id && h.m < m && m - h.m <= 2)) continue;
          if (!keep && ((I.held?.[id] || "") > mFirst(m) || dropped.get(id) >= m) && !ret.length && !goingK.length) continue;   // just had it: not straight back
          // Your lists and shows in progress decide it; the rest of the catalogue counts with diminishing returns,
          // so a huge library can't outvote five titles you actually want.
          // A show you watch weekly claims its months outright: you'd want the service every week it airs.
          // A show you're part-way through counts double a watchlist title: it's half watched and waiting.
          const w = 40 * listed + 80 * goingK.length + 8 * Math.sqrt(more) + ret.reduce((a, b) => a + b.fan * (b.wk ? 10 : 1), 0);
          // Staying on what you have saves a switch: a small nudge, never enough to beat a real reason.
          // "Keep it" on this renewal (chosen) holds the slot whatever the scores say.
          // Switching away from something you already pay for needs a reason of your own: titles you want, a show
          // in progress or a returning season. A bigger catalogue alone isn't worth the switch (or the extra month).
          if (!keep && !chosen && !listed && !goingK.length && !ret.length && [...st.values()].some(o => o.live && o.d === m)) continue;
          if (w || chosen) cands.push({id, w, listed, more, going: goingK.length, goingK, back: ret, m, kept: keep, chosen, val: chosen ? 1e9 : w / Math.sqrt(weight(id) / 10) * (keep ? 1.15 : 1)});
        }
        cands.sort((a, b) => b.val - a.val);
        if (!cands.length || (m > 0 && cands[0].w < 30 && !cands[0].chosen)) break;              // nothing worth paying for: skip the month
        if (m === 0 && j === 0) out.cands = cands;
        const best = cands[0];
        best.rejoin = !best.kept && (hist.some(h => h.id === best.id) || !!I.held?.[best.id] || drops.some(d => d.id === best.id));
        picks.push(best.id); out.push(best); hist.push({id: best.id, m});
        consume(best.id, m);
        const o = st.get(best.id);
        if (best.kept) { best.renew = o.renew; o.d = m + 1; o.renew = addMonths(o.renew, 1); o.kept++; o.chosen = false; }
      }
      // A service you're part-way through a show on isn't dropped mid-show: it stays one more month, outside the
      // slots, so you can finish. (It's judged again at its next renewal.)
      for (const o of st.values()) if (o.live && o.d === m && !picks.includes(o.id) && !keptFixed.includes(o.id)) {
        const goingK = [...pool.values()].filter(x => x.kind === "going" && x.s.includes(o.id)).map(x => x.k);
        if (!goingK.length) continue;
        let listed = 0, more = 0;
        for (const x of pool.values()) if (x.s.includes(o.id)) { if (x.kind === "listed") listed++; else if (x.kind === "more") more++; }
        const e = {id: o.id, w: 40 * listed + 80 * goingK.length, listed, more, going: goingK.length, goingK, back: [], m, kept: true, finishing: true, chosen: false, val: 0, renew: o.renew};
        picks.push(o.id); out.push(e); hist.push({id: o.id, m}); consume(o.id, m);
        o.d = m + 1; o.renew = addMonths(o.renew, 1); o.kept++;
      }
      // Owned services that came up for renewal this month and didn't earn it: drop them before they renew.
      for (const o of st.values()) if (o.live && o.d === m && !picks.includes(o.id) && !keptFixed.includes(o.id)) {
        o.live = false;
        const left = [...pool.values()].filter(x => x.kind !== "more" && x.s.includes(o.id)).length;
        drops.push({id: o.id, on: o.renew, m, left, trial: o.trial});
        dropped.set(o.id, m + 1);                    // like a cancelled service: held for about six weeks after it runs out
      }
      const paid = [...new Set([...pinned, ...sunk, ...fixed, ...picks])];
      const cost = [...pinned].reduce((a, id) => a + price(id), 0)
        + sunk.reduce((a, id) => a + (st.get(id).trial ? 0 : price(id)), 0)
        + fixed.reduce((a, id) => a + price(id), 0) + picks.reduce((a, id) => a + price(id), 0);
      months.push({m, picks, sunk, fixed, pinned: [...pinned], paid, cost: Math.round(cost * 100) / 100,
        keeps: out.filter(e => e.m === m && e.kept).map(e => e.id).concat(keptFixed)});
    }
    // When each dropped service comes back, and for what.
    for (const d of drops) { const again = out.find(e => e.id === d.id && e.m > d.m); if (again) { d.back = again.m; d.for = again.back[0]?.k || null; } }
    out.cands ||= [];
    out.months = months;
    out.drops = drops;
    out.gapKeeps = gapKeeps;
    out.total = Math.round(months.reduce((a, x) => a + x.cost, 0) * 100) / 100;
    return out;
  }

  // What keeping everything you pay for now costs over the same months.
  const keepAll = (bill, n) => Math.round(bill * n * 100) / 100;

  return {season, window: window_, seasonShape, plan, keepAll, addDays, addMonths, monthIdx};
})();
if (typeof module !== "undefined") module.exports = ROT;

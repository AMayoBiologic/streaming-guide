// Discovery lists: what's new and what's gone on your services, and the lists in Search (award winners,
// Australian essentials, best of the year, finish in a weekend, hidden gems, short films).
// Logic only, no screen: shared by app.js and the tests (tests/lists.test.mjs). A plain global in the browser.
const LISTS = (() => {
  const day = d => Math.round(new Date(d + "T12:00:00").getTime() / 864e5);
  const ago = (d, today) => day(today) - day(d);

  // Weekly arrivals and departures (data/changes.json: {added: {key: {service: date}}, left: {...}}), grouped by the
  // refresh that found them, newest first. Only services in `svcs` count (null = every service). A title that left
  // counts only while it's still off that service. Returns [{d, added: [{t, ids}], left: [{t, ids}]}].
  function weeks(changes, byKey, {svcs = null, today, days = 42} = {}) {
    const by = new Map();
    const at = d => { if (!by.has(d)) by.set(d, {d, added: [], left: []}); return by.get(d); };
    for (const kind of ["added", "left"]) for (const [k, e] of Object.entries(changes?.[kind] || {})) {
      const t = byKey.get(k); if (!t || !e || typeof e !== "object") continue;
      const per = new Map();
      for (const [id, d] of Object.entries(e)) {
        if (typeof d !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
        if (svcs && !svcs.has(id)) continue;
        const a = ago(d, today); if (a < 0 || a > days) continue;
        if (kind === "added" && !t.s.includes(id)) continue;        // gone again since: not new any more
        if (kind === "left" && t.s.includes(id)) continue;          // back again: not gone
        if (!per.has(d)) per.set(d, []);
        per.get(d).push(id);
      }
      for (const [d, ids] of per) at(d)[kind].push({t, ids});
    }
    return [...by.values()].sort((a, b) => b.d.localeCompare(a.d));
  }

  // Best for the household first: the app's taste score (null = not their thing, which goes last), then popularity.
  function rank(entries, score) {
    const s = new Map(entries.map(x => { const v = score ? score(x.t) : null; return [x, v === null || v === undefined ? -Infinity : v]; }));
    return [...entries].sort((a, b) => s.get(b) - s.get(a) || (b.t.pop || 0) - (a.t.pop || 0) || (b.t.v || 0) - (a.t.v || 0));
  }

  // "This week", "Last week", "2 weeks ago" for a refresh date.
  function weekLabel(d, today) {
    const w = Math.floor(ago(d, today) / 7);
    return w <= 0 ? "This week" : w === 1 ? "Last week" : `${w} weeks ago`;
  }

  // Lists worked out from the catalogue. `t.ir`/`t.iv` = IMDb rating and votes; `rt` film minutes;
  // `ep` episodes and `er` minutes an episode for series.
  const byRating = (a, b) => (b.ir - a.ir) || (b.iv - a.iv);
  const COMPUTED = {
    // The year's best by IMDb rating. A title needs enough votes to trust the rating: fewer for this year,
    // which has had less time to collect them.
    year: (titles, {year, thisYear}) => titles.filter(t => t.y === year && t.ir && t.iv >= (year >= thisYear ? 5000 : 10000)).sort(byRating),
    // Series you could watch in a weekend: every episode in 8 hours or less, rated 7.8 or more by 3,000+ people.
    weekend: titles => titles.filter(t => t.t === "s" && t.ep > 0 && t.er > 0 && t.ep * t.er <= 480 && t.ir >= 7.8 && t.iv >= 3000).sort(byRating),
    // Rated highly, by few: 7.5 or more from 1,500 to 20,000 IMDb votes.
    gems: titles => titles.filter(t => t.ir >= 7.5 && t.iv >= 1500 && t.iv < 20000).sort(byRating),
    // Feature films from an hour to under 100 minutes, rated 7.5 or more by 10,000+ people.
    short: titles => titles.filter(t => t.t === "m" && t.rt >= 60 && t.rt < 100 && t.ir >= 7.5 && t.iv >= 10000).sort(byRating),
  };

  // Hours of a series, rounded to the half hour: "5 hrs", "7½ hrs", "45 min".
  function hours(min) {
    if (!min) return "";
    if (min < 60) return `${min} min`;
    const h = Math.round(min / 30) / 2;
    return `${Math.floor(h)}${h % 1 ? "½" : ""} hr${h > 1 ? "s" : ""}`;
  }

  // The filters on a list page. `where`: "any", "ours" (a service someone here has, or a free one) or "free".
  function filter(items, {type = "all", where = "any", hideSeen = false, owned = new Set(), free = new Set(), seen = () => false, ok = () => true} = {}) {
    return items.filter(x => {
      const t = x.t;
      if (!t) return where === "any" && (type === "all" || x.kind === type);     // not streaming and unknown to the guide
      if (type !== "all" && t.t !== type) return false;
      if (where === "ours" && !t.s.some(id => owned.has(id) || free.has(id))) return false;
      if (where === "free" && !t.s.some(id => free.has(id))) return false;
      if (hideSeen && seen(t)) return false;
      return ok(t);
    });
  }

  // A hand-made list from data/lists.json with each item's title (or null when it isn't known at all).
  // Only well-formed items survive: a name, and a key shaped like m123 or s456 when there is one.
  function resolve(list, byKey) {
    return (list?.items || []).filter(it => it && typeof it.n === "string" && it.n.trim())
      .map(it => { const k = typeof it.k === "string" && /^[ms]\d+$/.test(it.k) ? it.k : null;
        return {n: it.n, y: Number.isInteger(it.y) ? it.y : null, kind: it.t === "s" ? "s" : "m", note: typeof it.note === "string" ? it.note : "", k, t: k ? byKey.get(k) || null : null}; });
  }

  return {weeks, rank, weekLabel, COMPUTED, hours, filter, resolve};
})();
if (typeof module !== "undefined") module.exports = LISTS;

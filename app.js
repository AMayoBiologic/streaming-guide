// Which one this month? Profiles, lists and marks live in this browser only (localStorage).
// A profile can be sent to another phone with a share link (#share=...), which carries
// the name, genres, services and list; nothing goes to a server.
const POSTER = "https://image.tmdb.org/t/p/w342";
const POSTER_SM = "https://image.tmdb.org/t/p/w185";
const BD = "https://image.tmdb.org/t/p/";
const backdrop = (path, cls) => `<img decoding="async" class="${cls}" src="${BD}w780${path}" srcset="${BD}w780${path} 780w, ${BD}w1280${path} 1280w" sizes="(max-width:900px) 100vw, 60vw" alt="">`;
const STORE = "sg-v1";
const AVATARS = ["#ff4d4d", "#5b8cff", "#2fd6c5", "#b48cff", "#ff9a3d", "#ffd84a"];
const app = document.getElementById("app");
const sheet = document.getElementById("detail");
const THIS_YEAR = new Date().getFullYear();
const SEARCH_ICON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;

let DATA, S = load(), q = "", type = "all", expanded = null, shown = 60, pendingShare = null;

/* ---------- storage ---------- */
function load() {
  let s;
  try { s = JSON.parse(localStorage.getItem(STORE)); } catch (e) {}
  if (!s || !Array.isArray(s.profiles)) s = {profiles: [], current: null, together: false};
  for (const p of s.profiles) { p.genres ||= []; p.list ||= []; p.seen ||= []; p.hidden ||= []; p.owned ||= []; }
  return s;
}
function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} }
const me = () => S.profiles.find(p => p.id === S.current);
const group = () => (S.together && S.profiles.length > 1) ? S.profiles : [me()];

/* ---------- helpers ---------- */
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const key = t => t.t + t.i;
const money = n => "$" + n.toFixed(2).replace(/\.00$/, "");
const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const avatar = (p, small) => `<span class="av${small ? " sm" : ""}" style="--c:${AVATARS[p.colour % AVATARS.length]}" aria-hidden="true">${esc(p.name[0] || "?")}</span>`;
const monthName = offset => new Date(new Date().getFullYear(), new Date().getMonth() + offset, 1).toLocaleString("en-AU", {month: "long"});
const typed = t => type === "all" || t.t === type;
const groupName = () => S.profiles.length === 2 ? "both of you" : `all ${S.profiles.length} of you`;
const plural = (n, w) => `${n.toLocaleString("en-AU")} ${w}${n === 1 ? "" : "s"}`;
const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const dec = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))));
const img = (src, cls = "", eager = false) => `<img ${eager ? "" : 'loading="lazy" '}decoding="async" class="${cls}" src="${src}" alt="" onload="this.classList.add('in')">`;

/* ---------- start ---------- */
init();
async function init() {
  if (location.hash.startsWith("#share=")) {
    try { pendingShare = dec(location.hash.slice(7)); } catch (e) {}
    history.replaceState(null, "", location.pathname);
  }
  try {
    DATA = await (await fetch("data/catalogue.json", {cache: "no-cache"})).json();
  } catch (e) {
    app.innerHTML = `<div class="gate"><h1>Can't load <em>the guide</em></h1><p class="lede">Check your connection, then try again.</p><div><button class="btn primary" type="button" onclick="location.reload()">Try again</button></div></div>`;
    return;
  }
  DATA.byKey = new Map(DATA.titles.map(t => [key(t), t]));
  DATA.svc = Object.fromEntries(DATA.services.map(s => [s.id, s]));
  DATA.paid = DATA.services.filter(s => !s.free);
  const byVotes = [...DATA.titles].sort((a, b) => b.v - a.v);
  DATA.bigSeries = byVotes.filter(t => t.t === "s");
  DATA.blockbusters = byVotes.filter(t => t.t === "m");
  DATA.newReleases = DATA.titles.filter(t => t.y >= THIS_YEAR - 1);
  route();
}
function route() {
  window.scrollTo(0, 0);
  app.onclick = null;
  if (pendingShare) return importScreen();
  const p = me();
  if (!p) return who();
  if (!p.setup) return setup();
  home();
}
function wall() {
  const posters = DATA.titles.filter(t => t.p).slice(0, 48);
  return `<div class="wall" aria-hidden="true">${posters.map(t => `<img src="${POSTER_SM}${t.p}" alt="">`).join("")}</div>`;
}

/* ---------- a shared profile arrives ---------- */
function importScreen() {
  const x = pendingShare;
  const ok = x && x.v === 1 && typeof x.n === "string" && Array.isArray(x.g);
  if (!ok) { pendingShare = null; return route(); }
  const listed = (x.l || []).filter(k => DATA.byKey.has(k)).length;
  const genres = x.g.map(g => DATA.genres[g]).filter(Boolean);
  app.innerHTML = `<section class="gate">${wall()}
    <span class="brand"><span class="logo"><i></i><i></i><i></i></span>Which one</span>
    <h1><em>${esc(x.n)}</em> sent you their picks</h1>
    <p class="lede">${plural(listed, "title")} on their list${genres.length ? `, and they like ${esc(genres.join(", "))}` : ""}. Add them, then switch on <b>Together</b> to see which service suits you both.</p>
    <div class="quietrow"><button class="btn primary" type="button" id="yes">Add ${esc(x.n)}</button><button class="btn quiet" type="button" id="no">No thanks</button></div>
  </section>`;
  app.querySelector("#yes").onclick = () => {
    let p = S.profiles.find(y => y.id === x.id);
    if (!p) { p = {id: x.id || "p" + Date.now().toString(36), colour: S.profiles.length, seen: [], hidden: []}; S.profiles.push(p); }
    Object.assign(p, {name: x.n.slice(0, 20), genres: x.g.filter(Number.isInteger), owned: (x.o || []).filter(id => DATA.svc[id]),
      list: (x.l || []).filter(k => DATA.byKey.has(k)), setup: true, shared: true});
    S.together = true;
    pendingShare = null; save(); route();
  };
  app.querySelector("#no").onclick = () => { pendingShare = null; route(); };
}

/* ---------- who's watching ---------- */
function who() {
  const n = DATA.titles.length.toLocaleString("en-AU");
  app.innerHTML = `<section class="gate">${wall()}
    <span class="brand"><span class="logo"><i></i><i></i><i></i></span>Which one</span>
    <h1>${S.profiles.length ? "Who's <em>watching?</em>" : "Pay for one. <em>Watch more.</em>"}</h1>
    ${S.profiles.length ? `<div class="people">${S.profiles.map(p =>
      `<button class="person" type="button" data-id="${p.id}">${avatar(p)}<span>${esc(p.name)}</span>${p.shared ? `<small>Shared with you</small>` : ""}</button>`).join("")}</div>`
      : `<p class="lede">${n} shows and films across ${DATA.services.length} Australian streaming services, matched to what you like. Find out which one is worth paying for this month.</p>`}
    <form id="add">
      <label class="step" for="name">${S.profiles.length ? "Add someone" : "What's your first name?"}</label>
      <div class="addrow"><input class="field" id="name" maxlength="20" placeholder="First name" autocomplete="given-name" required>
      <button class="btn primary" type="submit">${S.profiles.length ? "Add" : "Start"}</button></div>
    </form>
    <p class="muted small">No password or sign-up. Your profile stays on this device.</p>
  </section>`;
  app.querySelector(".people")?.addEventListener("click", e => {
    const b = e.target.closest(".person"); if (!b) return;
    S.current = b.dataset.id; save(); route();
  });
  app.querySelector("#add").addEventListener("submit", e => {
    e.preventDefault();
    const name = app.querySelector("#name").value.trim(); if (!name) return;
    const p = {id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, colour: S.profiles.length,
      genres: [], list: [], seen: [], hidden: [], owned: [], setup: false};
    S.profiles.push(p); S.current = p.id; save(); route();
  });
}

/* ---------- genres and services ---------- */
function setup() {
  const p = me();
  app.innerHTML = `<section class="gate setup">
    <span class="brand"><span class="logo"><i></i><i></i><i></i></span>Which one</span>
    <h1>What do you <em>like,</em> ${esc(p.name)}?</h1>
    <div><p class="step">Genres you enjoy <span class="muted">· pick as many as you like</span></p>
      <div class="chips" id="genres">${DATA.genres.map((g, i) => `<button class="chip" type="button" data-g="${i}" aria-pressed="${p.genres.includes(i)}">${esc(g)}</button>`).join("")}</div></div>
    <div><p class="step">Already paying for any? <span class="muted">· we'll suggest what to add</span></p>
      <div class="chips" id="owned">${DATA.paid.map(s => `<button class="chip" type="button" data-s="${s.id}" style="--c:${s.color}" aria-pressed="${p.owned.includes(s.id)}"><span class="sw" style="--c:${s.color}"></span>${esc(s.name)}</button>`).join("")}</div></div>
    <div class="quietrow"><button class="btn quiet" type="button" id="switch">Switch person</button><button class="btn quiet" type="button" id="remove">Remove profile</button></div>
  </section>
  <div class="cta"><button class="btn primary" type="button" id="go"></button></div>`;
  const go = app.querySelector("#go");
  const label = () => { go.textContent = p.genres.length ? `Show me what's on · ${p.genres.length} genre${p.genres.length > 1 ? "s" : ""}` : "Show me everything"; };
  label();
  const toggle = (arr, v) => arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];
  app.querySelector("#genres").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    const g = Number(b.dataset.g); p.genres = toggle(p.genres, g); b.setAttribute("aria-pressed", p.genres.includes(g)); save(); label();
  });
  app.querySelector("#owned").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    p.owned = toggle(p.owned, b.dataset.s); b.setAttribute("aria-pressed", p.owned.includes(b.dataset.s)); save();
  });
  go.onclick = () => { p.setup = true; save(); route(); };
  app.querySelector("#switch").onclick = () => { S.current = null; save(); route(); };
  const rm = app.querySelector("#remove");
  rm.onclick = () => {
    if (rm.dataset.armed) { S.profiles = S.profiles.filter(x => x !== p); S.current = null; if (S.profiles.length < 2) S.together = false; save(); route(); }
    else { rm.dataset.armed = 1; rm.textContent = "Tap again to remove"; }
  };
}

/* ---------- scoring ---------- */
// The viewing context: one person, or everyone on this device when Together is on.
function context() {
  const ps = group();
  const all = k => ps.every(p => p.seen.includes(k) || p.hidden.includes(k));
  const marked = new Set(ps.flatMap(p => [...p.seen, ...p.hidden]).filter(all));
  return {ps, genres: new Set(ps.flatMap(p => p.genres)), list: new Set(ps.flatMap(p => p.list)),
    owned: new Set(ps.flatMap(p => p.owned)), gone: marked};
}
// Free services, and any you already pay for, "cover" a title: other services get no credit for it.
const coveredBy = (t, c) => t.s.some(id => DATA.svc[id]?.free || c.owned.has(id));

function stats() {
  const c = context();
  const per = DATA.services.map(s => ({s, owned: c.owned.has(s.id), match: [], fresh: [], good: 0, listed: 0}));
  const idx = Object.fromEntries(per.map(r => [r.s.id, r]));
  const picks = [];
  for (const t of DATA.titles) {
    const k = key(t);
    if (c.gone.has(k)) continue;
    const inList = c.list.has(k);
    const m = c.genres.size ? t.g.filter(g => c.genres.has(g)).length : 1;
    const cov = coveredBy(t, c);
    const score = Math.min(m, 2) * 1.2 + (t.r || 6) * 0.7 + Math.log10(t.v + 10) * 0.9 + Math.log10(t.pop + 1) * 0.6;
    if (m && typed(t) && !inList) picks.push([score + (t.r >= 7.5 ? 1 : 0), t]);
    for (const sid of t.s) {
      const r = idx[sid]; if (!r) continue;
      const earns = r.s.free || r.owned || !cov;
      if (inList && earns) r.listed++;
      if (m && typed(t)) {
        r.match.push([score, t]);
        if (earns) r.fresh.push([score, t]);
        if ((DATA.sample || t.r >= 7) && earns) r.good++;
      }
    }
  }
  for (const r of per) {
    r.match = r.match.sort((a, b) => b[0] - a[0]).map(x => x[1]);
    r.fresh = r.fresh.sort((a, b) => b[0] - a[0]).map(x => x[1]);
  }
  const weight = r => r.listed * 5 + r.good;
  const rank = (a, b) => weight(b) - weight(a);
  return {c, per,
    toAdd: per.filter(r => !r.s.free && !r.owned).sort(rank),
    have: per.filter(r => !r.s.free && r.owned).sort(rank),
    free: per.filter(r => r.s.free).sort(rank),
    picks: picks.sort((a, b) => b[0] - a[0]).map(x => x[1]).slice(0, 40)};
}

// Greedy three-month plan: each month, the service that unlocks the most you haven't already got.
function plan(c) {
  const pool = new Map();
  for (const t of DATA.titles) {
    const k = key(t);
    if (c.gone.has(k) || coveredBy(t, c)) continue;
    if (c.list.has(k)) pool.set(k, {t, w: 5, listed: true});
    else if ((c.genres.size ? t.g.some(g => c.genres.has(g)) : true) && t.r >= 7) pool.set(k, {t, w: 1, listed: false});
  }
  const out = [];
  const options = DATA.paid.filter(s => !c.owned.has(s.id));
  for (let m = 0; m < 3; m++) {
    let best = null;
    for (const s of options) {
      if (out.some(o => o.s === s)) continue;
      let w = 0, listed = 0, more = 0;
      for (const x of pool.values()) if (x.t.s.includes(s.id)) { w += x.w; x.listed ? listed++ : more++; }
      if (w && (!best || w > best.w)) best = {s, w, listed, more};
    }
    if (!best) break;
    out.push(best);
    for (const [k, x] of pool) if (x.t.s.includes(best.s.id)) pool.delete(k);
  }
  return out;
}

/* ---------- cards ---------- */
function card(t, opts = {}) {
  const k = key(t), p = me();
  const first = DATA.svc[t.s[0]];
  const flag = p.list.includes(k) ? `<span class="flag" title="On your list">✓</span>`
    : p.seen.includes(k) ? `<span class="flag seen">Seen</span>` : "";
  const where = opts.services !== false && first
    ? `<span class="on1" style="--c:${first.color}">${esc(first.name)}${t.s.length > 1 ? ` +${t.s.length - 1}` : ""}</span>` : "";
  return `<button class="card" type="button" data-k="${k}">
    <span class="poster" style="--c:${first?.color || "#8b94a8"}">${t.p ? img(POSTER + t.p) : `<span class="ph">${esc(t.n)}</span>`}${opts.rank ? `<span class="rank">${opts.rank}</span>` : ""}${flag}</span>
    <span class="cn">${esc(t.n)}</span>
    <span class="cm">${t.y || ""}${t.r ? `<span>·</span><span class="star">★</span>${t.r.toFixed(1)}` : ""}</span>
    ${where}
  </button>`;
}
const row = ({id, eyebrow, title, sub, items, all, allLabel, sw, big, services, rank}) => items.length ? `
  <section class="row"${id ? ` id="${id}"` : ""}>
    <div class="rh"><div>${eyebrow ? `<span class="eyebrow${eyebrow.gold ? " gold" : ""}">${eyebrow.text}</span>` : ""}<h2>${sw ? `<span class="sw" style="--c:${sw}"></span>` : ""}${title}</h2></div>
      ${all ? `<button class="textlink" type="button" data-all="${all}">${allLabel || "See all"} ›</button>` : ""}</div>
    ${sub ? `<p class="rsub">${sub}</p>` : ""}
    <div class="rail${big ? " big" : ""}">${items.map((t, i) => card(t, {services, rank: rank ? i + 1 : 0})).join("")}${all && allLabel ? `<button class="more" type="button" data-all="${all}"><b>›</b>${allLabel}</button>` : ""}</div>
  </section>` : "";

/* ---------- home ---------- */
function home() {
  const p = me();
  app.innerHTML = `
    <header class="bar">
      <span class="brand"><span class="logo"><i></i><i></i><i></i></span><span>Which one<small>Australia · ${DATA.sample ? "sample data" : "updated " + esc(new Date(DATA.updated).toLocaleDateString("en-AU", {day: "numeric", month: "short"}))}</small></span></span>
      <span class="bar-r">${S.profiles.length > 1 ? `<button class="btn tog" type="button" id="together" aria-pressed="${!!S.together}">${S.together ? "✓ " : ""}Together</button>` : ""}
        <button class="avbtn" type="button" id="me" aria-label="${esc(p.name)}'s profile">${avatar(p, true)}</button></span>
    </header>
    <section id="hero"></section>
    <p class="freenote" id="freenote"></p>
    <section class="stack" id="stack"></section>
    <div class="tools" id="tools">
      <label class="search">${SEARCH_ICON}<input type="search" id="q" placeholder="Search titles" aria-label="Search shows and films" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><button class="clear" type="button" id="qx" aria-label="Clear search" hidden>×</button></label>
      <div class="seg" role="group" aria-label="Show"><button type="button" data-t="all">All</button><button type="button" data-t="m">Films</button><button type="button" data-t="s">Series</button></div>
    </div>
    <div id="content"></div>
    <footer>
      <p>Catalogue ${DATA.sample ? "is sample data" : "updated " + esc(new Date(DATA.updated).toLocaleDateString("en-AU", {day: "numeric", month: "long", year: "numeric"}))}, and refreshed every week. Prices are per month in AUD, checked December 2026, and change often. Check the service before you subscribe.</p>
      <p>Covers the most popular and the all-time biggest titles on each service, not every title. Data from <a href="https://www.themoviedb.org/" rel="noopener">TMDB</a>, with streaming availability from JustWatch. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
    </footer>`;
  app.querySelector("#me").onclick = profileSheet;
  app.querySelector("#together")?.addEventListener("click", () => { S.together = !S.together; save(); expanded = null; home(); });
  const qEl = app.querySelector("#q"), qx = app.querySelector("#qx");
  qEl.value = q; qx.hidden = !q;
  qEl.addEventListener("input", () => { q = qEl.value; qx.hidden = !q; expanded = null; drawContent(); });
  qEl.addEventListener("keydown", e => { if (e.key === "Enter") qEl.blur(); });
  qx.onclick = () => { q = ""; qEl.value = ""; qx.hidden = true; drawContent(); qEl.focus(); };
  app.querySelector(".seg").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    type = b.dataset.t; expanded = null; draw();
  });
  app.onclick = e => {                        // one delegated handler, replaced on each home()
    const b = e.target.closest(".card"); if (b) return openDetail(b.dataset.k);
    const all = e.target.closest("[data-all]");
    if (all) { expanded = all.dataset.all; shown = 60; q = ""; qEl.value = ""; qx.hidden = true; drawContent(); jump(); return; }
    if (e.target.closest("#back")) { const id = expanded; expanded = null; drawContent(); document.getElementById(id)?.scrollIntoView(); return; }
    if (e.target.closest("#showmore")) { shown += 60; drawContent(); }
  };
  const tools = app.querySelector("#tools");
  new IntersectionObserver(([e]) => tools.classList.toggle("stuck", e.intersectionRatio < 1), {threshold: [1], rootMargin: "-1px 0px 0px 0px"}).observe(tools);
  draw();
}
const jump = () => { const t = app.querySelector("#tools"); window.scrollTo({top: t.getBoundingClientRect().top + scrollY - 1}); };

let LAST;
function draw() {
  LAST = stats();
  const {c, toAdd, have, free} = LAST;
  const together = c.ps.length > 1, who = together ? groupName() : "you";
  app.querySelectorAll(".seg button").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === type));
  const months = plan(c);
  const topR = months[0] ? toAdd.find(r => r.s === months[0].s) : toAdd[0];
  const inGenres = c.genres.size ? (together ? "in your combined genres" : "in your genres") : "";

  // hero: this month's pick
  const hero = app.querySelector("#hero");
  if (topR && (topR.good || topR.listed)) {
    const s = topR.s, art = topR.fresh.filter(t => t.p);
    const bd = topR.fresh.find(t => t.b);
    const total = months.reduce((a, m) => a + (m.s.from || 0), 0);
    hero.innerHTML = `<article class="rec" style="--c:${s.color}">
      <div class="rec-art">${bd ? backdrop(bd.b, "bd") : `<div class="fan">${art.slice(0, 3).map(t => img(POSTER + t.p, "", true)).join("")}</div>`}</div>
      <div class="rec-body">
        <span class="eyebrow gold">This month${together ? `, for ${who}` : ""}</span>
        <h1 class="rec-name">${esc(s.name)}</h1>
        <p class="rec-why">${topR.listed ? `<b>${topR.listed}</b> from ${together ? "your lists" : "your list"} and ` : ""}<b>${topR.good.toLocaleString("en-AU")}</b> great titles ${inGenres} you can't watch anywhere you already have.</p>
        <div class="rec-row"><span class="price">${s.from ? money(s.from) : "?"}<small>/month</small></span><button class="btn primary" type="button" data-all="${s.id}">See what's on</button></div>
        ${months.length > 1 ? `<ol class="next">${months.slice(1).map((m, i) => `<li style="--c:${m.s.color}"><span>Then in ${monthName(i + 1)}</span><b>${esc(m.s.name)}</b><span>${m.listed ? `${m.listed} from your list${together ? "s" : ""} · ` : ""}${plural(m.more, "more title")}</span></li>`).join("")}</ol>
          <p class="rec-foot">${money(total)} for ${months.length} months, one service at a time, on the cheapest plans.</p>` : ""}
      </div></article>`;
  } else {
    hero.innerHTML = `<article class="rec"><div class="rec-body" style="grid-column:1/-1;padding:32px"><span class="eyebrow gold">This month</span><h1 class="rec-name" style="color:var(--ink)">${toAdd.length ? "Nothing yet" : "You're covered"}</h1>
      <p class="rec-why">${toAdd.length ? "Nothing matches your genres yet. Add a few more and we'll find you a service." : "You already have every paid service. Enjoy."}</p>
      <div class="rec-row"><button class="btn primary" type="button" id="hero-edit">Change genres</button></div></div></article>`;
    hero.querySelector("#hero-edit").onclick = () => { me().setup = false; save(); route(); };
  }
  const bestFree = [...free].sort((a, b) => b.good - a.good)[0];
  app.querySelector("#freenote").innerHTML = bestFree?.good ? `<span class="sw" style="--c:${bestFree.s.color}"></span><span>Free meanwhile: <b>${esc(bestFree.s.name)}</b> has ${plural(bestFree.good, "great title")} for ${who === "you" ? "you" : "you both"}.</span>` : "";

  // how they stack up
  const max = Math.max(1, ...[...toAdd, ...have, ...free].map(r => r.good));
  const bar = (r, cls) => `<li><a class="${cls}" href="#${r.s.id}" style="--c:${r.s.color}"><span class="sw"></span><span class="nm">${esc(r.s.name)}</span>
      <span class="track"><i style="width:${r.good / max * 100}%"></i></span><span class="n">${r.good}</span><span class="pr">${r.s.free ? "Free" : r.owned ? "Have it" : r.s.from ? money(r.s.from) : "?"}</span></a></li>`;
  app.querySelector("#stack").innerHTML = `<header><div><span class="eyebrow">Great titles ${inGenres || "overall"}</span><h2 class="h2">How they stack up</h2></div></header>
    <ol class="bars"><li class="cap">Paid</li>${[...toAdd, ...have].map(r => bar(r, (r === topR ? "top" : "") + (r.owned ? " have" : ""))).join("")}</ol>
    <ol class="bars"><li class="cap">Free</li>${free.map(r => bar(r, "")).join("")}</ol>
    <p class="note">Rated 7 or more, and not already free or on a service you have.</p>`;
  drawContent();
}

function drawContent() {
  const {c, per, toAdd, have, free, picks} = LAST;
  const together = c.ps.length > 1;
  const content = app.querySelector("#content"), ql = norm(q);
  if (ql) {
    const hits = DATA.titles.filter(t => typed(t) && norm(t.n).includes(ql)).slice(0, 60);
    content.innerHTML = hits.length ? `<section class="row"><div class="rh"><h2>${plural(hits.length, "result")}</h2></div><div class="grid">${hits.map(t => card(t)).join("")}</div></section>`
      : `<p class="none">Nothing on these services matches “${esc(q.trim())}”. It may not be streaming in Australia, or it's outside the titles we track. <a href="https://www.justwatch.com/au/search?q=${encodeURIComponent(q.trim())}" rel="noopener">Check JustWatch ›</a></p>`;
    return;
  }
  if (expanded) {
    const r = per.find(x => x.s.id === expanded);
    if (r) {
      const list = r.match;
      content.innerHTML = `<section class="row">
        <div class="backrow"><button class="btn" type="button" id="back">‹ Back</button></div>
        <div class="rh"><div><span class="eyebrow${r.owned || r.s.free ? "" : " gold"}">${r.s.free ? "Free to watch" : r.owned ? "You have this" : "From " + (r.s.from ? money(r.s.from) : "?") + " a month"}</span><h2><span class="sw" style="--c:${r.s.color}"></span>${esc(r.s.name)}</h2></div></div>
        <p class="rsub">${plural(list.length, "title")} ${c.genres.size ? "in your genres" : ""}, best first · ${esc(r.s.tiers)}</p>
        <div class="grid">${list.slice(0, shown).map(t => card(t, {services: false})).join("")}</div>
        ${list.length > shown ? `<div><button class="btn" type="button" id="showmore">Show more · ${list.length - shown} left</button></div>` : ""}
      </section>`;
      return;
    }
    expanded = null;
  }
  const notGone = t => typed(t) && !c.gone.has(key(t));
  const take = l => l.filter(notGone).slice(0, 30);
  const lists = [...new Set(c.ps.flatMap(p => p.list))].map(k => DATA.byKey.get(k)).filter(t => t && typed(t));
  content.innerHTML =
      row({eyebrow: {text: together ? "Saved by " + groupName() : "Saved", gold: true}, title: together ? "Our list" : "My list", items: lists})
    + row({eyebrow: {text: together ? "For " + groupName() : "For you", gold: true}, title: "Top picks", sub: c.genres.size ? "The best-rated titles in your genres, on any service" : "", items: picks.slice(0, 30), big: true})
    + row({eyebrow: {text: "Across Australia"}, title: "Trending now", items: take(DATA.titles), rank: true})
    + row({eyebrow: {text: `${THIS_YEAR - 1}–${String(THIS_YEAR).slice(2)}`}, title: "New releases", items: take(DATA.newReleases)})
    + (type !== "m" ? row({eyebrow: {text: "All-time"}, title: "The big series", items: take(DATA.bigSeries)}) : "")
    + (type !== "s" ? row({eyebrow: {text: "All-time"}, title: "Blockbuster films", items: take(DATA.blockbusters)}) : "")
    + `<p class="divider">Service by service</p>`
    + [...toAdd, ...have, ...free].map((r, n) => row({id: r.s.id, sw: r.s.color, title: esc(r.s.name), services: false,
        eyebrow: {text: r.s.free ? "Free to watch" : r.owned ? "You have this" : `No. ${n + 1} to add · ${r.s.from ? money(r.s.from) + "/month" : "price to check"}`},
        sub: `${plural(r.match.length, "title")} ${c.genres.size ? "in your genres" : ""} · ${r.good.toLocaleString("en-AU")} great ones you can't watch elsewhere`,
        items: r.match.slice(0, 20), all: r.s.id, allLabel: r.match.length > 20 ? `All ${r.match.length.toLocaleString("en-AU")}` : ""})).join("");
}

/* ---------- sheets ---------- */
function openSheet(html) {
  sheet.innerHTML = `<div class="sheet" tabindex="-1" autofocus>${html}</div>`;
  if (!sheet.open) { sheet.showModal(); document.body.classList.add("locked"); }
  sheet.querySelector(".x")?.addEventListener("click", () => sheet.close());
}
sheet.addEventListener("close", () => document.body.classList.remove("locked"));
sheet.addEventListener("click", e => { if (e.target === sheet) sheet.close(); });

function openDetail(k) {
  const t = DATA.byKey.get(k); if (!t) return;
  const p = me(), c = DATA.svc[t.s[0]]?.color || "#8b94a8";
  const others = S.profiles.filter(x => x !== p && x.list.includes(k)).map(x => x.name);
  const paint = () => {
    const on = p.list.includes(k), seen = p.seen.includes(k), hidden = p.hidden.includes(k);
    const scrollTop = sheet.querySelector(".sheet")?.scrollTop || 0;
    openSheet(`
      <div class="art">${t.b ? backdrop(t.b, "") : t.p ? img(POSTER + t.p, "blur in", true) : ""}</div>
      <button class="x" type="button" aria-label="Close">×</button>
      <div class="sbody">
        <div class="shead"><span class="poster" style="--c:${c}">${t.p ? img(POSTER + t.p, "in", true) : `<span class="ph">${esc(t.n)}</span>`}</span>
          <div><h2>${esc(t.n)}</h2><div class="meta">${[t.t === "m" ? "Film" : "Series", t.y, t.r ? `<span class="star">★ ${t.r.toFixed(1)}</span>` : ""].filter(Boolean).join("<span>·</span>")}</div>
          <div class="meta">${esc(t.g.map(g => DATA.genres[g]).join(" · "))}</div></div></div>
        ${others.length ? `<span class="also">♥ On ${esc(others.join(" and "))}'s list too</span>` : ""}
        ${t.o ? `<p class="ov">${esc(t.o)}</p>` : ""}
        <div class="acts">
          <button class="btn ${on ? "" : "primary"}" type="button" data-do="list">${on ? "✓ Listed" : "+ My list"}</button>
          <button class="btn" type="button" data-do="seen" aria-pressed="${seen}">${seen ? "✓ Seen" : "Seen it"}</button>
          <button class="btn" type="button" data-do="hidden" aria-pressed="${hidden}">${hidden ? "✓ Hidden" : "Not for me"}</button>
        </div>
        <div class="where"><span class="eyebrow">Where to watch</span>${t.s.map(id => DATA.svc[id]).filter(Boolean).map(s =>
          `<div style="--c:${s.color}"><span class="sw"></span>${esc(s.name)}<small>${s.free ? "Free" : p.owned.includes(s.id) ? "You have it" : s.from ? "from " + money(s.from) + "/month" : "price to check"}</small></div>`).join("")}</div>
        <a class="textlink" href="https://www.themoviedb.org/${t.t === "m" ? "movie" : "tv"}/${t.i}?language=en-AU" rel="noopener">Trailer and full details ›</a>
      </div>`);
    sheet.querySelector(".sheet").scrollTop = scrollTop;
    sheet.querySelector(".acts").onclick = e => {
      const b = e.target.closest("[data-do]"); if (!b) return;
      const f = b.dataset.do, was = p[f].includes(k);
      p[f] = was ? p[f].filter(x => x !== k) : [...p[f], k];
      if (!was && f !== "list") p.list = p.list.filter(x => x !== k);
      if (!was && f === "list") { p.seen = p.seen.filter(x => x !== k); p.hidden = p.hidden.filter(x => x !== k); }
      if (!was && f === "seen") p.hidden = p.hidden.filter(x => x !== k);
      if (!was && f === "hidden") p.seen = p.seen.filter(x => x !== k);
      save(); paint(); draw();
    };
  };
  paint();
}

function profileSheet() {
  const p = me();
  const link = () => `${location.origin}${location.pathname}#share=${enc({v: 1, id: p.id, n: p.name, g: p.genres, o: p.owned, l: p.list})}`;
  openSheet(`<button class="x" type="button" aria-label="Close">×</button>
    <div class="sbody plain">
      <div class="shead" style="align-items:center">${avatar(p)}<div><h2>${esc(p.name)}</h2><div class="meta">${p.genres.length ? esc(p.genres.map(g => DATA.genres[g]).join(" · ")) : "No genres picked"}</div></div></div>
      <div class="stats"><div><b>${p.list.length}</b><span>On my list</span></div><div><b>${p.seen.length}</b><span>Seen</span></div><div><b>${p.hidden.length}</b><span>Not for me</span></div><div><b>${p.owned.length}</b><span>Services I have</span></div></div>
      <div class="panel"><span class="eyebrow gold">Decide together</span>
        <p>Send your picks to your partner. When they open the link and add you, they can switch on <b>Together</b> to plan for you both. Send it again after you change your list.</p>
        <div class="btnrow"><button class="btn primary" type="button" id="share">Send my picks</button></div>
        <div id="shared" aria-live="polite"></div></div>
      <div class="btnrow">
        <button class="btn" type="button" id="edit">Genres and services</button>
        <button class="btn" type="button" id="switch">Switch person</button>
      </div>
      <div class="panel reset"><span class="eyebrow">Reset</span>
        <div class="resetrow"><div><b>Bring back seen and hidden</b><p class="muted small">Titles you marked Seen it or Not for me show up again.</p></div>
          <button class="btn" type="button" data-reset="marks"${p.seen.length || p.hidden.length ? "" : " disabled"}>Bring back</button></div>
        <div class="resetrow"><div><b>Reset my preferences</b><p class="muted small">Clears your genres, services, list and marks, then lets you pick again. Your name stays.</p></div>
          <button class="btn" type="button" data-reset="prefs">Reset</button></div>
        <div class="resetrow"><div><b>Start over on this device</b><p class="muted small">Removes every profile here, including any shared with you.</p></div>
          <button class="btn danger" type="button" data-reset="all">Start over</button></div>
      </div>
    </div>`);
  sheet.querySelector("#edit").onclick = () => { sheet.close(); p.setup = false; save(); route(); };
  sheet.querySelector("#switch").onclick = () => { sheet.close(); S.current = null; save(); route(); };
  // Every reset asks for a second tap, so one stray touch can't wipe anything.
  sheet.querySelector(".reset").onclick = e => {
    const b = e.target.closest("[data-reset]"); if (!b || b.disabled) return;
    if (!b.dataset.armed) {
      sheet.querySelectorAll("[data-armed]").forEach(x => { delete x.dataset.armed; x.textContent = x.dataset.label; });
      b.dataset.label = b.textContent; b.dataset.armed = 1; b.textContent = "Tap again"; return;
    }
    const what = b.dataset.reset;
    if (what === "marks") { p.seen = []; p.hidden = []; save(); sheet.close(); draw(); }
    if (what === "prefs") { Object.assign(p, {genres: [], owned: [], list: [], seen: [], hidden: [], setup: false}); save(); sheet.close(); route(); }
    if (what === "all") { S = {profiles: [], current: null, together: false}; save(); sheet.close(); route(); }
  };
  sheet.querySelector("#share").onclick = async () => {
    const url = link(), note = sheet.querySelector("#shared");
    try {
      if (navigator.share) { await navigator.share({title: "Which one this month?", text: `${p.name}'s streaming picks`, url}); note.innerHTML = `<p class="muted small">Sent.</p>`; return; }
    } catch (e) { if (e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); note.innerHTML = `<p class="muted small">Link copied. Paste it into a message to your partner.</p>`; }
    catch (e) { note.innerHTML = `<div class="copyline"><input readonly value="${esc(url)}" aria-label="Share link"></div>`; note.querySelector("input").select(); }
  };
}

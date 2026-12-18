// Which one this month? Profiles, lists and marks live in this browser only (localStorage).
// A profile can be sent to another phone with a share link (#share=...), which carries
// the name, genres, services and list; nothing goes to a server.
const IMG = "https://image.tmdb.org/t/p/w342";
const STORE = "sg-v1";
const AVATARS = ["#ff4d4d", "#5b8cff", "#2fd6c5", "#b48cff", "#ff9a3d", "#ffd84a"];
const app = document.getElementById("app");
const sheet = document.getElementById("detail");
const THIS_YEAR = new Date().getFullYear();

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
const priceShort = s => s.free ? "Free" : s.from ? "from " + money(s.from) : "price to check";
const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const avatar = (p, small) => `<span class="av${small ? " sm" : ""}" style="--c:${AVATARS[p.colour % AVATARS.length]}" aria-hidden="true">${esc(p.name[0] || "?")}</span>`;
const monthName = offset => new Date(new Date().getFullYear(), new Date().getMonth() + offset, 1).toLocaleString("en-AU", {month: "long"});
const typed = t => type === "all" || t.t === type;
const groupName = () => S.profiles.length === 2 ? "both of you" : `all ${S.profiles.length} of you`;
const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const dec = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))));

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
    app.innerHTML = `<p class="none">The catalogue didn't load. Check your connection and reload the page.</p>`;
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
  if (pendingShare) return importScreen();
  const p = me();
  if (!p) return who();
  if (!p.setup) return setup();
  home();
}

/* ---------- a shared profile arrives ---------- */
function importScreen() {
  const x = pendingShare;
  const ok = x && x.v === 1 && typeof x.n === "string" && Array.isArray(x.g);
  if (!ok) { pendingShare = null; return route(); }
  const listed = (x.l || []).filter(k => DATA.byKey.has(k)).length;
  app.innerHTML = `<section class="gate">
    <h1><em>${esc(x.n)}</em> shared their picks</h1>
    <p class="lede">${listed} title${listed === 1 ? "" : "s"} on their list, and ${x.g.length} favourite genre${x.g.length === 1 ? "" : "s"}${x.g.length ? `: ${esc(x.g.map(g => DATA.genres[g]).filter(Boolean).join(", "))}` : ""}.
      Add them to this phone and switch on <strong>Together</strong> to see which service suits you both.</p>
    <div class="actions"><button class="primary" type="button" id="yes">Add ${esc(x.n)}</button><button class="ghost" type="button" id="no">No thanks</button></div>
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
  app.innerHTML = `<section class="gate">
    <h1>Who's <em>watching?</em></h1>
    ${S.profiles.length ? `<div class="people">${S.profiles.map(p =>
      `<button class="person" type="button" data-id="${p.id}">${avatar(p)}<span>${esc(p.name)}</span>${p.shared ? `<small>shared with you</small>` : ""}</button>`).join("")}</div>` : ""}
    <form id="add">
      <label for="name">${S.profiles.length ? "Add someone else" : "Start with your first name"}</label>
      <div class="addrow"><input class="field" id="name" maxlength="20" placeholder="First name" autocomplete="given-name" required>
      <button class="primary" type="submit">Add</button></div>
    </form>
    <p class="muted">No password or sign-up. Profiles stay on this phone or computer, and you can send yours to someone else's phone with a link.</p>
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
  const chip = (attr, val, on, label) => `<button class="chip" type="button" ${attr}="${val}" aria-pressed="${on}">${esc(label)}</button>`;
  app.innerHTML = `<section class="gate">
    <h1>What do you <em>like,</em> ${esc(p.name)}?</h1>
    <div><p class="step">Genres you enjoy <span class="muted">· pick as many as you want</span></p>
    <div class="chips" id="genres">${DATA.genres.map((g, i) => chip("data-g", i, p.genres.includes(i), g)).join("")}</div></div>
    <div><p class="step">Already paying for any? <span class="muted">· we'll suggest what to add, not what you have</span></p>
    <div class="chips" id="owned">${DATA.paid.map(s => chip("data-s", s.id, p.owned.includes(s.id), s.name)).join("")}</div></div>
    <div class="actions">
      <button class="primary" type="button" id="go">Show me what's on</button>
      <button class="ghost" type="button" id="switch">Switch person</button>
      <button class="ghost" type="button" id="remove">Remove this profile</button>
    </div>
  </section>`;
  const toggle = (arr, v) => arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];
  app.querySelector("#genres").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    p.genres = toggle(p.genres, Number(b.dataset.g)); b.setAttribute("aria-pressed", p.genres.includes(Number(b.dataset.g))); save();
  });
  app.querySelector("#owned").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    p.owned = toggle(p.owned, b.dataset.s); b.setAttribute("aria-pressed", p.owned.includes(b.dataset.s)); save();
  });
  app.querySelector("#go").onclick = () => { p.setup = true; save(); route(); };
  app.querySelector("#switch").onclick = () => { S.current = null; save(); route(); };
  const rm = app.querySelector("#remove");
  rm.onclick = () => {
    if (rm.dataset.armed) { S.profiles = S.profiles.filter(x => x !== p); S.current = null; if (S.profiles.length < 2) S.together = false; save(); route(); }
    else { rm.dataset.armed = 1; rm.textContent = "Tap again to remove"; }
  };
}

/* ---------- scoring ---------- */
// The viewing context: one person, or everyone on this phone when Together is on.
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
  const per = DATA.services.map(s => ({s, owned: c.owned.has(s.id), match: [], good: 0, listed: 0}));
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
        if ((DATA.sample || t.r >= 7) && earns) r.good++;
      }
    }
  }
  for (const r of per) r.match = r.match.sort((a, b) => b[0] - a[0]).map(x => x[1]);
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
function card(t, showServices) {
  const k = key(t), c = DATA.svc[t.s[0]]?.color || "#93a0bd", p = me();
  const flag = p.list.includes(k) ? `<span class="badge" title="On your list">✓</span>`
    : p.seen.includes(k) ? `<span class="badge seen" title="Seen">Seen</span>` : "";
  return `<button class="card" type="button" data-k="${k}">
    <span class="poster" style="--c:${c}">${t.p ? `<img loading="lazy" src="${IMG}${t.p}" alt="">` : `<span class="ph">${esc(t.n)}</span>`}${flag}</span>
    <span class="cn">${esc(t.n)}</span>
    <span class="cm">${[t.t === "m" ? "Film" : "Series", t.y, t.r ? "★ " + t.r.toFixed(1) : ""].filter(Boolean).join(" · ")}</span>
    ${showServices ? `<span class="dots">${t.s.map(id => DATA.svc[id]).filter(Boolean).slice(0, 3).map(s => `<span class="dot" style="--c:${s.color}">${esc(s.name)}</span>`).join("")}${t.s.length > 3 ? `<span class="dot more">+${t.s.length - 3}</span>` : ""}</span>` : ""}
  </button>`;
}

/* ---------- home ---------- */
function home() {
  const p = me();
  app.innerHTML = `
    <div class="top"><span class="brand"><i></i>Australia · ${DATA.sample ? "sample" : "updated " + esc(new Date(DATA.updated).toLocaleDateString("en-AU", {day: "numeric", month: "short"}))}</span>
      <span class="topr">${S.profiles.length > 1 ? `<button class="ghost tog" type="button" id="together" aria-pressed="${!!S.together}">Together</button>` : ""}
      <button class="ghost who" type="button" id="me">${avatar(p, true)}<span>${esc(p.name)}</span></button></span></div>
    <section class="hero">
      <h1>Which one <em>this month?</em></h1>
      <p class="verdict" id="verdict" aria-live="polite"></p>
      <div class="plan" id="plan"></div>
      <nav class="tiles" id="tiles" aria-label="Paid services, best match first"></nav>
      <h3 class="sub">Free to watch, no subscription</h3>
      <nav class="tiles free" id="free-tiles" aria-label="Free services"></nav>
      <p class="muted small" id="basis"></p>
    </section>
    ${DATA.sample ? `<p class="banner"><strong>Sample data.</strong> The full Australian catalogue appears here once the data feed is switched on.</p>` : ""}
    <div class="tools">
      <input class="field" type="search" id="q" placeholder="Search ${DATA.titles.length.toLocaleString("en-AU")} shows and films" aria-label="Search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search">
      <div class="pills" role="group" aria-label="Type">
        <button class="pill" type="button" data-t="all">All</button><button class="pill" type="button" data-t="m">Films</button><button class="pill" type="button" data-t="s">Series</button>
      </div>
    </div>
    <div id="content"></div>
    <footer>
      <p>Prices are per month in AUD, checked December 2026, and change often. Check the service before you subscribe.</p>
      <p>Covers the most popular and the all-time biggest titles on each service, not every title. Data from <a href="https://www.themoviedb.org/" rel="noopener">TMDB</a>; streaming availability from JustWatch. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
    </footer>`;
  app.querySelector("#me").onclick = profileSheet;
  app.querySelector("#together")?.addEventListener("click", () => { S.together = !S.together; save(); expanded = null; home(); });
  const qEl = app.querySelector("#q");
  qEl.value = q;
  qEl.addEventListener("input", () => { q = qEl.value; draw(); });
  qEl.addEventListener("keydown", e => { if (e.key === "Enter") qEl.blur(); });
  app.querySelector(".pills").addEventListener("click", e => {
    const b = e.target.closest(".pill"); if (!b) return;
    type = b.dataset.t; expanded = null; draw();
  });
  app.querySelector("#content").addEventListener("click", e => {
    const b = e.target.closest(".card"); if (b) return openDetail(b.dataset.k);
    const all = e.target.closest("[data-all]");
    if (all) { expanded = all.dataset.all; shown = 60; draw(); app.querySelector(".tools").scrollIntoView(); return; }
    if (e.target.closest("#back")) { const id = expanded; expanded = null; draw(); document.getElementById(id)?.scrollIntoView(); return; }
    if (e.target.closest("#more")) { shown += 60; draw(); }
  });
  draw();
}

function draw() {
  const {c, per, toAdd, have, free, picks} = stats();
  const together = c.ps.length > 1;
  const who = together ? groupName() : "you";
  app.querySelectorAll(".pill").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === type));
  const word = DATA.sample ? "titles" : "great titles";
  const inGenres = c.genres.size ? (together ? "in your combined genres" : "in your genres") : "overall";
  const months = plan(c);
  const top = months[0] ? toAdd.find(r => r.s === months[0].s) : toAdd[0];
  const bestFree = [...free].sort((a, b) => b.good - a.good)[0];
  let line = !top ? "You already have every paid service ticked." :
    top.listed ? `Best for ${who}: ${top.s.name}. It has ${top.listed} of the ${c.list.size} on ${together ? "your lists" : "your list"} you can't already watch, plus ${top.good} ${word} ${inGenres}.`
    : top.good ? `Best for ${who}: ${top.s.name}, with ${top.good} ${word} ${inGenres} you can't already watch${top.s.from ? `, from ${money(top.s.from)} a month` : ""}.`
    : "Nothing matches yet. Try adding more genres.";
  if (bestFree?.good) line += ` Free meanwhile: ${bestFree.s.name} has ${bestFree.good}.`;
  app.querySelector("#verdict").textContent = line;

  const total = months.reduce((a, m) => a + (m.s.from || 0), 0);
  app.querySelector("#plan").innerHTML = months.length ? `<p class="step">A plan for ${who}: one service at a time, then switch</p><ol>${months.map((m, i) =>
    `<li style="--c:${m.s.color}"><span class="when">${i === 0 ? "This month" : monthName(i)}</span><b>${esc(m.s.name)}</b>
      <span>${m.listed ? `${m.listed} from your list · ` : ""}${m.more} more great title${m.more === 1 ? "" : "s"}</span>
      <small>${m.s.from ? money(m.s.from) + " a month" : "price to check"}</small></li>`).join("")}</ol>
      <p class="muted small">${total ? money(total) : "?"} over ${months.length} month${months.length > 1 ? "s" : ""} on the cheapest plans. Each month counts only what the months before didn't cover.</p>` : "";

  const tile = (r, lead) => `<a class="tile${lead ? " lead" : ""}" href="#${r.s.id}" style="--c:${r.s.color}">
      <span class="count">${r.good}</span><b>${esc(r.s.name)}</b>
      <small>${r.owned ? "✓ You have it" : (r.listed ? `${r.listed} on list · ` : "") + priceShort(r.s)}</small></a>`;
  app.querySelector("#tiles").innerHTML = [...toAdd, ...have].map(r => tile(r, r === top && (r.good || r.listed))).join("");
  app.querySelector("#free-tiles").innerHTML = free.map(r => tile(r, false)).join("");
  app.querySelector("#basis").textContent = DATA.sample ? "The number is how many listed titles match your genres."
    : "The number is titles rated 7 or higher in your genres. A service gets no credit for anything you can already watch free or on a service you have.";

  const content = app.querySelector("#content"), ql = norm(q);
  if (ql) {
    const hits = DATA.titles.filter(t => typed(t) && norm(t.n).includes(ql)).slice(0, 60);
    content.innerHTML = hits.length ? `<div class="results">${hits.map(t => card(t, true)).join("")}</div>`
      : `<p class="none">Nothing on these services matches “${esc(q.trim())}”. <a href="https://www.justwatch.com/au/search?q=${encodeURIComponent(q.trim())}" rel="noopener">Look it up on JustWatch</a> to see if it is anywhere else.</p>`;
    return;
  }
  const slabPrice = r => r.s.free ? `<small>cost</small><b>Free</b>` : r.owned ? `<small>you</small><b>Have it</b>` : r.s.from ? `<small>from</small><b>${money(r.s.from)}</b>` : `<small>price</small><b>?</b>`;
  if (expanded) {
    const r = per.find(x => x.s.id === expanded);
    if (r) {
      content.innerHTML = `<article class="ch" style="--c:${r.s.color}">
        <div class="slab"><h2><span class="no">${r.match.length} ${inGenres.toUpperCase()} · BEST FIRST</span>${esc(r.s.name)}</h2><div class="from">${slabPrice(r)}</div></div>
        <div class="meta"><div class="actions"><button class="ghost" type="button" id="back">← Back to everything</button></div></div>
        <div class="results pad">${r.match.slice(0, shown).map(t => card(t, false)).join("")}</div>
        ${r.match.length > shown ? `<div class="meta endpad"><button class="primary" type="button" id="more">Show more (${r.match.length - shown} left)</button></div>` : ""}
      </article>`;
      return;
    }
    expanded = null;
  }
  const notGone = t => typed(t) && !c.gone.has(key(t));
  const feature = (label, title, list, sub) => {
    const items = list.filter(notGone).slice(0, 40);
    return items.length ? `<section class="feat"><h2><span class="no">${label}</span>${title}</h2>${sub ? `<p class="muted small">${sub}</p>` : ""}
      <div class="rail">${items.map(t => card(t, true)).join("")}</div></section>` : "";
  };
  const lists = c.ps.flatMap(p => p.list).filter((k, i, a) => a.indexOf(k) === i).map(k => DATA.byKey.get(k)).filter(Boolean);
  content.innerHTML =
      (lists.length ? feature(together ? "SAVED BY " + groupName().toUpperCase() : "SAVED", together ? "Our list" : "My list", lists) : "")
    + feature(together ? "FOR " + groupName().toUpperCase() : "FOR YOU", "Top picks", picks, c.genres.size ? "Best rated in your genres, across every service" : "Pick genres to tailor this")
    + feature("ACROSS AUSTRALIA", "Trending now", DATA.titles)
    + feature(`${THIS_YEAR - 1}–${String(THIS_YEAR).slice(2)}`, "New releases", DATA.newReleases)
    + (type !== "m" ? feature("ALL-TIME", "The big series", DATA.bigSeries) : "")
    + (type !== "s" ? feature("ALL-TIME", "Blockbuster films", DATA.blockbusters) : "")
    + `<h2 class="divider">Service by service</h2>`
    + [...toAdd, ...have, ...free].map((r, n) => `<article class="ch" id="${r.s.id}" style="--c:${r.s.color}">
      <div class="slab"><h2><span class="no">${r.s.free ? "FREE TO WATCH" : r.owned ? "YOU HAVE THIS" : `NO. ${n + 1} TO ADD`}</span>${esc(r.s.name)}</h2><div class="from">${slabPrice(r)}</div></div>
      <div class="meta"><p><strong>${r.match.length}</strong> ${r.match.length === 1 ? "match" : "matches"} ${inGenres}${DATA.sample ? "" : `, <strong>${r.good}</strong> great ones you can't watch elsewhere`}</p>
        <p class="tiers">${esc(r.s.tiers)}</p></div>
      ${r.match.length ? `<div class="rail">${r.match.slice(0, 30).map(t => card(t, false)).join("")}${r.match.length > 30 ? `<button class="seeall" type="button" data-all="${r.s.id}"><b>${r.match.length - 30}</b>more</button>` : ""}</div>
        <div class="meta endpad"><button class="ghost" type="button" data-all="${r.s.id}">See all ${r.match.length} on ${esc(r.s.name)}</button></div>` : `<p class="empty">Nothing here in your genres.</p>`}
    </article>`).join("");
}

/* ---------- title details ---------- */
function openDetail(k) {
  const t = DATA.byKey.get(k); if (!t) return;
  const p = me(), c = DATA.svc[t.s[0]]?.color || "#93a0bd";
  const others = S.profiles.filter(x => x !== p && x.list.includes(k)).map(x => x.name);
  const paint = () => {
    const on = p.list.includes(k), seen = p.seen.includes(k), hidden = p.hidden.includes(k);
    sheet.innerHTML = `<div class="sheet">
      <button class="x" type="button" aria-label="Close">×</button>
      <span class="poster" style="--c:${c}">${t.p ? `<img src="${IMG}${t.p}" alt="">` : `<span class="ph">${esc(t.n)}</span>`}</span>
      <div class="body">
        <h2>${esc(t.n)}</h2>
        <p class="muted">${[t.t === "m" ? "Film" : "Series", t.y, t.r ? "★ " + t.r.toFixed(1) : "", t.g.map(g => DATA.genres[g]).join(", ")].filter(Boolean).join(" · ")}</p>
        ${others.length ? `<p class="also">Also on ${esc(others.join(" and "))}'s list</p>` : ""}
        ${t.o ? `<p>${esc(t.o)}</p>` : ""}
        <div class="on">${t.s.map(id => DATA.svc[id]).filter(Boolean).map(s =>
          `<span style="--c:${s.color}">${esc(s.name)}<small>${s.free ? "Free" : p.owned.includes(s.id) ? "You have it" : s.from ? "from " + money(s.from) + " a month" : "price to check"}</small></span>`).join("")}</div>
        <div class="actions">
          <button class="${on ? "ghost" : "primary"}" type="button" data-do="list">${on ? "✓ On my list" : "+ My list"}</button>
          <button class="ghost" type="button" data-do="seen" aria-pressed="${seen}">${seen ? "✓ Seen it" : "Seen it"}</button>
          <button class="ghost" type="button" data-do="hidden" aria-pressed="${hidden}">${hidden ? "✓ Not for me" : "Not for me"}</button>
        </div>
        <a class="link" href="https://www.themoviedb.org/${t.t === "m" ? "movie" : "tv"}/${t.i}/watch?locale=AU" rel="noopener">Trailer and full details on TMDB ↗</a>
      </div></div>`;
    sheet.querySelector(".x").onclick = () => sheet.close();
    sheet.querySelector(".actions").onclick = e => {
      const b = e.target.closest("[data-do]"); if (!b) return;
      const f = b.dataset.do, was = p[f].includes(k);
      p[f] = was ? p[f].filter(x => x !== k) : [...p[f], k];
      if (!was && f !== "list") p.list = p.list.filter(x => x !== k);           // seen or not-for-me leaves the list
      if (!was && f === "list") { p.seen = p.seen.filter(x => x !== k); p.hidden = p.hidden.filter(x => x !== k); }
      if (!was && f === "seen") p.hidden = p.hidden.filter(x => x !== k);
      if (!was && f === "hidden") p.seen = p.seen.filter(x => x !== k);
      save(); paint(); draw();
    };
  };
  paint();
  sheet.showModal();
}

/* ---------- profile sheet ---------- */
function profileSheet() {
  const p = me();
  const link = () => `${location.origin}${location.pathname}#share=${enc({v: 1, id: p.id, n: p.name, g: p.genres, o: p.owned, l: p.list})}`;
  sheet.innerHTML = `<div class="sheet one">
    <button class="x" type="button" aria-label="Close">×</button>
    <div class="body">
      <h2>${avatar(p, true)} ${esc(p.name)}</h2>
      <p class="muted">${p.genres.length} genres · ${p.list.length} on your list · ${p.seen.length} seen · ${p.hidden.length} not for you</p>
      <div class="block"><p class="step">Decide together</p>
        <p>Send your picks to your partner's phone. When they open the link and add you, they can switch on <strong>Together</strong> to plan for both of you. Send it again after you change your list.</p>
        <div class="actions"><button class="primary" type="button" id="share">Send my picks</button></div>
        <p class="muted small" id="shared" aria-live="polite"></p></div>
      <div class="actions">
        <button class="ghost" type="button" id="edit">Genres and services</button>
        <button class="ghost" type="button" id="switch">Switch person</button>
        ${p.seen.length || p.hidden.length ? `<button class="ghost" type="button" id="reset">Bring back seen and hidden</button>` : ""}
      </div>
    </div></div>`;
  sheet.querySelector(".x").onclick = () => sheet.close();
  sheet.querySelector("#edit").onclick = () => { sheet.close(); p.setup = false; save(); route(); };
  sheet.querySelector("#switch").onclick = () => { sheet.close(); S.current = null; save(); route(); };
  sheet.querySelector("#reset")?.addEventListener("click", () => { p.seen = []; p.hidden = []; save(); sheet.close(); draw(); });
  sheet.querySelector("#share").onclick = async () => {
    const url = link(), note = sheet.querySelector("#shared");
    try {
      if (navigator.share) { await navigator.share({title: "Which one this month?", text: `${p.name}'s streaming picks`, url}); note.textContent = "Sent."; return; }
    } catch (e) { if (e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); note.textContent = "Link copied. Paste it into a message to your partner."; }
    catch (e) { note.innerHTML = `Copy this link: <input class="field" readonly value="${esc(url)}" onclick="this.select()">`; }
  };
  sheet.showModal();
}
sheet.addEventListener("click", e => { if (e.target === sheet) sheet.close(); });

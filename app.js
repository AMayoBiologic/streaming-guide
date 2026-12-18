// Which one this month? Profiles and picks live in this browser only (localStorage).
const IMG = "https://image.tmdb.org/t/p/w342";
const STORE = "sg-v1";
const AVATARS = ["#ff4d4d", "#5b8cff", "#2fd6c5", "#b48cff", "#ff9a3d", "#ffd84a"];
const app = document.getElementById("app");
const detail = document.getElementById("detail");

let DATA, S = load(), q = "", type = "all", expanded = null, shown = 60;

function load() {
  try { const s = JSON.parse(localStorage.getItem(STORE)); if (s && Array.isArray(s.profiles)) return s; } catch (e) {}
  return {profiles: [], current: null};
}
function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} }
const me = () => S.profiles.find(p => p.id === S.current);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const key = t => t.t + t.i;
const money = n => "$" + n.toFixed(2).replace(/\.00$/, "");
const priceShort = s => s.free ? "Free" : s.from ? "from " + money(s.from) : "price to check";
const avatar = (p, small) => `<span class="av${small ? " sm" : ""}" style="--c:${AVATARS[p.colour % AVATARS.length]}" aria-hidden="true">${esc(p.name[0] || "?")}</span>`;

init();
async function init() {
  try {
    DATA = await (await fetch("data/catalogue.json", {cache: "no-cache"})).json();
  } catch (e) {
    app.innerHTML = `<p class="none">The catalogue didn't load. Check your connection and reload the page.</p>`;
    return;
  }
  DATA.byKey = new Map(DATA.titles.map(t => [key(t), t]));
  DATA.svc = Object.fromEntries(DATA.services.map(s => [s.id, s]));
  for (const t of DATA.titles) t.free = t.s.some(id => DATA.svc[id]?.free);
  const byVotes = [...DATA.titles].sort((a, b) => b.v - a.v);
  DATA.bigSeries = byVotes.filter(t => t.t === "s");
  DATA.blockbusters = byVotes.filter(t => t.t === "m");
  route();
}
function route() {
  window.scrollTo(0, 0);
  const p = me();
  if (!p) return who();
  if (!p.setup) return setup();
  home();
}

/* ---------- who's watching ---------- */
function who() {
  app.innerHTML = `<section class="gate">
    <h1>Who's <em>watching?</em></h1>
    ${S.profiles.length ? `<div class="people">${S.profiles.map(p =>
      `<button class="person" type="button" data-id="${p.id}">${avatar(p)}<span>${esc(p.name)}</span></button>`).join("")}</div>` : ""}
    <form id="add">
      <label for="name">${S.profiles.length ? "Add someone else" : "Start with your first name"}</label>
      <div class="addrow"><input class="field" id="name" maxlength="20" placeholder="First name" autocomplete="off" required>
      <button class="primary" type="submit">Add</button></div>
    </form>
    <p class="muted">No password or sign-up. Your profile stays on this phone or computer.</p>
  </section>`;
  app.querySelector(".people")?.addEventListener("click", e => {
    const b = e.target.closest(".person"); if (!b) return;
    S.current = b.dataset.id; save(); route();
  });
  app.querySelector("#add").addEventListener("submit", e => {
    e.preventDefault();
    const name = app.querySelector("#name").value.trim(); if (!name) return;
    const p = {id: "p" + Date.now().toString(36), name, colour: S.profiles.length, genres: [], list: [], setup: false};
    S.profiles.push(p); S.current = p.id; save(); route();
  });
}

/* ---------- genres ---------- */
function setup() {
  const p = me();
  app.innerHTML = `<section class="gate">
    <h1>What do you <em>like,</em> ${esc(p.name)}?</h1>
    <p class="muted">Pick as many as you want. You can change them any time.</p>
    <div class="chips" role="group" aria-label="Genres">${DATA.genres.map((g, i) =>
      `<button class="chip" type="button" data-g="${i}" aria-pressed="${p.genres.includes(i)}">${esc(g)}</button>`).join("")}</div>
    <div class="actions">
      <button class="primary" type="button" id="go">Show me what's on</button>
      <button class="ghost" type="button" id="switch">Switch person</button>
      <button class="ghost" type="button" id="remove">Remove this profile</button>
    </div>
  </section>`;
  app.querySelector(".chips").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    const g = Number(b.dataset.g), on = !p.genres.includes(g);
    p.genres = on ? [...p.genres, g] : p.genres.filter(x => x !== g);
    b.setAttribute("aria-pressed", on); save();
  });
  app.querySelector("#go").onclick = () => { p.setup = true; save(); route(); };
  app.querySelector("#switch").onclick = () => { S.current = null; save(); route(); };
  const rm = app.querySelector("#remove");
  rm.onclick = () => {
    if (rm.dataset.armed) { S.profiles = S.profiles.filter(x => x !== p); S.current = null; save(); route(); }
    else { rm.dataset.armed = 1; rm.textContent = "Tap again to remove"; }
  };
}

/* ---------- home ---------- */
function stats() {
  const p = me(), likes = new Set(p.genres), list = new Set(p.list);
  const per = DATA.services.map(s => ({s, match: [], good: 0, listed: 0}));
  const idx = Object.fromEntries(per.map(r => [r.s.id, r]));
  for (const t of DATA.titles) {
    const inList = list.has(key(t));
    const m = likes.size ? t.g.filter(g => likes.has(g)).length : 1;
    const typed = type === "all" || t.t === type;
    for (const sid of t.s) {
      const r = idx[sid]; if (!r) continue;
      if (inList) r.listed++;
      if (m && typed) {
        r.match.push([Math.min(m, 2) * 1.2 + (t.r || 6) * 0.7 + Math.log10(t.v + 10) * 0.9 + Math.log10(t.pop + 1) * 0.6, t]);
        if ((DATA.sample || t.r >= 7) && (r.s.free || !t.free)) r.good++;
      }
    }
  }
  for (const r of per) r.match = r.match.sort((a, b) => b[0] - a[0]).map(x => x[1]);
  const rank = (a, b) => b.listed - a.listed || b.good - a.good;
  return [...per.filter(r => !r.s.free).sort(rank), ...per.filter(r => r.s.free).sort(rank)];
}

function card(t, showServices) {
  const k = key(t), c = DATA.svc[t.s[0]]?.color || "#93a0bd";
  return `<button class="card" type="button" data-k="${k}">
    <span class="poster" style="--c:${c}">${t.p ? `<img loading="lazy" src="${IMG}${t.p}" alt="">` : `<span class="ph">${esc(t.n)}</span>`}
      ${me().list.includes(k) ? `<span class="badge" title="On your list">✓</span>` : ""}</span>
    <span class="cn">${esc(t.n)}</span>
    <span class="cm">${[t.t === "m" ? "Film" : "Series", t.y, t.r ? "★ " + t.r.toFixed(1) : ""].filter(Boolean).join(" · ")}</span>
    ${showServices ? `<span class="dots">${t.s.map(id => DATA.svc[id]).filter(Boolean).map(s => `<span class="dot" style="--c:${s.color}">${esc(s.name)}</span>`).join("")}</span>` : ""}
  </button>`;
}

function home() {
  const p = me();
  app.innerHTML = `
    <div class="top"><span class="brand"><i></i>Australia · ${DATA.sample ? "sample" : "updated " + esc(DATA.updated)}</span>
      <button class="ghost" type="button" id="switch">${avatar(p, true)}${esc(p.name)}</button></div>
    <section class="hero">
      <h1>Which one <em>this month?</em></h1>
      <p class="verdict" id="verdict" aria-live="polite"></p>
      <nav class="tiles" id="tiles" aria-label="Paid services, best match first"></nav>
      <h3 class="sub">Free to watch, no subscription</h3>
      <nav class="tiles free" id="free-tiles" aria-label="Free services"></nav>
      <p class="muted" id="basis"></p>
    </section>
    ${DATA.sample ? `<p class="banner"><strong>Sample data.</strong> This is a short list of December highlights. The full Australian catalogue appears here once the data feed is switched on.</p>` : ""}
    <div class="tools">
      <input class="field" type="search" id="q" placeholder="Search every service for a show or film" aria-label="Search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search">
      <div class="pills" role="group" aria-label="Type">
        <button class="pill" type="button" data-t="all">All</button><button class="pill" type="button" data-t="m">Films</button><button class="pill" type="button" data-t="s">Series</button>
      </div>
      <button class="ghost" type="button" id="genres">My genres</button>
    </div>
    <div id="content"></div>
    <footer>
      <p>Prices are per month in AUD, checked December 2026, and change often. Check the service before you subscribe.</p>
      <p>Counts cover the most popular titles on each service, not every title. This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability data comes from JustWatch.</p>
    </footer>`;
  app.querySelector("#switch").onclick = () => { S.current = null; save(); route(); };
  app.querySelector("#genres").onclick = () => { p.setup = false; save(); route(); };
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
    if (all) { expanded = all.dataset.all; shown = 60; draw(); app.querySelector("#content").scrollIntoView(); return; }
    if (e.target.closest("#back")) { const id = expanded; expanded = null; draw(); document.getElementById(id)?.scrollIntoView(); return; }
    if (e.target.closest("#more")) { shown += 60; draw(); }
  });
  draw();
}

function draw() {
  const p = me(), per = stats(), top = per[0];
  const paid = per.filter(r => !r.s.free), free = per.filter(r => r.s.free);
  app.querySelectorAll(".pill").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === type));
  const word = DATA.sample ? "titles" : "well-rated titles";
  const price = s => s.from ? `, from ${money(s.from)} a month` : "";
  const bestFree = [...free].sort((a, b) => b.good - a.good)[0];
  const inGenres = p.genres.length ? "in your genres" : "overall";
  app.querySelector("#verdict").textContent =
    top.listed ? `${top.s.name} has ${top.listed} of the ${p.list.length} on your list, and ${top.good} ${word} ${inGenres}${price(top.s)}.`
    : top.good ? `${top.s.name} has the most for you: ${top.good} ${word} ${inGenres}${price(top.s)}.`
    : "Nothing matches yet. Try adding more genres.";
  if (bestFree?.good) app.querySelector("#verdict").textContent += ` Free meanwhile: ${bestFree.s.name} has ${bestFree.good}.`;
  app.querySelector("#basis").textContent = DATA.sample ? "The number is how many listed titles match your genres."
    : "The number is how many titles rated 7 or higher match your genres. Titles on your list count first, and paid services don't get credit for anything you can watch free.";
  const tile = (r, lead) => `<a class="tile${lead ? " lead" : ""}" href="#${r.s.id}" style="--c:${r.s.color}">
      <span class="count">${r.good}</span><b>${esc(r.s.name)}</b>
      <small>${r.listed ? `✓ ${r.listed} on your list · ` : ""}${priceShort(r.s)}</small></a>`;
  app.querySelector("#tiles").innerHTML = paid.map((r, i) => tile(r, i === 0 && (r.good || r.listed))).join("");
  app.querySelector("#free-tiles").innerHTML = free.map(r => tile(r, false)).join("");

  const content = app.querySelector("#content"), ql = q.trim().toLowerCase();
  if (ql) {
    const hits = DATA.titles.filter(t => (type === "all" || t.t === type) && t.n.toLowerCase().includes(ql)).slice(0, 60);
    content.innerHTML = hits.length ? `<div class="results">${hits.map(t => card(t, true)).join("")}</div>`
      : `<p class="none">Nothing on these services matches “${esc(q.trim())}”. <a href="https://www.justwatch.com/au/search?q=${encodeURIComponent(q.trim())}" rel="noopener">Look it up on JustWatch</a> to see if it is anywhere else.</p>`;
    return;
  }
  if (expanded) {
    const r = per.find(x => x.s.id === expanded);
    if (r) {
      content.innerHTML = `<article class="ch" style="--c:${r.s.color}">
        <div class="slab"><h2><span class="no">${r.match.length} IN YOUR GENRES · BEST FIRST</span>${esc(r.s.name)}</h2>
          <div class="from">${r.s.free ? `<small>cost</small><b>Free</b>` : r.s.from ? `<small>from</small><b>${money(r.s.from)}</b>` : `<small>price</small><b>?</b>`}</div></div>
        <div class="meta"><div class="actions"><button class="ghost" type="button" id="back">← Back to all services</button></div></div>
        <div class="results pad">${r.match.slice(0, shown).map(t => card(t, false)).join("")}</div>
        ${r.match.length > shown ? `<div class="meta endpad"><button class="primary" type="button" id="more">Show more (${r.match.length - shown} left)</button></div>` : ""}
      </article>`;
      return;
    }
    expanded = null;
  }
  const mine = p.list.map(k => DATA.byKey.get(k)).filter(Boolean);
  const feature = (label, title, list) => list.length ? `<section class="feat"><h2><span class="no">${label}</span>${title}</h2>
      <div class="rail">${list.slice(0, 40).map(t => card(t, true)).join("")}</div></section>` : "";
  content.innerHTML = feature("STREAMING IN AUSTRALIA", "Trending now", DATA.titles.filter(t => type === "all" || t.t === type))
    + (type !== "m" ? feature("ALL-TIME", "The big series", DATA.bigSeries) : "")
    + (type !== "s" ? feature("ALL-TIME", "Blockbuster films", DATA.blockbusters) : "")
    + (mine.length ? `<article class="ch" style="--c:var(--gold)">
      <div class="slab"><h2><span class="no">YOUR PICKS</span>My list</h2><div class="from"><small>titles</small><b>${mine.length}</b></div></div>
      <div class="rail">${mine.map(t => card(t, true)).join("")}</div></article>` : "")
    + per.map((r, n) => `<article class="ch" id="${r.s.id}" style="--c:${r.s.color}">
      <div class="slab"><h2><span class="no">${r.s.free ? "FREE TO WATCH" : `NO. ${n + 1} FOR YOU`}</span>${esc(r.s.name)}</h2>
        <div class="from">${r.s.free ? `<small>cost</small><b>Free</b>` : r.s.from ? `<small>from</small><b>${money(r.s.from)}</b>` : `<small>price</small><b>?</b>`}</div></div>
      <div class="meta"><p><strong>${r.match.length}</strong> ${r.match.length === 1 ? "match" : "matches"} ${inGenres}${DATA.sample ? "" : `, <strong>${r.good}</strong> rated 7 or higher`}</p>
        <p class="tiers">${esc(r.s.tiers)}</p></div>
      ${r.match.length ? `<div class="rail">${r.match.slice(0, 30).map(t => card(t, false)).join("")}${r.match.length > 30 ? `<button class="seeall" type="button" data-all="${r.s.id}"><b>${r.match.length - 30}</b>more</button>` : ""}</div>
        <div class="meta endpad"><button class="ghost" type="button" data-all="${r.s.id}">See all ${r.match.length} on ${esc(r.s.name)}</button></div>` : `<p class="empty">Nothing here in your genres.</p>`}
    </article>`).join("");
}

/* ---------- title details ---------- */
function openDetail(k) {
  const t = DATA.byKey.get(k); if (!t) return;
  const p = me(), c = DATA.svc[t.s[0]]?.color || "#93a0bd";
  const paint = () => {
    const on = p.list.includes(k);
    detail.innerHTML = `<div class="sheet">
      <button class="x" type="button" aria-label="Close">×</button>
      <span class="poster" style="--c:${c}">${t.p ? `<img src="${IMG}${t.p}" alt="">` : `<span class="ph">${esc(t.n)}</span>`}</span>
      <div class="body">
        <h2>${esc(t.n)}</h2>
        <p class="muted">${[t.t === "m" ? "Film" : "Series", t.y, t.r ? "★ " + t.r.toFixed(1) : "", t.g.map(g => DATA.genres[g]).join(", ")].filter(Boolean).join(" · ")}</p>
        ${t.o ? `<p>${esc(t.o)}</p>` : ""}
        <div class="on">${t.s.map(id => DATA.svc[id]).filter(Boolean).map(s =>
          `<span style="--c:${s.color}">${esc(s.name)}<small>${s.free ? "Free" : s.from ? "from " + money(s.from) + " a month" : "price to check"}</small></span>`).join("")}</div>
        <div class="actions"><button class="${on ? "ghost" : "primary"}" type="button" id="toggle">${on ? "Remove from my list" : "Add to my list"}</button></div>
      </div></div>`;
    detail.querySelector(".x").onclick = () => detail.close();
    detail.querySelector("#toggle").onclick = () => {
      p.list = on ? p.list.filter(x => x !== k) : [...p.list, k];
      save(); paint(); draw();
    };
  };
  paint();
  detail.showModal();
}
detail.addEventListener("click", e => { if (e.target === detail) detail.close(); });

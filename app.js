// Which one this month? — an Australian streaming guide with a watch log and a game layer.
// Everything personal lives in this browser (localStorage). "Send my picks" makes a #share= link
// that copies a profile (genres, services, list, watch log and ratings) to another phone.
// Game rules live in game.js and are derived from the log, so nothing here stores XP or badges.

/* ============================== constants ============================== */
const POSTER = "https://image.tmdb.org/t/p/w342";
const POSTER_SM = "https://image.tmdb.org/t/p/w185";
const BD = "https://image.tmdb.org/t/p/";
const STORE = "sg-v1";
const AVATARS = ["#ff4d4d", "#5b8cff", "#2fd6c5", "#b48cff", "#ff9a3d", "#ffd84a"];
const TIER_COL = ["#3a4256", "#d08a4e", "#c9d1de", "#ffd84a"];
const RATE_WORDS = ["", "Hated it", "Not for me", "It was fine", "Really good", "Loved it"];
const THIS_YEAR = new Date().getFullYear();
const TABS = [["home", "Discover", "home"], ["search", "Search", "search"], ["shelf", "My shows", "shelf"], ["spend", "Spend", "wallet"], ["trophies", "Progress", "trophy"]];

const I = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  shelf: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  star: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/>',
  film: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18M16 3v18M4 8h4M4 12h4M4 16h4M16 8h4M16 12h4M16 16h4"/>',
  tv: '<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M8 21h8M12 18v3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"/>',
  spark: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M6.3 17.7l2.8-2.8M14.9 9.1l2.8-2.8"/>',
  coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  upload: '<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>',
  wallet: '<path d="M4 7a2 2 0 0 1 2-2h11v4"/><path d="M4 7v11a2 2 0 0 0 2 2h14V9H6a2 2 0 0 1-2-2z"/><circle cx="16" cy="14.5" r="1.3"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  down: '<path d="M12 4v16M6 14l6 6 6-6"/>',
  flame: '<path d="M12 3c1 3.5 6 5.5 6 11a6 6 0 0 1-12 0c0-2.5 1.2-4.2 2.4-5.3.2 2.1 1.2 3.3 2.6 3.3 0-3.5-1.2-5.6 1-9z"/>',
  tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
  heart: '<path d="M12 20s-7.5-4.6-9.2-9.4A5 5 0 0 1 12 7a5 5 0 0 1 9.2 3.6C19.5 15.4 12 20 12 20z"/>',
  thumb: '<path d="M10 14v5a2 2 0 0 0 2 2l3-7V3H6.6a2 2 0 0 0-2 1.7L3.3 12a2 2 0 0 0 2 2zM15 3h4v11h-4"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<circle cx="9" cy="7.5" r="3.8"/><path d="M2 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5M16 3.8a3.8 3.8 0 0 1 0 7.4M18 14.8c2.4.6 4 2.6 4 6.2"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  play: '<path d="M7 4.5l12 7.5-12 7.5z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  undo: '<path d="M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  back: '<path d="m15 6-6 6 6 6"/>',
};
const icon = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ""}</svg>`;

/* ============================== state ============================== */
const app = document.getElementById("app");
const sheet = document.getElementById("detail");
const reward = document.getElementById("reward");
let DATA, S = load(), pendingShare = null, pendingTitle = null, badLink = false;
const V = {scrolls: {}, jumpTop: false, mood: null, tab: "home", q: "", type: "all", genre: null, svcs: [], hideSeen: true, shown: 60, person: null, order: "you",
  f: {src: "imdb", min: 0, era: "any", len: "any", lang: "any", cert: "any", avail: "any"}, shelf: "list", sort: "recent", expanded: null};

function load() {
  let s;
  try { s = JSON.parse(localStorage.getItem(STORE)); } catch (e) { try { localStorage.setItem(STORE + "-broken", localStorage.getItem(STORE)); } catch (e2) {} }
  if (!s || !Array.isArray(s.profiles)) s = {profiles: [], current: null, together: false};
  for (const p of s.profiles) migrate(p);
  return s;
}
function migrate(p) {
  for (const k of ["genres", "list", "hidden", "owned", "skip"]) p[k] ||= [];
  p.log ||= {};
  if (!Number.isInteger(p.colour)) p.colour = [...String(p.name || "")].reduce((a, ch) => a + ch.charCodeAt(0), 0);   // older or restored profiles
  p.price ||= {};
  p.yearly ||= {};
  p.renew ||= {};
  p.keep ||= {};
  p.ended ||= {};                                  // service id -> {d: cancelled on, until: paid up to}: recent rotation history                                   // service id -> the renewal date you chose to keep it through
  p.updSeen ||= [];                                // ids of updates already shown in the bell                                  // service id -> a billing date, from which the next renewal is stepped                                 // service id -> yearly amount, when paid yearly (p.price holds the monthly equivalent)
  p.subs ||= [];
  for (const id of p.owned) if (!p.subs.some(x => x.id === id && !x.b)) p.subs.push({id, a: GAME.today(), b: null});
  if (Array.isArray(p.seen)) {                     // v1 "Seen it" marks become unrated backlog entries
    for (const k of p.seen) p.log[k] ||= {s: "w", r: 0, d: GAME.today(), q: 1};
    delete p.seen;
  }
  return p;
}
// Turning a paid service on or off also keeps the subscription history the Spend tab charts.
function setOwned(p, id, on) {
  const open = p.subs.find(x => x.id === id && !x.b);
  if (on && !p.owned.includes(id)) {
    p.owned.push(id);
    const sameDay = p.subs.find(x => x.id === id && x.b === GAME.today());
    if (sameDay) sameDay.b = null; else if (!open) p.subs.push({id, a: GAME.today(), b: null});
    delete p.renew[id]; delete p.keep[id]; delete p.ended[id];          // a new subscription bills from today
    if (typeof C !== "undefined" && C?.months?.[0]?.s.id === id && !C.done) p.monthPick = {id, m: GAME.month(GAME.today()), d: GAME.today()};
  } else if (!on && p.owned.includes(id)) {
    const until = nextRenewal(p, id);                                    // cancelling keeps it until the paid period ends
    p.owned = p.owned.filter(x => x !== id);
    if (open) { if (open.a === GAME.today()) p.subs = p.subs.filter(x => x !== open); else open.b = GAME.today(); }
    p.ended[id] = {d: GAME.today(), until: until || GAME.today()};
    delete p.renew[id]; delete p.keep[id];
  }
}
let saveWarned = false;
function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { if (!saveWarned && document.getElementById("toasts")) { saveWarned = true; note("Couldn't save on this device", "Private browsing or a full phone can stop it"); } } }
const me = () => S.profiles.find(p => p.id === S.current);
const others = () => S.profiles.filter(p => p !== me());
const group = () => (S.together && S.profiles.length > 1) ? S.profiles : [me()];

/* ============================== helpers ============================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const key = t => t.t + t.i;
const money = n => "$" + n.toFixed(2).replace(/\.00$/, "");
const fmt = n => Math.round(n).toLocaleString("en-AU");
const plural = (n, w, ws) => `${fmt(n)} ${n === 1 ? w : (ws || w + "s")}`;
const nm = t => t._n ??= norm(t.n);
const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const squash = s => s.replace(/^(the|a|an) /, "").replace(/ /g, "");
// Does the squashed query (no spaces) appear in a name, starting at one of its words? "spiderman" finds Spider-Man,
// but "dune" doesn't find "inspired unemployed" (inspireD UNEmployed).
function sqIn(n, qs) {
  const sn = squash(n); let i = sn.indexOf(qs); if (i <= 0) return i === 0;
  const starts = new Set(); let at = 0;
  for (const w of n.replace(/^(the|a|an) /, "").split(" ")) { starts.add(at); at += w.length; }
  for (; i >= 0; i = sn.indexOf(qs, i + 1)) if (starts.has(i)) return true;
  return false;
}
// Common shorthand people type for big titles.
const ALIAS = {"lotr": "lord of the rings", "got": "game of thrones", "dr who": "doctor who", "the office us": "the office", "office us": "the office",
  "himym": "how i met your mother", "b99": "brooklyn nine nine", "tlou": "the last of us", "hotd": "house of the dragon", "mash": "m a s h",
  "gladiator 2": "gladiator ii", "fast and furious": "fast and the furious", "sw": "star wars", "bbt": "big bang theory", "tbbt": "the big bang theory"};
const avatar = (p, cls = "") => `<span class="av ${cls}" style="--c:${AVATARS[p.colour % AVATARS.length]}" aria-hidden="true">${esc(p.name[0] || "?")}</span>`;
const monthName = (offset = 0) => new Date(new Date().getFullYear(), new Date().getMonth() + offset, 1).toLocaleString("en-AU", {month: "long"});
const monthLabel = m => new Date(m + "-15").toLocaleString("en-AU", {month: "long", year: "numeric"});
const groupName = () => S.profiles.length === 2 ? "both of you" : `all ${S.profiles.length} of you`;
// Images fade in the first time only; a re-render shows ones already seen at once, so nothing flickers.
const SEEN_IMG = new Set();
window.imgIn = el => { el.classList.add("in"); SEEN_IMG.add(el.getAttribute("src")); };
const onl = src => SEEN_IMG.has(src) ? "" : ` onload="imgIn(this)"`;
const inC = (src, cls) => (cls + (SEEN_IMG.has(src) ? " in" : "")).trim();
const img = (src, cls = "", eager = false) => `<img ${eager ? "" : 'loading="lazy" '}decoding="async" class="${inC(src, cls)}" src="${src}" alt=""${onl(src)}>`;
const backdrop = (path, cls = "") => { const src = `${BD}w780${path}`; return `<img decoding="async" class="${inC(src, cls)}" src="${src}" srcset="${src} 780w, ${BD}w1280${path} 1280w" sizes="(max-width:900px) 260px, 60vw" alt=""${onl(src)}>`; };
const runtime = t => t.t === "m" ? (t.rt ? `${Math.floor(t.rt / 60)}h ${t.rt % 60}m`.replace(/^0h /, "") : "")
  : [t.ss ? plural(t.ss, "season") : "", t.ep ? plural(t.ep, "episode") : "", t.ss ? (t.en ? "Ended" : "Ongoing") : ""].filter(Boolean).join(" · ");
const stars = (r, cls = "") => `<span class="stars ${cls}" role="img" aria-label="Rated ${r} out of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= r ? "on" : ""}">${icon("star")}</i>`).join("")}</span>`;
function ring(pct, size = 44, stroke = 5, col = "var(--gold)") {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--s3)" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="${stroke}" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.max(0, Math.min(1, pct)))}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`;
}
function medal(b, size = 64) {
  const col = TIER_COL[b.tier], lit = b.tier > 0;
  return `<span class="medal${lit ? " lit" : ""}" style="--t:${col};width:${size}px;height:${size}px">
    ${ring(b.tier === 3 ? 1 : b.pct, size, 4, lit ? col : "var(--muted)")}
    <span class="mface">${icon(b.icon)}</span></span>`;
}
const greeting = () => { const h = new Date().getHours(); return h < 5 ? "Late night" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; };

/* share links: v2 carries the watch log as key.rating.state.season.day(base 36).backlog */
const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const dec = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))));
const DAY = d => Math.round(new Date(d + "T12:00:00").getTime() / 864e5);
const UNDAY = n => new Date(n * 864e5).toISOString().slice(0, 10);
function shareLink(p) {
  // Unrated "seen it" marks (Quick rate, imported history) travel as bare keys in sn, to keep the link short;
  // shows part-way through travel in full, since the plan won't drop a service mid-show.
  const quiet = e => e.q && !e.r && e.s !== "p";
  const w = Object.entries(p.log).filter(([, e]) => !quiet(e)).map(([k, e]) => [k, e.r || 0, e.s, e.se || 0, DAY(e.d).toString(36), e.q ? 1 : 0, e.ep || 0].join(".")).join(",");
  const sn = Object.entries(p.log).filter(([, e]) => quiet(e)).map(([k]) => k).join(",");
  return `${location.origin}${location.pathname}#share=${enc({v: 2, id: p.id, n: p.name, g: p.genres, o: p.owned, l: p.list, w, sn, hd: p.hidden, t: GAME.today(), k: p.kids ? 1 : 0,
    ...(p.monthPick ? {mp: p.monthPick} : {}), en: p.ended || {}, sb: p.subs.filter(x => !x.b), rn: p.renew || {}, tr: p.trials || {}, ...(p.sport ? {sp: sportClean(p.sport)} : {}),
    // What steers the monthly plan, so both phones work out the same one: always keep, keep this renewal, weekly shows, own prices.
    st: p.stay || {}, kp: p.keep || {}, wk: p.weekly || {}, pr: p.price || {}, yr: p.yearly || {}})}`;
}
function readLog(w) {
  const log = {};
  for (const part of String(w || "").split(",").filter(Boolean)) {
    const [k, r, s, se, d, q, ep] = part.split(".");
    if (!/^[ms]\d+$/.test(k)) continue;
    const n = /^[0-9a-z]{1,4}$/.test(d || "") ? parseInt(d, 36) : 0;      // days since 1970; anything else (or a missing day) is today
    log[k] = {s: s === "p" ? "p" : "w", r: Math.max(0, Math.min(5, Math.round(Number(r)) || 0)), d: UNDAY(n || DAY(GAME.today()))};
    const cnt = v => { const x = Number(v); return Number.isInteger(x) && x > 0 && x < 10000 ? x : 0; };
    if (cnt(se)) log[k].se = cnt(se);
    if (q === "1") log[k].q = 1;
    if (cnt(ep)) log[k].ep = cnt(ep);
  }
  return log;
}

// The plan settings and hidden titles from a share link, checked; older links without them leave what's here alone.
function shareSteer(x) {
  const obj = v => v && typeof v === "object" && !Array.isArray(v) ? Object.entries(v) : null, out = {};
  const svc = id => !!DATA.svc[id], day = d => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d), amt = (n, max) => typeof n === "number" && n >= 0 && n <= max;
  const pick = (f, test, val = v => v) => { const e = obj(x[f]); return e && Object.fromEntries(e.filter(([k, v]) => test(k, v)).map(([k, v]) => [k, val(v)])); };
  const st = pick("st", svc, () => 1), kp = pick("kp", (k, v) => svc(k) && day(v)), wk = pick("wk", k => /^s\d+$/.test(k), () => 1);
  const pr = pick("pr", (k, v) => svc(k) && amt(v, 1000)), yr = pick("yr", (k, v) => svc(k) && amt(v, 5000));
  if (st) out.stay = st; if (kp) out.keep = kp; if (wk) out.weekly = wk; if (pr) out.price = pr; if (yr) out.yearly = yr;
  if (Array.isArray(x.hd)) out.hidden = x.hd.filter(k => typeof k === "string" && /^[ms]\d+$/.test(k)).slice(0, 20000);
  return out;
}

/* Debug: add ?debug to the address to see script errors and taps on screen (for phones without a console). */
if (location.search.includes("debug")) {
  const box = document.createElement("pre");
  box.style.cssText = "position:fixed;z-index:99;left:0;right:0;top:0;max-height:40vh;overflow:auto;margin:0;padding:8px;font:11px/1.3 monospace;background:rgba(0,0,0,.85);color:#7f7;pointer-events:none;white-space:pre-wrap";
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(box));
  const log = m => { box.textContent = (m + "\n" + box.textContent).slice(0, 3000); };
  addEventListener("error", e => log("ERR " + e.message + " @" + (e.lineno || "")));
  addEventListener("unhandledrejection", e => log("REJ " + (e.reason?.message || e.reason)));
  document.addEventListener("click", e => log("click " + (e.target.closest("button,a")?.className || e.target.tagName) + " " + (e.target.closest("[data-act]")?.dataset.act || "")), true);
}

/* ============================== start ============================== */
init();
navigator.storage?.persist?.().catch(() => {});
// Offline: say so, quietly, and keep working from the saved copy.
const offlineBar = () => {
  let el = document.getElementById("offline");
  if (navigator.onLine) { el?.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "offline"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.innerHTML = `${icon("globe")}<span>You're offline. Showing what was saved on this ${/iPhone|iPad/.test(navigator.userAgent) ? "phone" : "device"}.</span>`;
};
addEventListener("online", offlineBar); addEventListener("offline", offlineBar); offlineBar();
// Home Screen apps resume without reloading; after half a day away, reload for this week's catalogue and any new version.
const loadedAt = Date.now();
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && Date.now() - loadedAt > 12 * 36e5 && !sheet.open) location.reload();
});     // ask the browser not to clear saved data under storage pressure
if ("serviceWorker" in navigator && (location.protocol === "https:" || /[?&]sw\b/.test(location.search)))
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
// A first visit loads everything before the worker starts. When it takes over, ask for those files again
// (from the browser's cache) so the worker saves them and the app opens offline after one visit.
if ("serviceWorker" in navigator && !navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener("controllerchange", () => {
  for (const e of performance.getEntriesByType("resource"))
    if (e.name.startsWith(location.origin + "/") || /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(e.name)) fetch(e.name).catch(() => {});
}, {once: true});
// Android Chrome offers its own install prompt; keep it for the banner's button.
let installEvt = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; if (app.dataset.mode === "shell" && V.tab === "home") renderView(true); });
// Anything unexpected: a way out instead of a frozen loading screen.
addEventListener("error", e => {
  if (app.dataset.mode === "shell" || document.querySelector(".gate")) return console.error(e.error || e.message);
  app.innerHTML = `<div class="gate"><h1>Something <em>went wrong</em></h1><p class="lede">Reload to try again. Your picks are saved on this device.</p><div><button class="btn primary" type="button" onclick="location.reload()">Reload</button></div></div>`;
});
async function init() {
  // A link to one title (#t=s1396): open it once the app is ready.
  const tm = location.hash.match(/^#t=([ms]\d+)$/);
  if (tm) { pendingTitle = tm[1]; history.replaceState(null, "", location.pathname + location.search + "#home"); }
  if (location.hash.startsWith("#share=")) {
    try { pendingShare = dec(location.hash.slice(7)); } catch (e) { badLink = true; }
    history.replaceState(null, "", location.pathname);
  }
  if (location.hash.startsWith("#pick=")) { pendingPick = location.hash.slice(6); history.replaceState(null, "", location.pathname + location.search + "#home"); }
  try {
    const deals = fetch("deals.json", {cache: "no-cache"}).then(r => r.json()).catch(() => ({deals: []}));
    MANIFEST = await (window.EARLY?.man || fetch("data/manifest.json", {cache: "no-cache"}).then(r => r.ok ? r.json() : null).catch(() => null));
    const changes = fetch(dataUrl("data/changes.json", "changes"), {cache: dataCache("changes")}).then(r => r.json()).catch(() => ({added: {}, left: {}}));
    const top10 = fetch(dataUrl("data/top10.json", "top10"), {cache: dataCache("top10")}).then(r => r.json()).catch(() => null);
    if (sportAnyone()) loadSport();        // in parallel with the catalogue, not after it
    DATA = await (window.EARLY?.cat?.catch(() => null) || Promise.resolve(null)) || await (await fetch(dataUrl("data/catalogue.json", "catalogue"), {cache: dataCache("catalogue")})).json();
    DATA.deals = await deals;
    DATA.changes = await changes;
    DATA.top10 = await top10;
  } catch (e) {
    app.innerHTML = `<div class="gate"><h1>Can't load <em>the guide</em></h1><p class="lede">Check your connection, then try again.</p><div><button class="btn primary" type="button" onclick="location.reload()">Try again</button></div></div>`;
    return;
  }
  DATA.byKey = new Map(DATA.titles.map(t => [key(t), t]));
  { const seen = new Map(); for (const t of DATA.titles) { const n = norm(t.n); seen.set(n, (seen.get(n) || 0) + 1); }
    DATA.dupName = n => (seen.get(n) || 0) > 1; }
  for (const x of DATA.top10?.extra || []) if (x.k && x.n && !DATA.byKey.has(x.k))
    DATA.byKey.set(x.k, {i: Number(x.k.slice(1)), t: x.k[0], n: x.n, y: x.y || null, g: [], r: null, v: 0, pop: 0, p: x.p || null, b: null, l: null, s: x.s || [], rb: x.rb ? 1 : 0, lite: 1});
  DATA.svc = Object.fromEntries(DATA.services.map(s => [s.id, s]));
  DATA.paid = DATA.services.filter(s => !s.free);
  for (const p of S.profiles) { p.owned = p.owned.filter(id => DATA.svc[id]); p.subs = p.subs.filter(x => DATA.svc[x.id]); }
  if (sportAnyone() && await loadSport()) for (const s of Object.values(SPORT.svc)) DATA.svc[s.id] ||= s;      // sport guide data, only for households that follow sport
  DATA.byVotes = [...DATA.titles].sort((a, b) => b.v - a.v);
  DATA.bigSeries = DATA.byVotes.filter(t => t.t === "s");
  DATA.blockbusters = DATA.byVotes.filter(t => t.t === "m");
  DATA.newReleases = DATA.titles.filter(t => t.y >= THIS_YEAR - 1);
  // Each tab remembers how far down you were, like a phone app.
  addEventListener("hashchange", () => {
    if (/^#(t|share|pick)=/.test(location.hash)) return location.reload();
    if (app.dataset.mode !== "shell") return;
    if (!V.saved) V.scrolls[V.tab] = V.expanded ? 0 : scrollY;
    V.saved = false;
    V.tab = tabFromHash(); V.expanded = null; renderView();
    const y = V.jumpTop ? 0 : V.scrolls[V.tab] || 0; V.jumpTop = false;
    scrollTo(0, y); requestAnimationFrame(() => scrollY !== y && scrollTo(0, y));   // Safari can scroll after a hash change
  });
  document.addEventListener("click", e => {
    const a = e.target.closest("#tabs a, .bar a[href^='#']");
    // Save the place before the browser acts on the link (Safari jumps to the top first).
    const same = a && (a.getAttribute("href") === location.hash || !location.hash && a.getAttribute("href") === "#home");
    if (a && !same) { V.scrolls[V.tab] = V.expanded ? 0 : scrollY; V.saved = true; }
    if (same && a.closest("#tabs")) {
      e.preventDefault();
      if (V.expanded) { V.expanded = null; renderView(); }
      scrollTo({top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
    }
  }, true);
  document.addEventListener("click", globalClick);
  if (badLink) setTimeout(() => note("That link looks cut off", "Ask them to send it again"), 600);
  bindHold();
  addEventListener("keydown", e => {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || sheet.open || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    e.preventDefault();
    if (V.tab !== "search") { V.jumpTop = true; location.hash = "#search"; setTimeout(() => $("#q")?.focus(), 50); } else $("#q")?.focus();
  });
  // Start fetching a title's extras as a finger lands on it, so the sheet opens complete.
  route();
  const known = k => DATA.byKey.has(k);
  if (S.profiles.some(p => [...p.list, ...Object.keys(p.log)].some(k => !known(k))) || (DATA.top10?.top || []).some(x => x.k && !DATA.byKey.has(x.k))) loadAll().then(() => { if (app.dataset.mode === "shell") renderView(true); });
}
const tabFromHash = () => TABS.some(t => "#" + t[0] === location.hash) ? location.hash.slice(1) : "home";
function route() {
  scrollTo(0, 0);
  document.body.classList.remove("has-tabs");
  app.dataset.mode = "";
  if (pendingShare) return importScreen();
  if (pendingPick) setTimeout(openPickLink, 0);
  const p = me();
  if (!p) return who();
  if (!p.setup) return setup();
  shell();
  if (pendingTitle) {
    const k = pendingTitle; pendingTitle = null;
    (DATA.byKey.has(k) ? Promise.resolve() : loadAll()).then(() => DATA.byKey.has(k) && openDetail(k));
  }
}
function wall() {
  const posters = DATA.byVotes.filter(t => t.p).slice(0, matchMedia("(max-width:600px)").matches ? 20 : 56);
  return `<div class="wall" aria-hidden="true">${posters.map(t => `<img src="${POSTER_SM}${t.p}" alt="" class="${inC(POSTER_SM + t.p, "")}"${onl(POSTER_SM + t.p)}>`).join("")}</div>`;
}
const brand = (sub = "") => `<span class="brand"><span class="logo"><i></i><i></i><i></i></span><span>Which one${sub ? `<small>${sub}</small>` : ""}</span></span>`;

/* ============================== gate screens ============================== */
function importScreen() {
  const x = pendingShare;
  const ok = x && (x.v === 1 || x.v === 2) && typeof x.n === "string" && PICK.cleanName(x.n) && Array.isArray(x.g);
  if (!ok) { pendingShare = null; setTimeout(() => note("That link looks cut off", "Ask them to send it again"), 600); return route(); }
  x.n = PICK.cleanName(x.n); x.g = x.g.filter(g => Number.isInteger(g) && DATA.genres[g]);    // a name as typed (20 characters, no hidden characters), real genres
  if (typeof x.t !== "string" || !/^\d{4}-\d\d-\d\d$/.test(x.t) || x.t > GAME.today()) x.t = null;
  const log = x.v === 2 ? readLog(x.w) : {};
  const valid = k => /^[ms]\d+$/.test(k);
  if (!Array.isArray(x.l)) x.l = [];
  const listed = x.l.filter(valid).length, rated = Object.values(log).filter(e => e.r).length;
  const genres = x.g.map(g => DATA.genres[g]).filter(Boolean);
  const existing = S.profiles.find(y => y.id === x.id);
  if (existing && !existing.shared) {          // someone opened their own link
    app.innerHTML = `<section class="gate">${wall()}${brand()}<h1>That's <em>your</em> link</h1>
      <p class="lede">Send it to your partner instead: when they open it, your picks appear on their phone.</p>
      <div class="row-btns"><button class="btn primary big" type="button" id="no">Back to the guide</button></div></section>`;
    $("#no").onclick = () => { pendingShare = null; route(); };
    return;
  }
  const newR = existing ? Object.entries(log).filter(([k, e]) => e.r && !existing.log[k]?.r).length : 0;
  const newL = existing ? (x.l || []).filter(k => valid(k) && !existing.list.includes(k)).length : 0;
  const nowPays = existing ? (x.o || []).filter(id => DATA.svc[id] && !DATA.svc[id].free && !existing.owned.includes(id)).map(id => DATA.svc[id].name) : [];
  const stopped = existing ? existing.owned.filter(id => DATA.svc[id] && !DATA.svc[id].free && !(x.o || []).includes(id)).map(id => DATA.svc[id].name) : [];
  const chose = existing && x.mp?.id && DATA.svc[x.mp.id] && String(x.mp.m || "").slice(0, 7) === GAME.month(GAME.today()) && (existing.monthPick?.id !== x.mp.id || existing.monthPick?.m !== x.mp.m) ? DATA.svc[x.mp.id].name : "";
  const when = x.t ? new Date(x.t + "T12:00").toLocaleDateString("en-AU", {day: "numeric", month: "long"}) : null;
  app.innerHTML = `<section class="gate">${wall()}${brand()}
    <h1><em>${esc(x.n)}</em> ${existing ? "sent you an update" : "sent you their picks"}</h1>
    <p class="lede">${existing
      ? `${chose ? `${esc(x.n)} chose ${esc(chose)} as this month's service. ` : ""}${newR || newL || nowPays.length || stopped.length ? `${[newR ? plural(newR, "new rating") : "", newL ? `${plural(newL, "title")} added to their watchlist` : "", nowPays.length ? `now pays for ${esc(listJoin(nowPays))}` : "", stopped.length ? `stopped ${esc(listJoin(stopped))}` : ""].filter(Boolean).join(", ").replace(/^./, c => c.toUpperCase())} since last time` : chose ? "Nothing else is new" : "Nothing new since last time, but it's all up to date now"}${when ? ` (sent ${when})` : ""}.`
      : `${plural(listed, "title")} on their list${rated ? `, ${plural(rated, "rating")}` : ""}${genres.length ? `, and they like ${esc(genres.slice(0, 5).join(", "))}` : ""}.
      Add them and this guide plans for you both: which one streaming service to pay for each month, and what you'd both enjoy tonight.`}</p>
    <div class="row-btns"><button class="btn primary big" type="button" id="yes">${existing ? `Update ${esc(x.n)}` : `Add ${esc(x.n)}`}</button><button class="btn quiet" type="button" id="no">No thanks</button></div>
  </section>`;
  $("#yes").onclick = () => {
    if (!/^p[a-z0-9]{1,24}$/i.test(String(x.id || ""))) x.id = "p" + Date.now().toString(36);
    let p = S.profiles.find(y => y.id === x.id);
    if (!p) { p = migrate({id: x.id, colour: S.profiles.length}); S.profiles.push(p); }
    const arr = v => Array.isArray(v) ? v : [];
    Object.assign(p, {name: x.n.slice(0, 20), genres: x.g.filter(Number.isInteger), owned: arr(x.o).filter(id => DATA.svc[id]),
      list: arr(x.l).filter(valid), setup: true, started: 1, shared: true, sharedOn: x.t || GAME.today(), kids: !!x.k,
      ...(x.mp?.id && DATA.svc[x.mp.id] && /^\d{4}-\d\d(-\d\d)?$/.test(x.mp.d || x.mp.m || "") ? {monthPick: {id: x.mp.id, m: String(x.mp.m || x.mp.d).slice(0, 7), d: /^\d{4}-\d\d-\d\d$/.test(x.mp.d || "") ? x.mp.d : undefined}} : {}),
      ...(x.en && typeof x.en === "object" ? {ended: Object.fromEntries(Object.entries(x.en).filter(([id, v]) => DATA.svc[id] && v && /^\d{4}-\d\d-\d\d$/.test(v.d) && /^\d{4}-\d\d-\d\d$/.test(v.until || v.d)))} : {}),
      ...(Array.isArray(x.sb) ? {subs: x.sb.filter(y => y && DATA.svc[y.id] && /^\d{4}-\d\d-\d\d$/.test(y.a))} : {}),
      ...(x.rn && typeof x.rn === "object" ? {renew: Object.fromEntries(Object.entries(x.rn).filter(([id, d]) => DATA.svc[id] && /^\d{4}-\d\d-\d\d$/.test(d)))} : {}),
      ...(x.tr && typeof x.tr === "object" ? {trials: Object.fromEntries(Object.entries(x.tr).filter(([id, d]) => DATA.svc[id] && /^\d{4}-\d\d-\d\d$/.test(d)))} : {}),
      ...(x.sp && typeof x.sp === "object" ? {sport: sportClean(x.sp)} : {}), ...shareSteer(x)});
    p.updatedOn = GAME.today();
    if (x.v === 2) p.log = log;
    if (typeof x.sn === "string") for (const k of x.sn.split(",").slice(0, 20000)) if (valid(k) && !p.log[k]) p.log[k] = {s: "w", r: 0, d: x.t || GAME.today(), q: 1};
    S.together = true; pendingShare = null; save(); route();
    if (existing) setTimeout(() => note(`${x.n} updated`, "The plan now includes their latest"), 400);
  };
  $("#no").onclick = () => { pendingShare = null; route(); };
}

function who() {
  const locals = S.profiles.filter(p => !p.shared);
  app.innerHTML = `<section class="gate">${wall()}${brand()}
    <h1>${locals.length ? "Who's <em>watching?</em>" : "Pay for one. <em>Watch more.</em>"}</h1>
    ${locals.length ? `<div class="people">${locals.map(p => `<button class="person" type="button" data-id="${esc(p.id)}">${avatar(p, "lg")}<span>${esc(p.name)}</span></button>`).join("")}</div>`
      : `<p class="lede">Every film and show on ${DATA.services.length} Australian streaming services, matched to your taste. Find out which one service is worth paying for this month, and what to watch tonight.${S.profiles.length ? ` ${esc(listJoin(S.profiles.map(x => x.name)))}'s picks are saved here.` : ""}</p>`}
    <form id="add">
      <label class="step" for="name">${locals.length ? "Add someone" : "What's your first name?"}</label>
      <div class="addrow"><input class="field" id="name" maxlength="20" placeholder="First name" autocomplete="given-name" required>
      <button class="btn primary" type="submit">${locals.length ? "Add" : "Start"}</button></div>
    </form>
    <p class="muted small">No password or sign-up. Your profile stays on this device.</p>
  </section>`;
  $(".people")?.addEventListener("click", e => {
    const b = e.target.closest(".person"); if (!b) return;
    S.current = b.dataset.id; save(); route();
  });
  $("#add").addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#name").value.trim(); if (!name) return;
    const p = migrate({id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, colour: S.profiles.length, setup: false});
    S.profiles.push(p); S.current = p.id; save(); route();
  });
}

function setup() {
  const p = me();
  app.innerHTML = `<section class="gate setup">${brand()}
    <h1>What do you <em>like,</em> ${esc(p.name)}?</h1>
    <div><p class="step">Genres you enjoy <span class="muted">· pick as many as you like</span></p>
      <div class="chips" id="genres">${DATA.genres.map((g, i) => `<button class="chip" type="button" data-g="${i}" aria-pressed="${p.genres.includes(i)}">${esc(g)}</button>`).join("")}</div></div>
    <div><p class="step">Already paying for any? <span class="muted">· we'll suggest what to add</span></p>
      <div class="chips" id="owned">${DATA.paid.map(s => `${(o => o ? `<span class="chip had" style="--c:${s.color}"><span class="sw" style="--c:${s.color}"></span>${esc(s.name)}<small>${esc(o.name)} has it</small></span>` : `<button class="chip" type="button" data-s="${s.id}" style="--c:${s.color}" aria-pressed="${p.owned.includes(s.id)}"><span class="sw" style="--c:${s.color}"></span>${esc(s.name)}</button>`)(S.profiles.find(o => o !== p && o.owned.includes(s.id)))}`).join("")}</div></div>
    <label class="kidsopt"><input type="checkbox" id="kids" ${p.kids ? "checked" : ""}><span><b>This is a kids' profile</b><small>Only G and PG titles, everywhere in the app, and when planning together with them.</small></span></label>
    <p class="muted small">Your ratings sharpen this over time: shows you love pull their genres up, ones you don't push them down.</p>
    ${S.profiles.length > 1 ? `<div class="row-btns"><button class="btn quiet" type="button" id="switch">Switch person</button></div>` : ""}
  </section>
  <div class="cta"><button class="btn primary big" type="button" id="go"></button></div>`;
  const go = $("#go");
  const label = () => { go.textContent = p.genres.length ? `Continue with ${plural(p.genres.length, "genre")}` : "Show me everything"; };
  label();
  const toggle = (arr, v) => arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];
  $("#genres").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    const g = Number(b.dataset.g); p.genres = toggle(p.genres, g); b.setAttribute("aria-pressed", p.genres.includes(g)); save(); label();
  });
  $("#owned").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    setOwned(p, b.dataset.s, !p.owned.includes(b.dataset.s)); b.setAttribute("aria-pressed", p.owned.includes(b.dataset.s)); save();
  });
  $("#kids").onchange = e => { p.kids = e.target.checked; save(); };
  go.onclick = () => {
    p.setup = true; p.started = 1; save(); route();   // Quick rate waits to be asked for (Start here, or the shortcut)
  };
  $("#switch")?.addEventListener("click", () => { S.current = null; save(); route(); });
}

/* ============================== scoring ============================== */
// Context: one person, or everyone on this device when Together is on.
// Taste = picked genres (+2 each) plus every rating (stars minus 3) on that title's genres.
function context() {
  const ps = group();
  const w = new Array(DATA.genres.length).fill(0);
  for (const p of ps) GAME.tasteProfile(p, DATA).forEach(g => { w[g.i] += g.w; });
  // Genres someone picked at setup stay liked: one low rating shouldn't undo a choice. Niche genres (anime and
  // cartoons, kids' TV, reality) count only when picked or after three or more titles in them rated 4 or 5.
  const NICHE = ["Animation", "Kids", "Reality"].map(n => DATA.genres.indexOf(n));
  const loves = new Array(DATA.genres.length).fill(0);
  const A_ = DATA.genres.indexOf("Animation"), F_ = DATA.genres.indexOf("Family");
  for (const p of ps) for (const [k, e] of Object.entries(p.log)) if (e.r >= 4) { const t = DATA.byKey.get(k); if (!t) continue;
    t.g.forEach(g => { if (g !== A_ || ((t.t === "s" || t.l === "ja") && !(t.t === "m" && t.g.includes(F_)))) loves[g]++; }); }
  const picked = new Set(ps.flatMap(p => p.genres));
  const liked = new Set([...w.map((x, i) => x >= 2 && (!NICHE.includes(i) || loves[i] >= 3) ? i : -1).filter(i => i >= 0), ...picked]);
  const disliked = new Set(w.map((x, i) => x <= -3 ? i : -1).filter(i => i >= 0));
  const done = k => ps.every(p => p.log[k] || p.hidden.includes(k));
  const gone = new Set(ps.flatMap(p => [...Object.keys(p.log), ...p.hidden]).filter(done));
  return {ps, w, liked, disliked, gone, together: ps.length > 1,
    // Subscriptions belong to the household: a service either of you pays for is one you have.
    list: new Set(ps.flatMap(p => p.list)), owned: new Set(S.profiles.flatMap(p => p.owned)),
    // Services had in the last couple of months: the plan doesn't bring them straight back.
    held: new Map(S.profiles.flatMap(p => Object.entries(p.ended || {}).map(([id, x]) => { const d = new Date((x.until || x.d) + "T12:00"); d.setDate(d.getDate() + 45); return [id, iso(d)]; }).filter(([, d]) => d > GAME.today())))};
}
const coveredBy = (t, c) => t.s.some(id => DATA.svc[id]?.free || c.owned.has(id));
// null = not for you; otherwise higher is better.
// Kids' profiles: G and PG only, or unclassified family titles with no grown-up genres.
const kidsMode = () => group().some(p => p.kids);
const KIDS_G = ["Kids", "Family", "Animation"], ADULT_G = ["Horror", "Thriller", "Crime", "War"];
// TMDB's Australian TV classifications are patchy (it lists The Office as G), so series must also be
// in a kids, family or animation genre; films go by their classification.
function kidSafe(t) {
  const g = certGroup(t.c), names = t.g.map(i => DATA.genres[i]);
  const kidsy = names.some(n => KIDS_G.includes(n)), grown = names.some(n => ADULT_G.includes(n));
  if (t.t === "s") return kidsy && !grown && (g === "kids" || !g) && (names.some(n => n === "Kids" || n === "Family") || (g === "kids" && t.l !== "ja"));
  if (g) return g === "kids" && !names.includes("Horror");
  return kidsy && !grown;
}
const okForGroup = t => !kidsMode() || kidSafe(t);
// Titles in a niche that many tags would otherwise drag into everyone's picks: anime and cartoon series,
// kids' TV and reality. They count only for people who like that genre (or on a kids' profile).
function niche(t, c) {
  const gi = n => DATA.genres.indexOf(n);
  const A = gi("Animation"), F = gi("Family"), K = gi("Kids"), R = gi("Reality");
  if (t.g.includes(A) && !c.liked.has(A) && (t.t === "s" || t.l === "ja") && !(t.t === "m" && t.g.includes(F))) return true;
  if (t.g.includes(K) && !c.liked.has(K)) return true;
  if (t.g.includes(R) && !c.liked.has(R)) return true;
  return false;
}
function scorer(c) {
  if (c.sc) return c.sc;
  const kids = kidsMode(), memo = new Map();
  const f = t => {
    if (kids && !kidSafe(t)) return null;
    if (!kids && niche(t, c)) return null;
    const m = c.liked.size ? t.g.filter(g => c.liked.has(g)).length : 1;
    if (!m) return null;
    if (t.g.some(g => c.disliked.has(g)) && m < 2) return null;
    const aff = t.g.reduce((s, g) => s + c.w[g], 0);
    return Math.min(m, 2) * 1.2 + (t.r || 6) * 0.7 + Math.log10(t.v + 10) * 0.9 + Math.log10(t.pop + 1) * 0.6 + Math.max(-3, Math.min(6, aff)) * 0.15;
  };
  return c.sc = t => { let v = memo.get(t); if (v === undefined) memo.set(t, v = f(t)); return v; };
}

function compute() {
  const c = context(), score = scorer(c);
  const typed = t => V.type === "all" || t.t === V.type;
  const per = DATA.services.map(s => ({s, owned: c.owned.has(s.id), match: [], fresh: [], good: 0, listed: 0}));
  const idx = Object.fromEntries(per.map(r => [r.s.id, r]));
  const scored = [];
  const covS = new Map();
  for (const t of DATA.titles) {
    const k = key(t);
    if (c.gone.has(k)) continue;
    const sc = score(t), inList = c.list.has(k), cov = coveredBy(t, c);
    if (sc !== null) scored.push([sc, t]), covS.set(t, cov);
    if (inList) for (const sid of t.s) { const r = idx[sid]; if (r && (r.s.free || r.owned || !cov)) r.listed++; }
  }
  scored.sort((a, b) => b[0] - a[0]);
  for (const [, t] of scored) {
    if (!typed(t)) continue;
    const cov = covS.get(t);
    for (const sid of t.s) {
      const r = idx[sid]; if (!r) continue;
      const earns = r.s.free || r.owned || !cov;
      r.match.push(t);
      if (earns) { r.fresh.push(t); if (DATA.sample || t.r >= 7) r.good++; }
    }
  }
  const weight = r => r.listed * 5 + r.good;
  const rank = (a, b) => weight(b) - weight(a);
  // The service you're on for this stretch (the last pick you subscribed to) lasts until its renewal, even if
  // cancelled already; the plan starts in the month you switch.
  const done = activePick(c);
  const from = done ? Math.max(0, monthsAhead(done.until)) : 0;
  const pl = plan(c, 3, 1, from), months = pl.map(m => ({...m, mo: m.m + from}));
  months.cands = pl.cands;
  months.rot = pl;                                                     // the whole plan: drops, switch dates, costs
  const toAdd = per.filter(r => !r.s.free && !r.owned).sort(rank);
  const pickR = months[0] ? toAdd.find(r => r.s === months[0].s) : null;
  const os = others();
  return {c, score, typed, per, ranked: scored.map(x => x[1]), months, done, from, pickR, pick: done?.id || pickR?.s.id || null,
    toAdd, have: per.filter(r => !r.s.free && r.owned).sort(rank), free: per.filter(r => r.s.free).sort(rank),
    game: GAME.summary(me(), DATA, {others: os}), others: os};
}

const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const monthsAhead = d => { const x = new Date(d + "T12:00"), n = new Date(GAME.today() + "T12:00"); return (x.getFullYear() - n.getFullYear()) * 12 + x.getMonth() - n.getMonth(); };
// The pick you're on now: the newest one subscribed to, while it's paid up (owned and renewing, or cancelled
// but not yet run out).
function activePick(c) {
  const x = S.profiles.map(p => p.monthPick).filter(Boolean).sort((a, b) => (b.d || b.m).localeCompare(a.d || a.m))[0];
  if (!x || !DATA.svc[x.id]) return null;
  if (c.owned.has(x.id)) {
    const owner = S.profiles.find(o => o.owned.includes(x.id) && o.subs.some(y => y.id === x.id && !y.b)) || S.profiles.find(o => o.owned.includes(x.id));
    const r = nextRenewal(owner, x.id);
    return r ? {id: x.id, until: r, owner, live: true} : null;
  }
  const end = S.profiles.map(o => o.ended?.[x.id]).filter(e => e && typeof e.d === "string").sort((a, b) => b.d.localeCompare(a.d))[0];
  return end && end.until && end.until > GAME.today() ? {id: x.id, until: end.until, live: false} : null;
}

// The rotation plan, month by month: which paid service to have, when to drop the ones you already pay for and when
// to come back, and the month a new season of a show you follow is worth joining for. The working is in rotation.js
// (tested); rotationPlan() at the end of this file feeds it the household's lists, services and dates.
// The plan is worked out once per household context and arguments: Discover, Why, Spend and the calendar all ask
// for the same answers, and each one walks the whole catalogue. A new context (any change) starts afresh.
const planMemo = new WeakMap();
function plan(c, n = 3, k = 1, from = 0) {
  let m = planMemo.get(c); if (!m) planMemo.set(c, m = new Map());
  const key = `${n}|${k}|${from}|${!!(typeof SPORT === "object" && SPORT.data)}`;
  if (!m.has(key)) m.set(key, rotationPlan(c, n, k, from));
  return m.get(key);
}

// "2 you're part-way through, 3 on your watchlist and 140 more well-rated titles you can't get on what you have now"
function reasons(m, long) {
  const c = C?.c, lists = c?.together ? "your watchlists" : "your watchlist";
  const goingTxt = () => {
    if (!m.going) return "";
    const names = [...new Set((m.goingT || []).flatMap(t => S.profiles.filter(p => p.log[key(t)]?.s === "p").map(p => p === me() ? "you" : p.name)))];
    if (!c?.together && names.every(n => n === "you")) return `<b>${m.going}</b> you're part-way through`;
    const t0 = m.goingT?.[0];
    return names.length === 1 && names[0] !== "you" ? `${esc(names[0])} is part-way through <b>${esc(t0?.n || "")}</b>${m.going > 1 ? ` and ${m.going - 1} more` : ""}` : `<b>${m.going}</b> ${names.length > 1 ? "you're both" : "you're"} part-way through`;
  };
  const parts = [goingTxt(), m.listed ? `<b>${m.listed}</b> on ${lists}` : ""].filter(Boolean);
  const taste = c?.liked?.size ? " for your taste" : "";
  const more = m.more ? `<b>${fmt(m.more)}</b> ${parts.length ? "more " : ""}well-rated title${m.more === 1 ? "" : "s"}${taste}` : "";
  if (!long) return [...parts, more].filter(Boolean).join(", ").replace(/<\/?b>/g, "");
  return (parts.length && more ? parts.join(", ") + " and " + more : parts.join(" and ") || more) + " you can't get on what you have now";
}

/* ============================== actions (with rewards) ============================== */
function snapshot() { const s = GAME.summary(me(), DATA, {others: others()}); return {xp: s.xp.total, level: s.level, badges: s.badges.map(b => [b.id, b.tier, b])}; }
// Rewards from one action arrive as one card (level and any badges together).
// During Quick rate they are held in `session` and shown once when the deck closes.
let session = null;
function act(fn, label, undo) {
  if (undoEl) { undoEl.remove(); undoEl = null; }
  const before = snapshot();
  const saved = undo ? JSON.stringify(S.profiles) : null;
  fn(me());
  if (undo) undoToast(undo, saved);
  save();
  const after = snapshot();
  const gained = after.xp - before.xp;
  const badges = after.badges.filter(([id, tier]) => tier > (before.badges.find(x => x[0] === id)?.[1] ?? 0)).map(x => x[2]);
  const level = after.level.level > before.level.level ? after.level : null;
  if (session) {
    session.xp += Math.max(0, gained);
    if (level) session.level = level;
    for (const b of badges) session.badges = [...session.badges.filter(x => x.id !== b.id), b];
  }
  refresh();
  return gained;
}
function setStatus(p, k, st) {
  const has = p.log[k];
  if (st === "want") {
    if (p.list.includes(k)) p.list = p.list.filter(x => x !== k);
    else { p.list.push(k); p.hidden = p.hidden.filter(x => x !== k); }
  } else if (st === "watching") {
    if (has?.s === "p") delete p.log[k];
    else p.log[k] = {s: "p", r: has?.r || 0, se: has?.se || 1, d: GAME.today()};
    p.list = p.list.filter(x => x !== k); p.hidden = p.hidden.filter(x => x !== k);
  } else if (st === "watched") {
    if (has?.s === "w") delete p.log[k];
    else p.log[k] = {s: "w", r: has?.r || 0, d: GAME.today()};
    p.list = p.list.filter(x => x !== k); p.hidden = p.hidden.filter(x => x !== k);
  } else if (st === "hidden") {
    if (p.hidden.includes(k)) p.hidden = p.hidden.filter(x => x !== k);
    else { p.hidden.push(k); p.list = p.list.filter(x => x !== k); }
  }
  colWatched(p, k);
}
function rate(p, k, r) {
  if (!p.log[k]) p.log[k] = {s: "w", r: 0, d: GAME.today()};
  p.log[k].r = p.log[k].r === r ? 0 : r;
  p.list = p.list.filter(x => x !== k);
}
let refreshers = [];
let behindDirty = false;
function refresh() {
  if (app.dataset.mode === "shell") { if (sheet.open) { behindDirty = true; C = compute(); } else renderView(true); }
  refreshers.forEach(f => f());
}

/* ============================== shell ============================== */
function shell() {
  app.dataset.mode = "shell";
  document.body.classList.add("has-tabs");
  V.tab = tabFromHash();
  app.innerHTML = `<header class="bar" id="bar"></header><nav class="tabs" id="tabs" aria-label="Sections"></nav><div id="view"></div>
    <footer>
      <p>Catalogue ${DATA.sample ? "is sample data" : "updated " + esc(new Date(DATA.updated).toLocaleDateString("en-AU", {day: "numeric", month: "long", year: "numeric"}))} and refreshed weekly. Prices are per month in AUD, checked December 2026, and change often: check the service before you subscribe.</p>
      <p>Discover covers the most popular and biggest titles on each service; Search covers everything streaming on all ${DATA.services.length} services, plus well-known titles that aren't. Data from <a href="https://www.themoviedb.org/" rel="noopener">TMDB</a>, with streaming availability from JustWatch. This product uses the TMDB API but is not endorsed or certified by TMDB. IMDb ratings: information courtesy of <a href="https://www.imdb.com" rel="noopener">IMDb</a>, used with permission, for personal and non-commercial use.</p>
    </footer>`;
  renderView();
}
let C;
const railKey = r => { const sec = r.closest("section,.sbody,.together,[id]"); return (sec?.id || sec?.querySelector("h2,h3")?.textContent || "") + "|" + [...(sec || document).querySelectorAll(".rail")].indexOf(r); };
function renderView(keepScroll) {
  const y = scrollY, fk = keepScroll && app.contains(document.activeElement) ? focusKey(document.activeElement) : null;
  const rails = keepScroll ? new Map([...document.querySelectorAll("#view .rail")].filter(r => r.scrollLeft).map(r => [railKey(r), r.scrollLeft])) : null;
  C = compute();
  const p = me(), g = C.game;
  const seenU = new Set(p.updSeen), unread = updates().filter(u => !seenU.has(u.id)).length;
  $("#bar").innerHTML = `${brand()}
    <span class="bar-r">
      <button class="bell${unread ? " on" : ""}" type="button" data-act="updates" aria-label="Updates${unread ? `, ${unread} new` : ""}">${icon("bell")}${unread ? `<i>${unread > 9 ? "9+" : unread}</i>` : ""}</button>
      ${S.profiles.length > 1 ? `<button class="btn tog" type="button" data-act="together" aria-pressed="${!!S.together}">${icon(S.together ? "users" : "user")}<span>For both</span></button>` : ""}
      <button class="avbtn" type="button" data-act="profile" aria-label="${esc(p.name)}'s profile">${avatar(p, "sm")}</button>
    </span>`;
  $("#tabs").innerHTML = TABS.map(([id, label, ic]) => `<a href="#${id}" class="${V.tab === id ? "on" : ""}" ${V.tab === id ? 'aria-current="page"' : ""}>${icon(ic)}<span>${label}</span>${id === "shelf" && p.list.length ? `<i class="dot">${p.list.length > 99 ? "99+" : p.list.length}<span class="sr"> on your watchlist</span></i>` : ""}</a>`).join("");
  const view = $("#view");
  if (V.tab === "search" && keepScroll && $("#results")) { drawResults(); updateSearchMeta(); }
  else {
    view.innerHTML = ({home: vHome, search: vSearch, shelf: vShelf, spend: vSpend, trophies: vTrophies}[V.tab] || vHome)();
    if (V.tab === "search") bindSearch();
    if (V.tab === "spend") {
      if (!me().seenSpend) { me().seenSpend = 1; save(); }
      $("#plancal")?.addEventListener("click", planCalendar);
      $$("[data-pn]").forEach(b => b.addEventListener("click", () => { V.planN = Number(b.dataset.pn); renderView(true); }));
      $$("[data-pk]").forEach(b => b.addEventListener("click", () => { V.planK = Number(b.dataset.pk); renderView(true); }));
    }
    if (V.tab === "shelf") $("#upcal")?.addEventListener("click", upcomingCalendar);
  }
  if (keepScroll) {
    refocus(app, fk);
    scrollTo(0, y);
    if (rails.size) $$("#view .rail").forEach(r => { const x = rails.get(railKey(r)); if (x) r.scrollLeft = x; });
  } else view.classList.remove("enter"), void view.offsetWidth, view.classList.add("enter");
}

// Press and hold a poster (or right-click it) for quick actions without opening the title.
let holdTimer = null, held = false;
function bindHold() {
  let x0 = 0, y0 = 0;
  const cancel = () => { clearTimeout(holdTimer); holdTimer = null; };
  document.addEventListener("pointerdown", e => {
    const c = e.target.closest(".card[data-open]"); held = false;
    if (!c || e.button > 0) return;
    x0 = e.clientX; y0 = e.clientY;
    holdTimer = setTimeout(() => { held = true; holdTimer = null; quickActions(c.dataset.open); }, 480);
  }, {passive: true});
  document.addEventListener("pointermove", e => { if (holdTimer && Math.hypot(e.clientX - x0, e.clientY - y0) > 8) cancel(); }, {passive: true});
  ["pointerup", "pointercancel", "scroll"].forEach(ev => document.addEventListener(ev, cancel, {passive: true, capture: true}));
  document.addEventListener("contextmenu", e => { const c = e.target.closest(".card[data-open]"); if (c) { e.preventDefault(); cancel(); if (!held) quickActions(c.dataset.open); } });
}
function quickActions(k) {
  const t = DATA.byKey.get(k); if (!t) return;
  const paint = () => {
    const p = me(), e = p.log[k], on = p.list.includes(k), hid = p.hidden.includes(k);
    const sts = [["want", "bookmark", on ? "On your watchlist" : "Add to watchlist", on], ...(t.t === "s" ? [["watching", "play", e?.s === "p" ? "Watching" : "I'm watching it", e?.s === "p"]] : []),
      ["watched", "check", e?.s === "w" ? "Watched" : "I've seen it", e?.s === "w"], ["hidden", "x", hid ? "Hidden" : "Not for me", hid]];
    openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button>
      <div class="qa-head">${t.p ? img(POSTER_SM + t.p, "", true) : ""}<div><b>${esc(t.n)}</b><span class="muted">${[t.y, t.t === "s" ? "Series" : "Film", t.s[0] ? DATA.svc[t.s[0]]?.name : "Not streaming"].filter(Boolean).join(" · ")}</span></div></div>
      ${e?.s === "w" || e?.s === "p" ? `<div class="qa-stars" role="group" aria-label="Your rating">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-r="${n}" aria-label="${n} star${n > 1 ? "s" : ""}" aria-pressed="${(e.r || 0) === n}">${icon("star")}</button>`).join("")}</div>` : ""}
      ${e?.s === "p" && upNext(t, e) ? (nx => `<button class="btn primary qa-ep" type="button" data-qep>${icon("check")}Watched S${nx.se} E${nx.ep}</button>`)(upNext(t, e)) : ""}
      <div class="qa-list">${sts.map(([st, ic, label, onNow]) => `<button type="button" data-st="${st}" aria-pressed="${!!onNow}">${icon(ic)}<span>${label}</span>${onNow ? icon("check", "tick") : ""}</button>`).join("")}
        <button type="button" data-more>${icon(t.t === "s" ? "tv" : "film")}<span>Open details</span>${icon("chev")}</button></div>`, "mini");
    $(".qa-stars", sheet)?.addEventListener("click", ev => {
      const b = ev.target.closest("[data-r]"); if (!b) return;
      const r = Number(b.dataset.r);
      act(p2 => rate(p2, k, r), t.n, me().log[k]?.r === r ? "Rating cleared" : null);
      setTimeout(() => sheet.open && $(".qa-list", sheet) && sheet.close(), 380);
    });
    $("[data-qep]", sheet)?.addEventListener("click", () => { act(p2 => bumpEpisode(p2, k, t, 1), t.n); setTimeout(() => sheet.open && $(".qa-list", sheet) && sheet.close(), 450); });
    $(".qa-list", sheet).onclick = ev => {
      const b = ev.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-more")) return openDetail(k);
      const st = b.dataset.st;
      act(p2 => setStatus(p2, k, st), t.n, undoText(k, st));
      if (st === "watched" && me().log[k]?.s === "w" && !me().log[k].r) return;   // stay open: the stars are next
      setTimeout(() => sheet.open && $(".qa-list", sheet) && sheet.close(), 280);   // the Undo toast travels with the toast stack
    };
  };
  refreshers = [paint];
  paint();
}

function globalClick(e) {
  if (held) { held = false; e.preventDefault(); return; }
  const open = e.target.closest("[data-open]");
  if (open) { e.preventDefault(); return openDetail(open.dataset.open); }
  const a = e.target.closest("[data-act]");
  if (!a) return;
  const arg = a.dataset.arg;
  switch (a.dataset.act) {
    case "together": S.together = !S.together; save(); V.expanded = null; renderView(true); note(S.together ? "Planning for both of you" : "Planning just for you", ""); break;
    case "profile": profileSheet(); break;
    case "imports": importSheet(arg === "profile"); break;
    case "sub": subSheet(arg); break;
    case "tonight": tonightSheet(); break;
    case "why": whySheet(); break;
    case "subscribed": {
      const sv = DATA.svc[arg], hadIt = S.profiles.some(o => o.subs.some(x => x.id === arg));
      const prev = C.done?.live && C.done.id !== arg && me().owned.includes(C.done.id) ? C.done.id : null;
      act(p => { if (prev) setOwned(p, prev, false); setOwned(p, arg, true); p.monthPick = {id: arg, m: GAME.month(GAME.today()), d: GAME.today()}; }, null,
        prev ? `${sv.name} in, ${DATA.svc[prev].name} cancelled` : `${sv.name} is on your bill`);
      renderView(); scrollTo(0, 0);
      if (sv.trial && !hadIt) trialSheet(arg); else nudgePartner(`You're on ${sv.name}`);
      break; }
    case "trial": { const [id, days] = arg.split("|"); const p = me(); const d = new Date(GAME.today() + "T12:00"); d.setDate(d.getDate() + Number(days));
      if (Number(days)) { p.renew[id] = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; (p.trials ||= {})[id] = p.renew[id]; }
      save(); sheet.close(); refresh(); nudgePartner(Number(days) ? `Free until ${shortDate(p.renew[id])}` : `You're on ${DATA.svc[id].name}`); break; }
    case "tellpartner": profileSheet(); setTimeout(() => { const b = document.getElementById("share"); b?.scrollIntoView({block: "center"}); b?.focus(); }, 60); break;
    case "compare": compareSheet(arg || null); break;
    case "nextep": { const t = DATA.byKey.get(arg), nx = upNext(t, me().log[arg]);
      act(p2 => bumpEpisode(p2, arg, t, 1), t.n, nx ? `${t.n}: S${nx.se} E${nx.ep} watched` : null); break; }
    case "keep": { const [id, r] = arg.split("|"); act(p => { p.keep[id] = r; }, null, `Keeping ${DATA.svc[id].name}`); break; }
    case "remind": remindCancel(me(), arg); break;
    case "hww": { const [k, r] = arg.split("|"); const n = Number(r), t = DATA.byKey.get(k);
      const grp = group();
      act(me_ => { for (const q of grp) { if (q.tonight?.k === k) delete q.tonight;
          if (n && q === me_) { q.log[k] = {...(q.log[k] || {}), s: "w", r: n, d: GAME.today()}; q.list = q.list.filter(x => x !== k); }
          else if (n && !q.log[k]) { q.log[k] = {s: "w", r: 0, d: GAME.today()}; q.list = q.list.filter(x => x !== k); } } },
        t?.n, n ? `Rated ${t?.n || "it"}` : "Skipped");
      break; }
    case "startdone": act(p => { p.startDone = 1; }, null, "Start here hidden"); break;      // Undo brings the tips back
    case "toprow": document.querySelector("#toppicks")?.scrollIntoView({behavior: "smooth", block: "start"}); break;
    case "sendpicks": profileSheet(); setTimeout(() => { const b = document.getElementById("share"); b?.scrollIntoView({block: "center"}); b?.classList.add("glow"); }, 60); break;
    case "cancelled": act(p => setOwned(p, arg, false), null, `${DATA.svc[arg].name} is off your bill`); break;
    case "updates": updatesSheet(); break;
    case "shareyear": shareYear(); break;
    case "noinstall": S.noInstall = 1; save(); renderView(true); break;
    case "install": installEvt?.prompt(); installEvt = null; break;
    case "addsub": { const p = me(); setOwned(p, arg, true); save(); renderView(true); note(`${DATA.svc[arg].name} added`, `${money(GAME.priceOf(p, DATA, arg))} a month`); break; }
    case "quick": quickRate(true); break;
    case "all": { const go = () => { if (V.tab !== "home") { V.scrolls[V.tab] = scrollY; V.tab = "home"; }
        history.pushState({svc: arg}, "", location.hash === "#home" || !location.hash ? undefined : "#home"); V.expanded = arg; V.shown = 60; renderView(); scrollTo(0, 0); };
      if (sheet.open) { sheet.close(); setTimeout(go, 60); } else go(); break; }
    case "back": { if (history.state?.svc) history.back(); else { V.expanded = null; renderView(); document.getElementById("services")?.scrollIntoView(); } break; }
    case "more": V.shown += 60; renderView(true); break;
    case "type": V.type = arg; V.shown = 60; renderView(true); break;
    case "shelf": V.shelf = arg; renderView(true); break;
    case "sort": V.sort = arg; renderView(true); break;
    case "genre": V.genre = Number(arg); V.mood = null; V.q = ""; V.shown = 60; if (location.hash !== "#search") V.jumpTop = true, location.hash = "#search"; else { renderView(); scrollTo(0, 0); } break;
  }
}

/* ============================== cards and rows ============================== */
function card(t, o = {}) {
  const k = key(t), p = me(), e = p.log[k];
  const own = id => (C?.c?.owned || new Set(p.owned)).has(id);
  const first = DATA.svc[t.s.find(own) || t.s.find(id => DATA.svc[id]?.free) || t.s[0]];
  const flag = e?.s === "w" ? `<span class="flag done">${icon("check")}<span class="sr">Watched. </span></span>` : p.list.includes(k) ? `<span class="flag">${icon("bookmark")}<span class="sr">On watchlist. </span></span>` : isNew(t) ? `<span class="flag new">New</span>` : "";
  const pr = e?.s === "p" ? progressOf(t, e) : null;
  const prog = e?.s === "p" ? `<span class="prog"><i style="width:${pr ? Math.max(3, pr.pct * 100) : t.ss ? Math.min(100, ((e.se || 1) - .5) / t.ss * 100) : 50}%"></i></span>` : "";
  const nx = e?.s === "p" ? upNext(t, e) : null;
  const air = o.air !== false ? airing(t) : null;
  const sub = o.note ? `<span class="cm note">${esc(o.note)}</span>` : e?.r ? stars(e.r, "sm") : e?.s === "p" ? (air && air.n <= 7 ? `<span class="cm note">${esc(air.short)}</span>` : null) ||  `<span class="cm">${nx ? `Up next S${nx.se} E${nx.ep}` : pr ? (air ? `Caught up · ${esc(air.short)}` : "All caught up") : `Season ${e.se || 1}${t.ss ? ` of ${t.ss}` : ""}`}</span>`
    : `<span class="cm">${t.y || ""}${t.ir ? `<span class="dotsep"></span><span class="imdb">IMDb</span>${t.ir.toFixed(1)}` : t.r ? `<span class="dotsep"></span><span class="star" aria-hidden="true">★</span><span class="sr">TMDB </span>${t.r.toFixed(1)}` : ""}</span>`;
  const where = o.services === false ? "" : o.next && first && !own(first.id) && !first.free ? `<span class="on1 off">Not on your services</span>`
    : first ? `<span class="on1" style="--c:${first.color}">${esc(first.name)}${t.s.length > 1 ? ` +${t.s.length - 1}` : ""}</span>`
    : `<span class="on1 off">${t.rb ? "Rent or buy only" : "Not streaming"}</span>`;
  return `<button class="card" type="button" data-open="${k}">
    <span class="poster" style="--c:${first?.color || "#8b94a8"}">${t.p ? img(POSTER + t.p) : `<span class="ph">${esc(t.n)}</span>`}${o.rank ? `<span class="rank"><span class="sr">Number </span>${o.rank}</span>` : ""}${flag}${prog}</span>
    <span class="cn">${esc(t.n)}${t.oc === "AU" && DATA.dupName?.(nm(t)) ? ` <small class="au">Australian</small>` : ""}</span>${sub}${where}
  </button>`;
}
function row({id, eyebrow, gold, title, sub, items, all, allLabel, sw, big, services, rank, note, next}) {
  if (!items.length) return "";
  return `<section class="row"${id ? ` id="${id}"` : ""}>
    <div class="rh"><div>${eyebrow ? `<span class="eyebrow${gold ? " gold" : ""}">${eyebrow}</span>` : ""}<h2>${sw ? `<span class="sw" style="--c:${sw}"></span>` : ""}${title}</h2></div>
      ${all ? `<button class="textlink" type="button" data-act="all" data-arg="${all}">${allLabel || "See all"}${icon("chev")}</button>` : ""}</div>
    ${sub ? `<p class="rsub">${sub}</p>` : ""}
    <div class="rail${big ? " big" : ""}">${items.map((t, i) => { const c_ = card(t, {services, rank: Array.isArray(rank) ? rank[i] : rank ? i + 1 : 0, note: note ? note(t) : null, next});
      const e = next && me().log[key(t)], nx = e && t.t === "s" ? upNext(t, e) : null;
      return nx ? `<div class="cw">${c_}<button class="cw-next" type="button" data-act="nextep" data-arg="${key(t)}" aria-label="Mark ${esc(t.n)} season ${nx.se} episode ${nx.ep} watched">${icon("check")}Seen S${nx.se} E${nx.ep}</button></div>` : c_; }).join("")}</div>
  </section>`;
}
const typeSeg = () => `<div class="seg" role="group" aria-label="Show">${[["all", "All"], ["m", "Films"], ["s", "Series"]].map(([v, l]) => `<button type="button" data-act="type" data-arg="${v}" aria-pressed="${V.type === v}">${l}</button>`).join("")}</div>`;

/* ============================== Discover ============================== */
function vHome() {
  if (V.expanded) return vService();
  const {c, ranked, typed, months, pickR, toAdd, have, free, game} = C;
  const p = me(), who = c.together ? groupName() : "you";
  const fresh = t => !c.gone.has(key(t)) && typed(t) && okForGroup(t);
  const top = list => list.filter(fresh).slice(0, 24);
  const best = (fn, n = 24) => ranked.filter(t => typed(t) && fn(t)).slice(0, n);

  // The household's monthly bill: every paid service anyone here pays for, once.
  const hhBill = hhBillAll();
  const nextList = ms => ms.length ? `<ol class="next">${ms.map(m => `<li style="--c:${m.s.color}"><span>${m.mo === 0 ? "This month" : "Then in " + monthName(m.mo)}</span><b>${esc(m.s.name)}</b><span>${m.back?.length ? `${esc(m.back[0].n)} season ${m.back[0].nxs} (from ${shortDate(m.back[0].nx)})` : reasons(m)}</span></li>`).join("")}</ol>` : "";
  let hero;
  const doneS = C.done && DATA.svc[C.done.id];
  if ((hero = rotationHero(doneS))) { /* staying on a service you already have: see Rotation */ } else if (doneS) {
    const until = C.done.until, n = daysTo(until), next = months[0];
    const bdT = C.per.find(x => x.s === doneS)?.match.find(t => t.b);
    hero = `<article class="rec compact" style="--c:${doneS.color}">
      <div class="rec-art">${bdT ? backdrop(bdT.b, "bd") : ""}${bdT ? `<span class="rec-cap">${esc(bdT.n)}</span>` : ""}</div>
      <div class="rec-body">
        <span class="eyebrow gold">Sorted ${icon("check")} you're on</span>
        <h1 class="rec-name"><span class="sr">This month's service: </span>${esc(doneS.name)}</h1>
        <p class="rec-why">${!C.done.live ? `Cancelled: you keep it until ${shortDate(until)}.` : C.done.owner?.trials?.[doneS.id] === until ? `Free trial until ${shortDate(until)}: cancel before then to pay nothing.` : `Until ${shortDate(until)}, when it renews.`}${next ? next.kept ? ` Then keep ${rotWhose(next.s.id)}<b>${esc(next.s.name)}</b>. ${rotFor(next)}` : ` Then switch to <b>${esc(next.s.name)}</b>: ${reasons(next, true)}.` : ""}${next ? ` <button class="why" type="button" data-act="why">Why ${esc(next.s.name)}?</button>` : ""}</p>
        <div class="rec-row"><button class="btn primary" type="button" data-act="all" data-arg="${doneS.id}">See what's on ${esc(doneS.name)}${icon("chev")}</button></div>
        ${next && n <= 5 && !next.kept ? `<button class="rec-sub" type="button" data-act="subscribed" data-arg="${next.s.id}">${icon("check")}I've cancelled ${esc(doneS.name)} and joined ${esc(next.s.name)}</button>` : ""}
        ${nextList(months.slice(1))}
      </div></article>`;
  } else if (pickR && months[0]) {
    const m0 = months[0], s = m0.s, bd = pickR.fresh.find(t => t.b), art = pickR.fresh.filter(t => t.p);
    const total = months.reduce((a, m) => a + (m.s.from || 0), 0);
    const hadIt = S.profiles.some(o => o.subs.some(x => x.id === s.id));
    hero = `<article class="rec" style="--c:${s.color}">
      <div class="rec-art">${bd ? backdrop(bd.b, "bd") : `<div class="fan">${art.slice(0, 3).map(t => img(POSTER + t.p, "", true)).join("")}</div>`}
        ${bd ? `<span class="rec-cap">${esc(bd.n)}</span>` : ""}</div>
      <div class="rec-body">
        <span class="eyebrow gold">This month's service${c.together ? `, for ${who}` : ""}</span>
        <h1 class="rec-name"><span class="sr">This month's service: </span>${esc(s.name)}</h1>
        <p class="rec-why">${reasons(m0, true)}.${m0.back?.length ? ` Plus <b>${esc(m0.back[0].n)}</b> season ${m0.back[0].nxs}, which started ${shortDate(m0.back[0].nx)}.` : ""} <button class="why" type="button" data-act="why">Why ${esc(s.name)}?</button></p>
        <div class="rec-row"><span class="price">${s.from ? money(s.from) : "?"}<small>/month${s.plans?.[0]?.n && /ads/i.test(s.plans[0].n) ? " with ads" : ""}${s.trial && !hadIt ? ` · ${s.trial}-day free trial` : ""}</small></span><button class="btn primary" type="button" data-act="all" data-arg="${s.id}">See what's on${icon("chev")}</button></div>
        <button class="rec-sub" type="button" data-act="subscribed" data-arg="${s.id}">${icon("check")}I've subscribed to ${esc(s.name)}</button>
        ${rotationDropsNote()}
        ${months.length > 1 ? nextList(months.slice(1)) + `<p class="rec-foot">${money(total)} over ${months.length} months, one service at a time${hhBill ? `, on top of the ${money(hhBill)} a month ${S.profiles.length > 1 ? "you both" : "you"} already pay` : ""}.</p>` : ""}
      </div></article>`;
  } else {
    hero = `<article class="rec solo"><div class="rec-body"><span class="eyebrow gold">This month</span><h1 class="rec-name" style="--c:var(--ink)">${toAdd.length ? "Nothing yet" : "You're covered"}</h1>
      <p class="rec-why">${toAdd.length ? "Nothing matches your taste yet. Pick a few more genres and it will find you a service." : "You already have every paid service. Enjoy."}</p></div></article>`;
  }
  const bestFree = [...free].sort((a, b) => b.good - a.good)[0];
  const freeNote = bestFree?.good ? `<p class="freenote"><span class="sw" style="--c:${bestFree.s.color}"></span><span>Also free: <b>${esc(bestFree.s.name)}</b> has ${plural(bestFree.good, "great title")} for ${who === "you" ? "you" : "you both"}.</span></p>` : "";

  const mine = k => group().some(x => x.list.includes(k) || (x.log[k] && x.log[k].r !== 1 && x.log[k].r !== 2));
  const comingBack = DATA.titles.filter(t => { const a = airing(t); return okForGroup(t) && a && a.premiere && a.n >= -6 && a.n <= 60 && typed(t) && (mine(key(t)) || (t.v >= 150 && C.score(t) !== null)); })
    .sort((a, b) => (mine(key(b)) - mine(key(a))) || a.nx.localeCompare(b.nx)).slice(0, 24);
  // Shows you can watch now with an episode waiting come first, then caught-up ones, then ones not on your services.
  const canWatch = t => t.s.some(id => c.owned.has(id) || DATA.svc[id]?.free);
  const watching = Object.entries(p.log).filter(([, e]) => e.s === "p").map(([k, e]) => ({t: DATA.byKey.get(k), e})).filter(x => x.t)
    .map(x => ({...x, rank: (canWatch(x.t) ? 0 : 2) + (x.t.t === "s" && !upNext(x.t, x.e) ? 1 : 0)}))
    .sort((a, b) => a.rank - b.rank || b.e.d.localeCompare(a.e.d)).map(x => x.t);

  const loved = Object.entries(p.log).filter(([, e]) => e.r >= 4).sort((a, b) => b[1].r - a[1].r || b[1].d.localeCompare(a[1].d)).map(([k]) => DATA.byKey.get(k)).filter(t => t && !t.lite).slice(0, 1);
  const because = loved.map(x => {
    const items = ranked.filter(t => t !== x && typed(t) && t.g.filter(g => x.g.includes(g)).length >= Math.min(2, x.g.length) && (t.t === x.t || x.g.length > 2)).slice(0, 20);
    return row({eyebrow: "Because you loved", gold: true, title: esc(x.n), items});
  }).join("");

  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone;
  const install = !S.noInstall && !matchMedia("(display-mode: standalone)").matches && (ios || installEvt) ? `<div class="install">
      <img src="apple-touch-icon.png" alt="" width="44" height="44">
      <span><b>Put it on your Home Screen</b>${ios ? `<span>Tap ${icon("share")} Share, then <b>Add to Home Screen</b>. It opens like an app and works offline.</span>` : `<span>Opens like an app and works offline.</span>`}</span>
      ${installEvt ? `<button class="btn sm primary" type="button" data-act="install">Install</button>` : ""}
      <button class="x sm" type="button" data-act="noinstall" aria-label="Dismiss">${icon("x")}</button></div>` : "";
  const tn = tonightPool(3);
  const tonight = tn.length ? `<button class="tonight-card" type="button" data-act="tonight">
      <span class="tn-fan">${tn.filter(t => t.p).slice(0, 3).map(t => img(POSTER_SM + t.p, "", true)).join("")}</span>
      <span class="tn-txt"><span class="eyebrow gold">Tonight${c.together ? `, for ${who}` : ""}</span><b>${c.together ? "What should we watch?" : "What should I watch?"}</b><span>From what ${c.together ? "you both" : "you"} can watch right now, for the time you've got.</span></span>
      <span class="qr-go">${icon("play")}</span></button>` : "";
  // Shortcuts to the things people come back for, in one compact block instead of a stack of big cards.
  const bill = billOf(p);
  const tiles = [
    {act: "compare", ic: "sliders", c: "#5b8cff", t: "Compare", s: "Two services side by side"},
    {href: "#spend", ic: "wallet", c: "var(--good)", t: hhBillAll() ? money(hhBillAll()) + "/mo" : "Spend", s: hhBillAll() ? (S.profiles.length > 1 ? "Household bill" : "Your bill") : "Plan the year"},
    sportTile(),
  ].filter(Boolean);
  const quick = `<nav class="quick" aria-label="Shortcuts">${tiles.map(x => `${x.href ? `<a href="${x.href}"` : `<button type="button" data-act="${x.act}"`} class="qk" style="--c:${x.c}">
      <span class="qk-ic">${icon(x.ic)}</span><span class="qk-t"><b>${x.t}</b><small>${x.s}</small></span>${x.href ? "</a>" : "</button>"}`).join("")}</nav>`;
  return `<p class="hello">${greeting()}, ${esc(p.name)}</p>
    ${install}
    ${howWasIt()}
    ${row({title: "Continue watching", items: watching, next: true})}
    ${tonight}
    ${keepOrCancel()}
    <section class="hero-wrap">${hero}${freeNote}</section>
    ${startHere()}
    ${quick}
    <div class="filterbar">${typeSeg()}</div>
    ${(() => { const o = others(); if (!o.length) return ""; const both = p.list.filter(k => o.some(x => x.list.includes(k))).map(k => DATA.byKey.get(k)).filter(t => t && typed(t));
      return row({eyebrow: `You and ${esc(o.filter(x => both.some(t => x.list.includes(key(t)))).map(x => x.name).join(" and ") || o[0].name)}`, gold: true, title: "You both want to watch", items: both}); })()}
    ${row({id: "toppicks", eyebrow: c.together ? "For " + groupName() : "For you", gold: true, title: "Top picks", sub: c.liked.size ? "The best-rated titles for your taste, on any service" : "", items: best(() => true, 30), big: true})}
    ${V.type !== "m" ? row({eyebrow: "New seasons, next 2 months", title: "Coming back", sub: "Shows you've watched or listed come first", items: comingBack, note: t => airing(t).short}) : ""}
    ${newRow()}
    ${top10Rows()}
    ${because}
    ${(() => { const w = watching.find(t => !t.lite); if (!w) return "";
      const items = ranked.filter(t => t !== w && t.t === "s" && typed(t) && t.g.filter(g => w.g.includes(g)).length >= Math.min(2, w.g.length)).slice(0, 20);
      return row({eyebrow: "Because you're watching", title: esc(w.n), items}); })()}
    ${row({eyebrow: "Under the radar", gold: true, title: "Hidden gems", sub: "Rated highly by the people who've seen them, but few have",
      items: best(t => t.ir >= 7.5 && (t.r || 0) >= 7.3 && t.iv >= 2000 && t.iv < 25000 && fresh(t))})}
    ${servicesGrid()}`;
}

// Free trial? The first charge comes when the trial ends, so that's the renewal to plan around.
function trialSheet(id) {
  const sv = DATA.svc[id];
  openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button>
    <div class="sbody plain"><div><span class="eyebrow gold">${esc(sv.name)}</span><h2 class="sh2">Started a free trial?</h2></div>
      <p>${esc(sv.name)} offers ${sv.trial} days free to new members. If you're on the trial, the first payment comes when it ends, and that's when to switch.</p>
      <div class="row-btns"><button class="btn primary" type="button" data-act="trial" data-arg="${id}|${sv.trial}">Yes, ${sv.trial} days free</button><button class="btn" type="button" data-act="trial" data-arg="${id}|0">No, I'm paying now</button></div>
    </div>`, "mini");
}
// After a change the partner's phone should know about: a toast with a button to send them an update.
function nudgePartner(text) {
  const o = others()[0];
  if (!o) return note(text, "");
  const el = document.createElement("div");
  el.className = "toast plain undo";
  el.innerHTML = `<b>${esc(text)}</b><button type="button" data-act="tellpartner">Tell ${esc(o.name)}</button>`;
  document.getElementById("toasts").appendChild(el);
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 450); }, 8000);
}

// The film started from Tonight, asked about once a couple of hours have passed (or the next day).
function howWasIt() {
  const p = me(), x = p.tonight, t = x && DATA.byKey.get(x.k);
  if (!t || p.log[x.k]) { if (x && p.log[x.k]) { delete p.tonight; save(); } return ""; }
  if (x.d === GAME.today() && Date.now() - (x.at || 0) < 2 * 3600e3) return "";
  return `<section class="hww">${t.p ? img(POSTER_SM + t.p, "", true) : ""}<div><span class="eyebrow gold">Last time you started</span><h2>How was ${esc(t.n)}?</h2>
    <div class="qa-stars">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-act="hww" data-arg="${x.k}|${n}" aria-label="${n} star${n > 1 ? "s" : ""}">${icon("star")}</button>`).join("")}</div>
    <button class="textlink" type="button" data-act="hww" data-arg="${x.k}|0">Didn't watch it</button></div></section>`;
}

// Start here: the first few things that make the picks good, ticked off as they happen.
// Shown to a new profile until done or dismissed.
function startHere() {
  const p = me();
  if (p.startDone || p.shared) return "";
  const rated = Object.values(p.log).filter(e => e.r).length;
  const steps = [
    {done: rated >= 5, act: "quick", t: "Rate five you've already seen", s: rated ? `${rated} of 5 so far` : "Stars teach it your taste"},
    {done: p.list.length >= 3, act: "toprow", t: "Save three to your watchlist", s: p.list.length ? `${p.list.length} of 3 so far` : "Tap a poster, then Watchlist"},
    {done: !!(p.owned.length || p.seenSpend || others().some(o => o.owned.length)), href: "#spend", t: "Tick what you already pay for", s: "So it suggests what to add, not what you have"},
    {done: !!p.sentOn, act: "sendpicks", t: others().length ? `Send ${esc(others()[0].name)} your picks back` : "Share with your partner", s: others().length ? "So both phones give the same answer" : "Optional: send a link and plan together", opt: !others().length},
  ];
  // The optional step doesn't count: someone on their own is done once the other three are.
  const need = steps.filter(x => !x.opt), n = need.filter(x => x.done).length;
  if (n === need.length) return "";
  return `<section class="start" aria-label="Start here">
    <div class="start-h"><span class="eyebrow gold">Start here · ${n} of ${need.length} done</span><button class="x sm" type="button" data-act="startdone" aria-label="Hide these tips">${icon("x")}</button></div>
    <div class="start-bar"><i style="width:${n / need.length * 100}%"></i></div>
    <ol>${steps.map(x => `<li class="${x.done ? "done" : ""}">${x.href ? `<a href="${x.href}">` : `<button type="button" data-act="${x.act}">`}
      <span class="tick">${x.done ? icon("check") : ""}</span><span><b>${x.t}</b><small>${x.s}</small></span>${x.done ? "" : icon("chev")}${x.href ? "</a>" : "</button>"}</li>`).join("")}</ol>
    ${importNudge()}
  </section>`;
}

// Keep or cancel: the paid service you have that renews soonest (within 10 days), what's left to watch
// only there, and a plain verdict. "Keep it" hides the card until the renewal after.
function keepOrCancel() {
  const p = me();
  const due = p.owned.filter(id => DATA.svc[id] && !DATA.svc[id].free).map(id => ({id, r: nextRenewal(p, id)}))
    .filter(x => x.r && daysTo(x.r) <= 7 && !S.profiles.some(o => o.keep?.[x.id] === x.r)).sort((a, b) => a.r.localeCompare(b.r))[0];
  if (!due) return "";
  // Shows part-way through decide it (anyone in the household); unstarted watchlist titles can wait for the plan to bring it back.
  const s = DATA.svc[due.id], keepers = new Set([...C.c.owned].filter(id => id !== due.id).concat(DATA.services.filter(x => x.free).map(x => x.id)));
  const onlyHere = t => t.s.includes(due.id) && !t.s.some(id => keepers.has(id));
  const going = S.profiles.flatMap(o => Object.entries(o.log).filter(([, e]) => e.s === "p").map(([k, e]) => ({t: DATA.byKey.get(k), e})))
    .filter((x, i, a) => x.t && onlyHere(x.t) && !upNextDone(x.t, x.e) && a.findIndex(y => y.t === x.t) === i);
  const listed = [...new Set(S.profiles.flatMap(o => o.list))].map(k => DATA.byKey.get(k)).filter(t => t && onlyHere(t));
  const mins = going.reduce((a, x) => a + leftOf(x.t, x.e, GAME.minutes), 0);
  const h = Math.max(1, Math.round(mins / 60)), n = daysTo(due.r), price = p.yearly[due.id] || GAME.priceOf(p, DATA, due.id);
  const when = n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`;
  const next = C.months?.[0]?.s;
  // Cancelling only to pick it again next month helps nobody: check the plan without it.
  const without = new Set([...C.c.owned].filter(id => id !== due.id));
  const alt = due.id !== C.done?.id ? plan({...C.c, owned: without, held: new Map()}, 1)[0] : null;
  const keeps = rotationKeepsNow(due.id);                  // the plan's answer for this renewal, so Discover and Spend agree
  const back = keeps ?? (!!alt && alt.s.id === due.id && alt.listed + alt.going > 0);
  const wait = listed.length ? ` ${plural(listed.length, "title")} on your watchlist can wait: it will come round again.` : "";
  const verdict = back && !going.length ? (keeps ? `It's still the best value for what's on your watchlists, so the plan keeps it another month.` : `It would be the pick again within a month for what's on your watchlists, so keeping it is simpler than cancelling and rejoining.`)
    : !going.length ? `Nobody's part-way through anything that's only on ${esc(s.name)}. Cancel before ${shortDate(due.r)} and save ${money(price)}${next && next !== s && !C.c.owned.has(next.id) ? `, then switch to <b>${esc(next.name)}</b>${C.months[0].mo > 0 ? ` in ${rotMonthName(C.months[0].mo)}` : ""}` : ""}.${wait}`
    : (keeps === null ? h <= Math.max(3, n * 2) : !keeps) ? `${plural(going.length, "show")} in progress only here, about ${plural(h, "hour")} left. Finish by ${shortDate(due.r)}, then cancel.${wait}`
    : `${plural(going.length, "show")} in progress only here, about ${plural(h, "hour")} left. Worth another month.`;
  const items = [...going.map(x => x.t), ...listed];
  return `<section class="koc" style="--c:${s.color}">
    <div class="koc-h"><span class="sw"></span><div><span class="eyebrow">Keep or cancel?</span><h2>${esc(s.name)} renews ${when}</h2><small>${money(price)}${p.yearly[due.id] ? " for the year" : ""} on ${shortDate(due.r)}</small></div></div>
    <p>${verdict}</p>
    ${items.length ? `<div class="koc-thumbs">${items.slice(0, 7).map(t => `<button type="button" data-open="${key(t)}" aria-label="${esc(t.n)}">${t.p ? img(POSTER_SM + t.p) : `<span>${esc(t.n)}</span>`}</button>`).join("")}${items.length > 7 ? `<span class="more">+${items.length - 7}</span>` : ""}</div>` : ""}
    <div class="koc-btns">
      <button class="btn sm${back && !going.length ? " primary" : ""}" type="button" data-act="keep" data-arg="${due.id}|${due.r}">Keep it</button>
      ${n > 1 ? `<button class="btn sm" type="button" data-act="remind" data-arg="${due.id}">${icon("calendar")}Remind me</button>` : ""}
      <button class="btn sm${going.length || back ? "" : " primary"}" type="button" data-act="cancelled" data-arg="${due.id}">I've cancelled it</button>
    </div>
    ${s.cancel ? `<a class="textlink koc-how" href="${esc(s.cancel)}" target="_blank" rel="noopener">How to cancel ${esc(s.name)}${s.keeps ? ": you keep it until " + shortDate(due.r) : ""}${icon("chev")}</a>` : ""}</section>`;
}
const upNextDone = (t, e) => { const pr = progressOf(t, e); return pr && pr.pct >= 1; };

// Every service as one tile: what's there for you, and what it costs. Tapping opens the service.
function servicesGrid() {
  const {toAdd, have, free, pickR, c} = C;
  const max = Math.max(1, ...[...toAdd, ...have, ...free].map(r => r.good));
  const tile = r => `<button type="button" class="svt${r.s.id === C.pick ? " pick" : ""}" data-act="all" data-arg="${r.s.id}" style="--c:${r.s.color}">
      <span class="svt-n">${esc(r.s.name)}</span>
      <span class="svt-tag">${r === pickR ? "This month's pick" : r.s.free ? "Free" : r.owned ? "You have it" : r.s.from ? money(r.s.from) + "/mo" : ""}</span>
      <span class="svt-bar"><i style="width:${Math.max(2, r.good / max * 100)}%"></i></span>
      <span class="svt-s"><b>${fmt(r.good)}</b> great ${c.liked.size ? "for you" : "titles"}</span></button>`;
  return `<section class="row" id="services"><div class="rh"><div><span class="eyebrow">Tap one to see what's on</span><h2>Every service</h2></div>
      <button class="btn sm" type="button" data-act="compare">${icon("sliders")}Compare</button></div>
    <div class="svgrid">${[...toAdd, ...have].map(tile).join("")}</div>
    <span class="eyebrow svfree">Free</span>
    <div class="svgrid">${free.map(tile).join("")}</div></section>`;
}

// Netflix's own weekly Top 10 for Australia.
function top10Rows() {
  const T = DATA.top10; if (!T?.top?.length) return "";
  const wk = new Date(T.week + "T12:00").toLocaleDateString("en-AU", {day: "numeric", month: "short"});
  return ["s", "m"].map(kind => {
    const hits = T.top.filter(x => x.cat === kind && x.k && DATA.byKey.get(x.k) && okForGroup(DATA.byKey.get(x.k)));
    return hits.length ? row({eyebrow: `Netflix Australia · week to ${wk}`, title: kind === "s" ? "Top 10 series" : "Top 10 films", items: hits.map(x => DATA.byKey.get(x.k)), rank: hits.map(x => x.rank), services: false}) : "";
  }).join("");
}

function stackUp() {
  const {toAdd, have, free, pickR, c} = C;
  const max = Math.max(1, ...[...toAdd, ...have, ...free].map(r => r.good));
  const bar = (r, cls) => `<li><a class="${cls}" href="#${r.s.id}" style="--c:${r.s.color}"><span class="sw"></span><span class="nm">${esc(r.s.name)}</span>
      <span class="track"><i style="width:${r.good / max * 100}%"></i></span><span class="n">${fmt(r.good)}</span><span class="pr">${r.s.free ? "Free" : r.owned ? "Have it" : r.s.from ? money(r.s.from) : "?"}</span></a></li>`;
  return `<section class="stack"><header><div><span class="eyebrow">Great titles ${c.liked.size ? "for your taste" : "overall"}</span><h2 class="h2">How they stack up</h2></div><button class="btn sm" type="button" data-act="compare">${icon("sliders")}Compare two</button></header>
    <ol class="bars"><li class="cap">Paid</li>${[...toAdd, ...have].map(r => bar(r, (r === pickR ? "top" : "") + (r.owned ? " have" : ""))).join("")}</ol>
    <ol class="bars"><li class="cap">Free</li>${free.map(r => bar(r, "")).join("")}</ol>
    <p class="note">Rated 7 or more, and not already free or on a service you have.</p></section>`;
}

function valueBlock(compact) {
  const v = GAME.value(me(), DATA, C.pick).filter(x => C.c.owned.has(x.s.id));
  if (!v.length) return "";
  const verdict = x => x.n === 0 ? ["bad", "Nothing watched yet"]
    : x.each === null ? ["", "Price unknown"] : x.each <= 3 ? ["good", "Great value"] : x.each <= 6 ? ["ok", "Fair value"] : ["bad", "Pricey so far"];
  return `<section class="row"><div class="rh"><div><span class="eyebrow">${monthName()} so far</span><h2>Value for money</h2></div><a class="textlink" href="#spend">${compact && billOf(me()).total ? `Your bill ${money(billOf(me()).total)}` : "Spend"}${icon("chev")}</a></div>
    <p class="rsub">What each service is costing you per title you've actually watched this month.</p>
    <div class="rail vrail">${v.map(x => { const [cls, txt] = verdict(x); return `<div class="vcard ${cls}" style="--c:${x.s.color}">
      <span class="vh"><span class="sw"></span>${esc(x.s.name)}</span>
      <b class="vnum">${x.each !== null ? money(x.each) : "–"}<small>${x.each !== null ? " a title" : ""}</small></b>
      <span class="vsub">${plural(x.n, "title")} · ${x.price ? money(x.price) + "/month" : "price unknown"}</span>
      <span class="vtag">${txt}</span></div>`; }).join("")}</div></section>`;
}

function vService() {
  const {per, c} = C;
  const r = per.find(x => x.s.id === V.expanded);
  if (!r) { V.expanded = null; return vHome(); }
  const list = r.match;
  return `<section class="row">
    <div class="backrow"><button class="btn" type="button" data-act="back">${icon("back")}Back</button>${typeSeg()}<button class="btn sm" type="button" data-act="compare" data-arg="${r.s.id}">Compare</button></div>
    <div class="rh"><div><span class="eyebrow${r.owned || r.s.free ? "" : " gold"}">${r.s.free ? "Free to watch" : r.owned ? "You have this" : "From " + (r.s.from ? money(r.s.from) : "?") + " a month"}</span><h2 class="xl"><span class="sw" style="--c:${r.s.color}"></span>${esc(r.s.name)}</h2></div></div>
    <p class="rsub">${plural(list.length, "title")} ${c.liked.size ? "for your taste" : ""}, best first · ${esc(r.s.tiers)}</p>
  </section>
  ${row({eyebrow: `New on ${esc(r.s.name)}`, gold: true, title: "Just added", services: false,
    items: DATA.titles.filter(t => isNew(t, [r.s.id]) && C.typed(t)).sort((a, b) => addedTo(b)[r.s.id].localeCompare(addedTo(a)[r.s.id]) || b.pop - a.pop).slice(0, 24),
    note: t => `Added ${shortDate(addedTo(t)[r.s.id])}`})}
  ${V.type !== "m" ? row({eyebrow: `Returning to ${esc(r.s.name)}`, title: "Coming back", services: false,
    items: DATA.titles.filter(t => t.s.includes(r.s.id) && airing(t)?.premiere && airing(t).n <= 90 && airing(t).n >= -6).sort((a, b) => a.nx.localeCompare(b.nx)).slice(0, 24),
    note: t => airing(t).short}) : ""}
  <section class="row">
    <div class="rh"><div><span class="eyebrow">Everything${c.liked.size ? " for your taste" : ""}</span><h2>Best first</h2></div></div>
    <div class="grid">${list.slice(0, V.shown).map(t => card(t, {services: false})).join("")}</div>
    ${list.length > V.shown ? `<div class="center"><button class="btn" type="button" data-act="more">Show more · ${fmt(list.length - V.shown)} left</button></div>` : ""}
  </section>`;
}

/* ============================== Search ============================== */
// Moods: plain-English ways in, built from genre mixes.
const VIBES = [
  ["feel", "Feel-good", "#ffd84a", (has, t) => has("Comedy", "Family", "Animation", "Romance", "Music") && !has("Horror", "Thriller", "Crime", "War") && certGroup(t.c) !== "adult" && (t.r || 0) >= 6.8],
  ["tense", "Edge of your seat", "#ff5a5a", has => has("Thriller", "Horror", "Mystery")],
  ["mind", "Mind-bending", "#8b7bff", has => has("Sci-Fi", "Fantasy") && has("Mystery", "Thriller")],
  ["laugh", "Laugh out loud", "#ffa94d", has => has("Comedy") && !has("Drama", "Horror", "Crime")],
  ["true", "Real life and history", "#4cc9a0", has => has("Documentary", "History")],
  ["date", "Date night", "#ff7eb6", has => has("Romance") && !has("Horror", "Animation", "Kids")],
  ["family", "Family night", "#5b8cff", (has, t) => kidSafe(t)],
];
function moodFn(id) {
  const m = VIBES.find(x => x[0] === id); if (!m) return () => true;
  const gi = Object.fromEntries(DATA.genres.map((g, i) => [g, i]));
  return t => m[3]((...names) => names.some(n => t.g.includes(gi[n])), t);
}
function vSearch() {
  if (V.list) return vList();
  return `<div class="searchbar" id="sbar">
      <label class="search">${icon("search")}<input type="search" id="q" placeholder="Search any film or show" aria-label="Search shows and films" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><button class="clear" type="button" id="qx" aria-label="Clear search" hidden>${icon("x")}</button></label>
    </div>
    <div class="filters">${typeSeg()}<button class="chip sm fbtn${filterCount() ? " on" : ""}" type="button" id="fopen">${icon("sliders")}Filter and sort${filterCount() ? `<i>${filterCount()}</i>` : ""}</button></div>
    <div class="chips scrollx" id="gchip"></div><span class="sr" id="srlive" role="status" aria-live="polite"></span>
    <div id="results"></div>`;
}
function bindSearch() {
  if (V.list) return bindList();
  const q = $("#q"), qx = $("#qx");
  q.value = V.q; qx.hidden = !V.q;
  let qt = null;
  q.oninput = () => {
    V.q = q.value; V.shown = 60; qx.hidden = !V.q;
    if (V.q && (V.mood || V.genre !== null || V.person)) { V.mood = null; V.genre = null; V.person = null; }
    clearTimeout(qt); qt = setTimeout(() => { drawResults(); updateSearchMeta(); }, 120);   // don't redraw on every keystroke
  };
  q.onkeydown = e => { if (e.key === "Enter") { rememberSearch(V.q); clearTimeout(qt); V.q = q.value; drawResults(); updateSearchMeta(); const a = $(".answer"); if (a) { e.preventDefault(); a.click(); } else q.blur(); } if (e.key === "Escape" && V.q) { e.preventDefault(); qx.click(); } };
  qx.onclick = () => { V.q = ""; q.value = ""; qx.hidden = true; drawResults(); updateSearchMeta(); q.focus(); };
  $("#fopen").onclick = filtersSheet;
  q.addEventListener("change", () => rememberSearch(V.q));
  loadPeople(); loadAll();
  updateSearchMeta();
  drawResults();
}
function updateSearchMeta() {
  const g = $("#gchip"); if (!g) return;
  g.innerHTML = (V.mood ? `<button class="chip sm" type="button" id="mx" aria-label="Remove mood ${esc(VIBES.find(m => m[0] === V.mood)[1])}">${esc(VIBES.find(m => m[0] === V.mood)[1])}${icon("x")}</button>` : "")
    + (V.genre !== null ? `<button class="chip sm" type="button" id="gx" aria-label="Remove genre ${esc(DATA.genres[V.genre])}">${esc(DATA.genres[V.genre])}${icon("x")}</button>` : "")
    + (V.person ? `<button class="chip sm" type="button" id="px" aria-label="Remove person ${esc(V.person)}">${icon("users")}${esc(V.person)}${icon("x")}</button>` : "")
    + activeFilters().map(([k, , opts]) => `<button class="chip sm" type="button" data-fx="${k}" aria-label="Remove filter">${k === "min" ? `${V.f.src === "imdb" ? "IMDb" : "TMDB"} ${V.f.min}+` : esc(filterLabel(k, opts))}${icon("x")}</button>`).join("")
    + V.svcs.map(id => `<button class="chip sm" type="button" data-sx="${id}" aria-label="Remove ${esc(DATA.svc[id].name)}" style="--c:${DATA.svc[id].color}">${esc(DATA.svc[id].name)}${icon("x")}</button>`).join("")
    + (V.order !== "you" ? `<button class="chip sm" type="button" data-ox aria-label="Back to best for you first">${esc(ORDERS.find(o => o[0] === V.order)[1])}${icon("x")}</button>` : "")
    + (!V.hideSeen ? `<button class="chip sm" type="button" data-hx aria-label="Hide what you have seen again">Including seen${icon("x")}</button>` : "");
  g.hidden = !g.innerHTML;
  const fb = $("#fopen"); if (fb) { const n = filterCount(); fb.classList.toggle("on", !!n); fb.innerHTML = `${icon("sliders")}Filter and sort${n ? `<i>${n}</i>` : ""}`; }
  $$("[data-fx]", g).forEach(b => b.addEventListener("click", () => { V.f[b.dataset.fx] = F0[b.dataset.fx]; renderView(true); }));
  $$("[data-sx]", g).forEach(b => b.addEventListener("click", () => { V.svcs = V.svcs.filter(x => x !== b.dataset.sx); renderView(true); }));
  $("[data-ox]", g)?.addEventListener("click", () => { V.order = "you"; renderView(true); });
  $("[data-hx]", g)?.addEventListener("click", () => { V.hideSeen = true; renderView(true); });
  $("#gx")?.addEventListener("click", () => { V.genre = null; updateSearchMeta(); drawResults(); });
  $("#mx")?.addEventListener("click", () => { V.mood = null; updateSearchMeta(); drawResults(); });
  $("#px")?.addEventListener("click", () => { V.person = null; updateSearchMeta(); drawResults(); });
  $$(".filters .seg button").forEach(b => b.setAttribute("aria-pressed", V.type === b.dataset.arg));
}
function drawResults() {
  const box = $("#results"); if (!box) return;
  const p = me(), ql = norm(V.q);
  if (!ql && V.genre === null && !V.mood && !V.svcs.length && !V.person && !activeFilters().length && V.order === "you") {
    const used = new Set();
    const rec = S.recent || [];
    box.innerHTML = (rec.length ? `<section class="row recent"><div class="rh"><div><span class="eyebrow">On this ${/iPhone|iPad|Android/.test(navigator.userAgent) ? "phone" : "device"}</span><h2>Recent searches</h2></div><button class="textlink" type="button" id="rclear">Clear</button></div>
      <div class="chips">${rec.map(q => `<button class="chip sm" type="button" data-rq="${esc(q)}">${icon("search")}${esc(q)}</button>`).join("")}</div></section>` : "")
      + `<section class="row"><div class="rh"><div><span class="eyebrow">In the mood for</span><h2>Moods</h2></div></div>
      <div class="moods scrollx">${VIBES.map(([id, n, c]) => `<button class="mood" type="button" data-mood="${id}" style="--c:${c}">${esc(n)}</button>`).join("")}</div></section>`
      + listsBrowse()
      + `<section class="row"><div class="rh"><div><span class="eyebrow">Browse</span><h2>Genres</h2></div></div>
      <div class="gtiles">${DATA.genres.map((g, i) => {
        const pickT = C.ranked.concat(DATA.byVotes).find(t => t.g.includes(i) && t.b && !used.has(t));
        if (pickT) used.add(pickT);
        const n = DATA.titles.filter(t => t.g.includes(i)).length;
        return `<button class="gtile${C.c.liked.has(i) ? " mine" : ""}" type="button" data-act="genre" data-arg="${i}">${pickT ? `<img loading="lazy" class="${inC(BD + "w300" + pickT.b, "")}" src="${BD}w300${pickT.b}" alt=""${onl(BD + "w300" + pickT.b)}>` : ""}
          <span class="gname">${esc(g)}</span><span class="gn">${fmt(n)}${C.c.liked.has(i) ? " · your taste" : ""}</span></button>`;
      }).join("")}</div></section>`;
    $("#rclear")?.addEventListener("click", () => { S.recent = []; save(); drawResults(); });
    $$("[data-mood]", box).forEach(b => b.addEventListener("click", () => { V.mood = b.dataset.mood; V.shown = 60; updateSearchMeta(); drawResults(); scrollTo(0, 0); }));
    $$("[data-rq]", box).forEach(b => b.addEventListener("click", () => { V.q = b.dataset.rq; const qi = $("#q"); qi.value = V.q; $("#qx").hidden = false; drawResults(); updateSearchMeta(); }));
    return;
  }
  const hide = k => !ql && V.hideSeen && (p.log[k] || p.hidden.includes(k));   // a typed title always shows
  const person = V.person && PEOPLE ? PEOPLE.find(x => x.name === V.person) : null;
  if (V.person && !PEOPLE) { box.innerHTML = `<p class="none">Loading…</p>`; loadPeople(); return; }
  const pkeys = person ? new Set(person.keys) : null;
  const mood = moodFn(V.mood);
  let hits = DATA.titles.filter(t => (V.type === "all" || t.t === V.type) && (V.genre === null || t.g.includes(V.genre)) && (!V.mood || mood(t))
    && (!V.svcs.length || t.s.some(id => V.svcs.includes(id))) && !hide(key(t)) && (!pkeys || pkeys.has(key(t))));
  hits = hits.filter(filterFn()).filter(okForGroup);
  const ppl = ql && !V.person ? peopleMatching(ql) : [];
  const orders = {
    rated: (a, b) => (ratingOf(b) || 0) - (ratingOf(a) || 0) || (b.iv || b.v) - (a.iv || a.v),
    new: (a, b) => (b.y || 0) - (a.y || 0) || b.pop - a.pop,
    pop: (a, b) => b.pop - a.pop,
  };
  const Q = ql ? searchQuery(ql) : null, Y = Q?.Y;
  if (ql) {
    const {qa, qs} = Q.M, match = (n, t) => Q.test(t, n);
    hits = hits.filter(t => match(nm(t), t));
    // Titles beyond the catalogue: only when no catalogue-only filter is on (they have no genres or ratings).
    if (ALL && V.genre === null && !V.person && !activeFilters().some(([k]) => !["avail", "era"].includes(k))) {
      const inCat = new Set(hits);
      const f = filterFn();
      for (const x of ALL) if (x.t.lite && (Y && !Y.text ? x.n.includes(ql) : match(x.n, x.t)) && !inCat.has(x.t) && (V.type === "all" || x.t.t === V.type)
        && (!V.svcs.length || x.t.s.some(id => V.svcs.includes(id))) && !hide(key(x.t)) && f(x.t)) hits.push(x.t);
    }
    const rq = t => Q.rank(t);
    // Fame decides among close matches, so "lord of the rings" finds Fellowship, not the 1978 cartoon; an exact name
    // only wins when it's about as well known. Australian versions and what the household can watch get a nudge.
    const fame = t => Math.log10(t.v + 10) + (t.lite ? 0 : 0.5 + Math.min(1, t.pop / 100)) + (t.oc === "AU" ? 1.1 : 0) + (t.s.some(id => C.c.owned.has(id) || DATA.svc[id]?.free) ? 0.3 : 0);
    // A year on its own ("2019", "90s") browses that year, best for you first; a title named for it still leads.
    if (V.order === "you" && Y && !Y.text) { tasteSort(hits); const named = hits.filter(t => rq(t) <= 1); if (named.length) hits = [...named, ...hits.filter(t => rq(t) > 1)]; }
    else if (V.order === "you") { const R = new Map(hits.map(t => [t, -(fame(t) + [3.2, 1.5, 0.8, 0][rq(t)])])); hits.sort((a, b) => R.get(a) - R.get(b)); }
    else hits.sort(orders[V.order]);
  } else if (V.order !== "you") hits.sort(orders[V.order]);
  else tasteSort(hits);
  const orderLabel = {you: "Best for you first", rated: `Top rated on ${V.f.src === "imdb" ? "IMDb" : "TMDB"} first`, new: "Newest first", pop: "Most popular first"}[V.order];
  const pplHtml = ppl.length ? `<section class="row"><div class="rh"><div><span class="eyebrow">Cast and crew</span><h2>People</h2></div></div>
      <div class="chips people">${ppl.map(x => `<button class="chip" type="button" data-person="${esc(x.name)}">${icon("users")}${esc(x.name)}<small>${x.keys.length}</small></button>`).join("")}</div></section>` : "";
  const lead = n => norm(n).replace(/^(the|a|an) /, "");
  // Typing a person's full name shows their titles straight away.
  const exactP = ql && ppl[0] && ppl[0].n === ql ? ppl[0] : null;
  const personRow = exactP ? row({eyebrow: "With", title: esc(exactP.name), items: exactP.keys.map(k => DATA.byKey.get(k)).filter(t => t && okForGroup(t)).sort((a, b) => b.v - a.v).slice(0, 24)}) : "";
  const qa_ = (Object.hasOwn(ALIAS, ql) ? ALIAS[ql] : ql), h0 = ql && ppl[0] && ppl[0].n === ql ? null : hits[0];
  const isTop = (q, t) => (q.length >= 3 && (norm(t.n).startsWith(q) || lead(t.n).startsWith(q.replace(/^(the|a|an) /, "")) || squash(norm(t.n)).startsWith(squash(q)))) || norm(t.n) === q;
  const yt = Y?.text && (Object.hasOwn(ALIAS, Y.text) ? ALIAS[Y.text] : Y.text);
  const top = h0 && (isTop(qa_, h0) || (yt && Q.inYear(h0) && isTop(yt, h0))) ? h0 : null;
  const ans = top ? (() => { const w = whereLine(top); return `<button class="answer${w.yes ? " yes" : " no"}" type="button" data-open="${key(top)}">
      <span class="poster">${top.p ? img(POSTER_SM + top.p, "", true) : `<span class="ph">${esc(top.n)}</span>`}</span>
      <span class="an-txt"><span class="eyebrow">${top.t === "m" ? "Film" : "Series"}${top.y ? ` · ${top.y}` : ""}</span><b>${esc(top.n)}</b>
        <span class="an-where">${icon(w.yes ? "check" : "x")}${esc(w.text)}</span>
        ${w.yes ? `<span class="an-svcs">${[...w.on].sort((a, b) => svcRank(a) - svcRank(b)).map(s => `<span class="on1" style="--c:${s.color}">${esc(s.name)}<small>${s.free ? "Free" : hasLabel(s.id) || money(s.from) + "/mo"}</small></span>`).join("")}</span>` : ""}</span>
      ${icon("chev")}</button>`; })() : "";
  const live = $("#srlive"); if (live) { clearTimeout(drawResults.t); const msg = !ql ? "" : hits.length ? `${plural(hits.length, "result")}${top ? `. ${top.n}: ${whereLine(top).text}` : ""}` : !ALL && !allFailed ? "Searching" : allFailed ? "Couldn't search everything just now" : "No results";
    drawResults.t = setTimeout(() => { live.textContent = msg; }, 600); }
  const dmLine = ql && !top && hits.length && !ppl.length && !Y ? (dm => dm && !hits.slice(0, 3).includes(dm) ? `<p class="none dym">Did you mean <button class="textlink" type="button" id="dym">${esc(dm.n)}${dm.y ? ` (${dm.y})` : ""}</button>?</p>` : "")(didYouMean(ql)) : "";
  box.innerHTML = dmLine + colAnswer(ql, ans, top) + personRow + pplHtml + (hits.length > (top ? 1 : 0) ? `<section class="row"><div class="rh"><div><span class="eyebrow">${Y && hits.some(t => !Q.M.match(nm(t))) ? `${esc(Y.label)} · ` : ""}${person ? `With ${esc(person.name)} · ` : ""}${V.genre !== null ? esc(DATA.genres[V.genre]) + " · " : ""}${orderLabel}</span><h2>${top ? (hits.length > 1 ? `${plural(hits.length - 1, "more result")}` : "") : plural(hits.length, "result")}</h2></div></div>
      <div class="grid">${hits.slice(top ? 1 : 0, V.shown).map(t => card(t)).join("")}</div>
      ${hits.length > V.shown ? `<div class="center"><button class="btn" type="button" id="smore">Show more · ${fmt(hits.length - V.shown)} left</button></div>` : ""}</section>`
    : top || ppl.length ? "" : ql && (activeFilters().length || V.svcs.length || V.type !== "all") ? `<p class="none">Nothing matches “${esc(V.q.trim())}” with your filters. <button class="textlink" type="button" id="fclr">Clear the filters</button></p>`
    : !ALL && ql && !allFailed ? `<p class="none">Searching everything…</p>` : !ALL && ql && allFailed ? `<p class="none">Couldn't search every title just now. Check your connection and try again.</p>` : (() => { const dm = ql && !Y ? didYouMean(ql) : null;
      return dm ? `<p class="none">Nothing matches “${esc(V.q.trim())}”. Did you mean <button class="textlink" type="button" id="dym">${esc(dm.n)}${dm.y ? ` (${dm.y})` : ""}</button>?</p>`
        : `<p class="none">Nothing matches${V.q ? ` “${esc(V.q.trim())}”` : ""}.${ql ? ` Check the spelling. If it's right, it isn't on any of the ${DATA.services.length} services in Australia.` : " Try fewer filters."}</p>`; })());
  $(".people", box)?.addEventListener("click", e => { const b = e.target.closest("[data-person]"); if (b) { V.person = b.dataset.person; V.q = ""; $("#q").value = ""; $("#qx").hidden = true; V.shown = 60; updateSearchMeta(); drawResults(); scrollTo(0, 0); } });
  $("#smore")?.addEventListener("click", () => { V.shown += 60; drawResults(); });
  $("#fclr")?.addEventListener("click", () => { V.f = {...F0, src: V.f.src}; V.svcs = []; V.type = "all"; V.shown = 60; renderView(true); });
  $("#dym")?.addEventListener("click", () => { const dm = didYouMean(ql); if (!dm) return; V.q = dm.n; $("#q").value = dm.n; $("#qx").hidden = false; drawResults(); updateSearchMeta(); });
}
// Best for you: taste score, plus a nudge for what the household can watch now.
function tasteSort(hits) {
  const can = t => t.s.some(id => DATA.svc[id]?.free || C.c.owned.has(id)) ? 1.2 : 0;
  const s = new Map(hits.map(t => [t, (C.score(t) ?? (t.r || 5) * 0.7 + Math.log10(t.v + 10) * 0.9) + can(t)]));
  hits.sort((a, b) => s.get(b) - s.get(a));
}
// A year typed into search: "dune 2021", "2019", "90s", "1990s", "2015-2020". Returns the range and what's left.
function yearsIn(ql) {
  let lo = null, hi = null, label = "", n = 0;
  const rest = ql.split(" ").filter(w => {
    let a = null, b = null, m;
    if (/^(19|20)\d\d$/.test(w) && +w <= THIS_YEAR + 3) a = b = +w;
    else if ((m = w.match(/^((?:19|20)?)(\d)0s$/))) { a = m[1] ? +(m[1] + m[2] + "0") : (+m[2] <= 3 ? 2000 : 1900) + +m[2] * 10; b = a + 9; }
    if (a === null) return true;
    if (n === 0) { lo = a; hi = b; label = a === b ? `Released ${a}` : `Released in the ${a}s`; }
    else if (n === 1 && lo === hi && a === b && a !== lo) { lo = Math.min(lo, a); hi = Math.max(hi, b); label = `Released ${lo}–${hi}`; }   // "2015 2020" is a range
    else return true;
    n++; return false;
  });
  return lo === null ? null : {lo, hi, label, text: rest.join(" ")};
}
// How a search matches titles: by name, or by a typed year plus whatever's left of the name.
const sqMemo = new Map();
function searchQuery(ql) {
  if (sqMemo.has(ql)) return sqMemo.get(ql);
  const mk = q => {
    const qa = Object.hasOwn(ALIAS, q) ? ALIAS[q] : q, qs = squash(qa), words = qa.split(" ").filter(w => w.length > 1);
    const short = qa.length <= 3;     // "up", "it": match the start of a word, not the middle of "Supernatural"
    const match1 = n => short ? (" " + n).includes(" " + qa) : n.includes(qa) || (qs.length >= 3 && sqIn(n, qs)) || (words.length > 1 && words.every(w => n.includes(w)));
    const match = n => match1(n) || (qa !== q && (n.includes(q) || sqIn(n, squash(q))));
    const rank = t => { const n = nm(t), b = n.replace(/^(the|a|an) /, ""); return n === qa || n === qa + " australia" ? 0 : b === qa || squash(n) === qs ? 1 : n.startsWith(qa) || b.startsWith(qa) || squash(n).startsWith(qs) ? 2 : 3; };
    return {qa, qs, match, rank};
  };
  const M = mk(ql), Y = yearsIn(ql), MY = Y?.text ? mk(Y.text) : null;
  const inYear = t => !!Y && t.y >= Y.lo && t.y <= Y.hi;
  const byYear = (t, n) => inYear(t) && (!MY || MY.match(n));
  const r = {M, Y, inYear,
    test: (t, n = nm(t)) => M.match(n) || byYear(t, n),
    rank: t => Math.min(M.rank(t), MY && inYear(t) ? MY.rank(t) : 3)};
  if (sqMemo.size > 50) sqMemo.clear();
  sqMemo.set(ql, r); return r;
}
// Nearest title by spelling (edit distance), for typos like "brekaing bad". Best-known wins a tie.
const dymMemo = new Map();
function didYouMean(q) {
  if (q.length < 3) return null;
  if (dymMemo.has(q + !!ALL)) return dymMemo.get(q + !!ALL);
  const r = dymFind(q); dymMemo.set(q + !!ALL, r); return r;
}
function dymFind(q) {
  q = Object.hasOwn(ALIAS, q) ? ALIAS[q] : q;
  const max = q.length <= 5 ? 1 : q.length <= 10 ? 2 : 3;
  let PP = new Uint16Array(256), P = new Uint16Array(256), Q = new Uint16Array(256);
  // Optimal string alignment distance: insert, delete, substitute, or swap two neighbouring letters, each one edit.
  const dist = (a, b) => { if (Math.abs(a.length - b.length) > max || b.length > 250) return 99; let pp = PP, prev = P, cur = Q; for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) { cur[0] = i; let low = i; const ca = a.charCodeAt(i - 1);
      for (let j = 1; j <= b.length; j++) { let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca === b.charCodeAt(j - 1) ? 0 : 1));
        if (i > 1 && j > 1 && ca === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === b.charCodeAt(j - 1)) v = Math.min(v, pp[j - 2] + 1);
        cur[j] = v; if (v < low) low = v; }
      if (low > max) return 99; const x = pp; pp = prev; prev = cur; cur = x; }
    return prev[b.length]; };
  const ok = t => (V.type === "all" || t.t === V.type) && (!V.svcs.length || t.s.some(id => V.svcs.includes(id))) && okForGroup(t);
  let best = null, bd = max + 1;
  const pool = ALL ? DATA.titles.concat(ALL.filter(x => x.t.lite).map(x => x.t)) : DATA.titles;
  for (const t of pool) { if (!ok(t)) continue; const n = nm(t), d = Math.min(dist(q, n), dist(squash(q), squash(n))); if (d < bd || d === bd && best && t.v > best.v) { best = t; bd = d; } }
  return bd <= max ? best : null;
}

/* ============================== My shows ============================== */
function vShelf() {
  const p = me(), g = C.game;
  const logged = Object.entries(p.log).map(([k, e]) => ({k, e, t: DATA.byKey.get(k)})).filter(x => x.t);
  const lists = {
    list: p.list.map(k => DATA.byKey.get(k)).filter(Boolean),
    watching: logged.filter(x => x.e.s === "p").sort((a, b) => b.e.d.localeCompare(a.e.d)),
    watched: logged.filter(x => x.e.s === "w"),
    hidden: p.hidden.map(k => DATA.byKey.get(k)).filter(Boolean),
  };
  const upcoming = upcomingFor(p);
  const tabs = [["list", "Watchlist", lists.list.length], ["watching", "Watching", lists.watching.length], ["upcoming", "Upcoming", upcoming.length], ["watched", "Watched", lists.watched.length]];
  const n = g.counts;
  const head = `<section class="shelf-head">
      <div class="shstats">
        <div><b>${fmt(n.watched)}</b><span>Watched</span></div>
        <div><b>${fmt(n.hours)}<small>h</small></b><span>Hours</span></div>
        <div><b>${n.avg ? n.avg.toFixed(1) : "–"}<small>★</small></b><span>Avg rating</span></div>
        <div><b>${fmt(n.watching)}</b><span>Watching</span></div>
      </div>
    </section>`;
  const stale = C.others.filter(o => o.shared && o.sharedOn && GAME.daysSince(o.sharedOn) > 14);
  const staleNote = stale.length ? `<p class="stale">${icon("clock")}<span>${esc(stale.map(o => o.name).join(" and "))}'s picks are from ${esc(stale.map(o => new Date(o.sharedOn + "T12:00").toLocaleDateString("en-AU", {day: "numeric", month: "short"})).join(", "))}. Ask for a fresh link from their profile, "Send my picks".</span></p>` : "";
  const together = C.others.length ? staleNote + `<section class="tmatch">${C.others.map(o => { const m = GAME.tasteMatch(p, o, DATA); return `<div class="tm${m.pct === null ? " pending" : ""}">
      <span class="tm-av">${avatar(p, "sm")}${avatar(o, "sm")}</span>
      <span class="tm-txt"><b>${m.pct !== null ? `You and ${esc(o.name)} agree ${m.pct}% of the time` : `How often you and ${esc(o.name)} agree`}</b><span>${m.pct !== null ? `You and ${esc(o.name)}, over ${plural(m.n, "title")} you've both rated` : `Rate ${3 - m.n} more title${3 - m.n === 1 ? "" : "s"} you've both seen`}</span></span>
      ${m.pct !== null ? `<span class="tm-ring">${ring(m.pct / 100, 56, 5, m.pct >= 80 ? "var(--good)" : "var(--gold)")}<b>${m.pct}</b></span>` : ""}</div>`; }).join("")}</section>
    ${C.others.map(o => row({eyebrow: `${esc(o.name)} wants to watch`, title: "Their list", items: o.list.map(k => DATA.byKey.get(k)).filter(t => t && !p.log[key(t)])})).join("")}` : "";
  const seg = `<div class="seg wide shelf-tabs" role="group" aria-label="Lists">${tabs.map(([id, l, c]) => `<button type="button" data-act="shelf" data-arg="${id}" aria-pressed="${V.shelf === id || (id === "watched" && V.shelf === "hidden")}">${l}<i>${c}</i></button>`).join("")}</div>`;
  const empty = (title, txt, quick) => `<div class="emptystate">${icon(quick ? "bolt" : "bookmark", "big")}<b>${title}</b><p>${txt}</p>${quick ? `<button class="btn primary" type="button" data-act="quick">Quick rate</button>` : `<a class="btn primary" href="#home">Discover</a>`}</div>`;
  let body = "";
  if (V.shelf === "list") body = lists.list.length ? listByService(p, lists.list) : empty("Your watchlist is empty", "Tap My list on anything that looks good and it lands here.");
  if (V.shelf === "upcoming") body = upcoming.length ? upcomingView(upcoming) : empty("Nothing scheduled", "New episodes and seasons of shows you watch, are watching or have listed show up here with their dates.");
  if (V.shelf === "hidden") body = `<button class="textlink" type="button" data-act="shelf" data-arg="watched">${icon("back")}Back to Watched</button>` + (lists.hidden.length ? `<div class="grid">${lists.hidden.map(t => card(t)).join("")}</div>` : empty("Nothing hidden", "Titles you mark Not for me disappear from your picks and wait here."));
  if (V.shelf === "watching") body = lists.watching.length ? `<div class="grid">${lists.watching.map(x => card(x.t)).join("")}</div>` : empty("Nothing in progress", "Mark a series as Watching to track your season and find it here.");
  if (V.shelf === "watched") {
    if (!lists.watched.length) body = empty("Nothing watched yet", "Rate shows you've already seen: your suggestions get better.", true);
    else {
      const sorts = `<div class="seg sm">${[["recent", "Recent"], ["rating", "Top rated"]].map(([v, l]) => `<button type="button" data-act="sort" data-arg="${v}" aria-pressed="${V.sort === v}">${l}</button>`).join("")}</div>`;
      if (V.sort === "rating") body = sorts + `<div class="grid">${[...lists.watched].sort((a, b) => b.e.r - a.e.r || b.e.d.localeCompare(a.e.d)).map(x => card(x.t)).join("")}</div>`;
      else {
        const live = lists.watched.filter(x => !x.e.q).sort((a, b) => b.e.d.localeCompare(a.e.d));
        const back = lists.watched.filter(x => x.e.q);
        const byM = {};
        live.forEach(x => (byM[x.e.d.slice(0, 7)] ||= []).push(x));
        body = sorts + Object.entries(byM).map(([m, xs]) => {
          const hrs = Math.round(xs.reduce((s, x) => s + GAME.minutes(x.t, x.e), 0) / 60);
          return `<div class="mhead"><b>${monthLabel(m)}</b><span>${plural(xs.length, "title")} · ${hrs} h</span></div><div class="grid">${xs.map(x => card(x.t)).join("")}</div>`;
        }).join("") + (back.length ? `<div class="mhead"><b>Seen before</b><span>${plural(back.length, "title")} from Quick rate</span></div><div class="grid">${back.map(x => card(x.t)).join("")}</div>` : "");
      }
    }
    body += lists.hidden.length ? `<p class="center"><button class="textlink" type="button" data-act="shelf" data-arg="hidden">${plural(lists.hidden.length, "hidden title")}${icon("chev")}</button></p>` : "";
  }
  return `<div class="pagehead"><span class="eyebrow gold">${esc(p.name)}'s</span><h1 class="ph1">My shows</h1></div>${seg}<div class="shelf-body">${body}</div>${together}${head}`;
}

/* ============================== Spend ============================== */
// Next renewal: step the billing date by months (or years, on a yearly plan) until it's today or later.
// Calendar file (.ics): opens in Apple Calendar on iPhone, Outlook and Google Calendar elsewhere.
function icsFile(name, events) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const esc_ = x => String(x).replace(/[\\,;]/g, m => "\\" + m).replace(/\n/g, "\\n");
  const day = d => d.replace(/-/g, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Which one//Streaming guide//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  events.forEach((e, i) => {
    lines.push("BEGIN:VEVENT", `UID:${Date.now()}-${i}@which-one`, `DTSTAMP:${stamp}`,
      `DTSTART:${day(e.date)}T${e.time || "190000"}`, `DTEND:${day(e.date)}T${e.end || "193000"}`,
      `SUMMARY:${esc_(e.title)}`, `DESCRIPTION:${esc_(e.desc || "")}`, ...(e.url ? [`URL:${e.url}`] : []), ...(e.rrule ? [`RRULE:${e.rrule}`] : []),
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc_(e.title)}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  const blob = new Blob([lines.join("\r\n")], {type: "text/calendar"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name + ".ics";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function remindCancel(p, id) {
  const s = DATA.svc[id], r = nextRenewal(p, id); if (!r) return;
  const yearly = p.yearly[id], amt = yearly ? `${money(yearly)} for the year` : `${money(GAME.priceOf(p, DATA, id))}`;
  icsFile(`Cancel ${s.name}`, [{date: dayBefore(r), title: `${s.name} renews tomorrow (${amt})`,
    desc: `Still watching it? Keep it. If not, cancel today and switch to next month's pick. Open the guide to see what's next.\n${location.origin + location.pathname}#spend`,
    url: location.origin + location.pathname + "#spend"}]);
}

const near = (a, b) => Math.abs(a - b) < .005;
function planName(p, s) {
  const y = p.yearly[s.id], price = GAME.priceOf(p, DATA, s.id);
  if (y) { const pl = (s.plans || []).find(x => x.y && near(x.y, y)); return `${pl ? pl.n + ", " : ""}paid yearly`; }
  return (s.plans || []).find(x => near(x.p, price))?.n || "Your price";
}
// Yearly option for the tier this person is on (else the cheapest yearly plan), with what it saves over paying monthly.
function yearlyFor(s, monthly) {
  const ys = (s.plans || []).filter(x => x.y);
  if (!ys.length) return null;
  const pl = ys.find(x => near(x.p, monthly)) || ys[0];
  return {...pl, save: pl.p * 12 - pl.y, pct: Math.round((1 - pl.y / (pl.p * 12)) * 100), upgrade: pl.y > monthly * 12 + .5};
}
// Every paid service anyone in the household pays for, counted once.
function hhBillAll() {
  const seen = new Set(); let t = 0;
  for (const o of [me(), ...others()]) for (const id of o.owned) if (DATA.svc[id] && !DATA.svc[id].free && !seen.has(id)) { seen.add(id); t += onTrial(o, id) ? 0 : GAME.priceOf(o, DATA, id); }
  return t;
}
const onTrial = (p, id) => p.trials?.[id] && p.trials[id] > GAME.today();
function billOf(p) {
  const subs = p.owned.filter(id => DATA.svc[id] && !DATA.svc[id].free).map(id => ({s: DATA.svc[id], price: onTrial(p, id) ? 0 : GAME.priceOf(p, DATA, id)}))
    .sort((a, b) => b.price - a.price);
  return {subs, total: subs.reduce((a, x) => a + x.price, 0)};
}
function vSpend() {
  const p = me(), {subs, total} = billOf(p), m = GAME.month(GAME.today());
  const val = Object.fromEntries(GAME.value(p, DATA, C.pick).map(v => [v.s.id, v]));
  const watchedN = subs.reduce((a, x) => a + (val[x.s.id]?.n || 0), 0);
  const since = id => p.subs.find(x => x.id === id && !x.b)?.a || "0000";
  const last = Object.fromEntries(subs.map(x => { const d = GAME.lastUsed(p, DATA, x.s.id, C.pick); return [x.s.id, d && d >= since(x.s.id) ? d : null]; }));
  const renews = Object.fromEntries(subs.map(x => [x.s.id, nextRenewal(p, x.s.id)]));
  const soon = subs.filter(x => renews[x.s.id] && daysTo(renews[x.s.id]) <= 7).sort((a, b) => renews[a.s.id].localeCompare(renews[b.s.id]));
  const ago = d => { const n = GAME.daysSince(d); return n === null ? "Not used yet" : n === 0 ? "Used today" : n === 1 ? "Used yesterday" : `Used ${n} days ago`; };
  const inUse = id => Object.entries(p.log).some(([k, e]) => e.s === "p" && DATA.byKey.get(k)?.s.includes(id));
  const inUseHH = id => S.profiles.some(o => Object.entries(o.log).some(([k, e]) => e.s === "p" && DATA.byKey.get(k)?.s.includes(id)));

  // Hero: the bill, and how it splits.
  const hero = subs.length ? `<section class="bill">
      <div class="bill-top"><div><span class="eyebrow gold">${esc(p.name)}'s streaming bill</span>
        <div class="bill-num">${money(total)}<small>/month</small></div>
        <p class="muted">${money(total * 12)} a year · ${plural(subs.length, "subscription")}</p>
        ${S.profiles.length > 1 ? `<p class="muted small">Household: ${money(hhBillAll())} a month, with ${esc(listJoin(others().map(o => `${o.name} ${money(billOf(o).total)}`)))}${others().some(o => o.shared) ? " (as of their last link)" : ""}.</p>` : ""}</div>
        <div class="bill-stats">
          <div><b>${watchedN}</b><span>Watched in ${monthName()}</span></div>
          <div><b>${watchedN ? money(total / watchedN) : "–"}</b><span>Per title</span></div>
          <div><b>${money(total * 12 / 365)}</b><span>A day</span></div>
        </div></div>
      <div class="billbar" role="img" aria-label="How your bill splits">${subs.map(x => `<span style="--c:${x.s.color};flex:${x.price}" title="${esc(x.s.name)} ${money(x.price)}"></span>`).join("")}</div>
      <ul class="billkey">${subs.map(x => `<li style="--c:${x.s.color}"><span class="sw"></span>${esc(x.s.name)}<b>${Math.round(x.price / total * 100)}%</b></li>`).join("")}</ul>
      ${"" && soon.length ? `<div class="soon">${soon.map(x => { const n = daysTo(renews[x.s.id]); return `<button type="button" data-act="sub" data-arg="${x.s.id}" style="--c:${x.s.color}">${icon("calendar")}<span><b>${esc(x.s.name)}</b> renews ${n === 0 ? "today" : n === 1 ? "tomorrow" : "in " + n + " days"}, ${money(p.yearly[x.s.id] || x.price)}</span>${icon("chev")}</button>`; }).join("")}</div>` : ""}
    </section>`
    : `<section class="bill empty"><span class="eyebrow gold">${esc(p.name)}'s streaming bill</span><div class="bill-num">$0<small>/month</small></div>
      <p class="muted">Add the services you pay for below and this page keeps a running total, what each one costs per thing you watch, and where you could save.</p></section>`;

  // One row per subscription.
  const fresh = id => { const o = p.subs.find(x => x.id === id && !x.b); return o && GAME.daysSince(o.a) < 30; };
  const verdict = (x, v) => {
    const n = v?.n || 0, each = n ? x.price / n : null, d = GAME.daysSince(last[x.s.id]);
    if (fresh(x.s.id)) return ["ok", `Added ${shortDate(since(x.s.id))}`];
    if (!n && (d === null || d > 30) && !inUse(x.s.id)) return ["bad", "Not earning its keep"];
    if (!n) return ["ok", "Nothing this month yet"];
    return each <= 3 ? ["good", "Great value"] : each <= 6 ? ["ok", "Fair value"] : ["bad", "Pricey so far"];
  };
  const rows = subs.length ? `<section class="row"><div class="rh"><div><span class="eyebrow">Tap one to change your plan or cancel</span><h2>What you pay for</h2></div></div>
    <div class="subs">${subs.map(x => { const v = val[x.s.id], [cls, tag] = verdict(x, v); return `<button class="sub" type="button" data-act="sub" data-arg="${x.s.id}" style="--c:${x.s.color}">
      <span class="sub-id"><span class="sw"></span><span><b>${esc(x.s.name)}</b><small>${esc(planName(p, x.s))}</small></span></span>
      <span class="sub-use"><span>${plural(v?.n || 0, "title")} in ${monthName()}${v?.n ? ` · ${money(x.price / v.n)} each` : ""}</span><small>${ago(last[x.s.id])}${renews[x.s.id] ? ` · Renews ${shortDate(renews[x.s.id])}` : ""}</small></span>
      <span class="vtag ${cls}">${tag}</span>
      <span class="sub-pr">${money(x.price)}<small>/mo</small></span>${icon("chev")}</button>`; }).join("")}</div></section>` : "";

  // Where to save: concrete moves with dollar figures.
  const tips = [];
  for (const x of subs) {
    const d = GAME.daysSince(last[x.s.id]);
    if (fresh(x.s.id) || p.yearly[x.s.id] || inUseHH(x.s.id)) continue;
    if ((d === null || d > 30) && !(val[x.s.id]?.n))
      tips.push({ic: "pause", svc: x.s.id, c: x.s.color, save: x.price, html: d === null ? `<b>Using ${esc(x.s.name)}?</b> Nothing's logged on it yet. Log what you watch, or cancel it: you can rejoin any month.` : `<b>Cancel ${esc(x.s.name)}.</b> Nothing watched on it in ${d} days. You can rejoin any month.`, act: x.s.id});
  }
  // What the plan drops this month, so this list and "Your next twelve months" below agree.
  const rot = C.months?.rot, rf = rot?.from || 0;
  for (const d of rot ? rot.drops.filter(d => d.m + rf === 0) : []) {
    const x = subs.find(y => y.s.id === d.id); if (!x || tips.some(t => t.svc === d.id)) continue;
    tips.push({ic: "pause", svc: d.id, c: x.s.color, save: rot.input.price[d.id] || x.price, act: d.id,
      html: `<b>Cancel ${esc(x.s.name)} before ${shortDate(d.on)}.</b> ${d.trial ? "That's when the free trial ends. " : ""}${d.left ? `${plural(d.left, "title")} you want there can wait: the` : "The"} plan below ${d.back != null ? `brings it back in ${rotMonthName(d.back + rf)}` : "has better value next"}.`});
  }
  for (const x of subs) {
    const cheapest = (x.s.plans || [])[0];
    if (cheapest && x.price - cheapest.p > .5 && !p.yearly[x.s.id])
      tips.push({ic: "down", svc: x.s.id, c: x.s.color, save: x.price - cheapest.p, html: `<b>Drop ${esc(x.s.name)} to ${esc(cheapest.n)}.</b> ${money(cheapest.p)} instead of ${money(x.price)}.`, act: x.s.id});
  }
  for (const x of subs) {
    if (p.yearly[x.s.id] || S.profiles.some(o => o.monthPick?.id === x.s.id || o.ended?.[x.s.id]) || rot?.drops.some(d => d.id === x.s.id)) continue;   // rotated, or the plan drops it: no lock-in
    const yo = yearlyFor(x.s, x.price), d = GAME.daysSince(last[x.s.id]);
    if (yo && near(yo.p, x.price) && yo.save > 5 && (val[x.s.id]?.n || (d !== null && d <= 45) || inUse(x.s.id)))
      tips.push({ic: "calendar", svc: x.s.id, c: x.s.color, save: yo.save / 12, act: x.s.id,
        html: `<b>Keeping ${esc(x.s.name)} all year? Pay yearly.</b> ${money(yo.y)} a year instead of ${money(yo.p * 12)} (${yo.pct}% off). It locks you in for 12 months, so only for the one you'd never cancel.`});
  }
  const others_ = S.profiles.filter(o => o !== p);
  for (const o of others_) for (const id of o.owned.filter(id => p.owned.includes(id) && !DATA.svc[id]?.free)) {
    const pr = Math.min(GAME.priceOf(p, DATA, id), GAME.priceOf(o, DATA, id));
    tips.push({ic: "users", svc: id, c: DATA.svc[id].color, save: pr, html: `<b>You and ${esc(o.name)} both pay for ${esc(DATA.svc[id].name)}.</b> Share one account and drop the other.`});
  }
  // Headline saving: the biggest single move per service, so pausing and downgrading the same one aren't both counted.
  const perSvc = {};
  for (const t of tips) if (t.svc) perSvc[t.svc] = Math.max(perSvc[t.svc] || 0, t.save);
  const best = Object.values(perSvc).reduce((a, x) => a + x, 0);
  const save_ = tips.length ? `<section class="row"><div class="rh"><div><span class="eyebrow gold">${best ? `Save up to ${money(best)} a month` : "Ideas"}</span><h2>Where you could save</h2></div></div>
    <div class="tips">${tips.map(t => `<div class="tip" style="--c:${t.c}"><span class="tip-ic">${icon(t.ic)}</span><p>${t.html}</p>
      <span class="tip-save"><b>${money(t.save)}</b><small>a month</small><small>${money(t.save * 12)} a year</small></span>
      ${t.act ? `<button class="btn sm" type="button" data-act="sub" data-arg="${t.act}">Change</button>` : ""}</div>`).join("")}</div></section>`
    : subs.length ? `<section class="row"><div class="tips"><div class="tip good" style="--c:var(--good)"><span class="tip-ic">${icon("check")}</span><p>${subs.every(x => val[x.s.id]?.n || inUse(x.s.id)) ? `<b>Nothing to trim.</b> Everything you pay for is getting watched.` : `<b>Nothing to trim yet.</b> Log what you watch and this spots what isn't earning its keep.`}</p></div></div></section>` : "";

  // The month's pick, priced against the bill.
  const pk = C.pickR;
  const pickNote = pk && (pk.good || pk.listed) ? `<a class="pickline" href="#home" style="--c:${pk.s.color}"><span class="sw"></span><span>This month's pick is <b>${esc(pk.s.name)}</b>: adding it makes your bill <b>${money(total + (pk.s.from || 0))}</b>${subs.length ? ` (+${money(pk.s.from || 0)})` : ""}. Swap it for something you're not using and it costs nothing extra.</span>${icon("chev")}</a>` : "";

  // History from the subscription log.
  const hist = GAME.spendByMonth(p, DATA, 6), hmax = Math.max(1, ...hist.map(h => h.total));
  const tracked = hist.filter(h => h.items.length), sinceTotal = tracked.reduce((a, h) => a + h.total, 0);
  const history = `<section class="row"><div class="rh"><div><span class="eyebrow">Last 6 months</span><h2>Month by month</h2></div></div>
    <div class="panel hist">
      <div class="hbars">${hist.map(h => `<div class="hcol${h.m === m ? " now" : ""}"><span class="hv">${h.items.length ? money(h.total) : ""}</span>
        <span class="hstack" style="height:${h.total / hmax * 100}%">${h.items.map(x => `<i style="--c:${DATA.svc[x.id].color};flex:${x.price}"></i>`).join("")}</span>
        <span class="hm">${new Date(h.m + "-15").toLocaleString("en-AU", {month: "short"}).slice(0, 3)}</span></div>`).join("")}</div>
      <p class="muted small">${tracked.length ? `${money(sinceTotal)} over ${plural(tracked.length, "month")} since you started tracking here. ` : ""}Counted from the day you add or cancel each service in this app, at your current prices.</p>
    </div></section>`;

  const add = DATA.paid.filter(s => !p.owned.includes(s.id));
  const adder = add.length ? `<section class="row"><div class="rh"><div><span class="eyebrow">Paying for something else?</span><h2>Add a subscription</h2></div></div>
    <div class="chips">${add.map(s => `<button class="chip sm" type="button" data-act="addsub" data-arg="${s.id}" style="--c:${s.color}"><span class="sw"></span>${esc(s.name)}<small>${money(s.from)}</small>${icon("plus")}</button>`).join("")}</div></section>` : "";

  // The year ahead, one service at a time: what to pay for each month, the switch dates and the saving.
  const planner = rotationPlanner();

  // Current deals (expired ones drop off by themselves) and the yearly-plan table.
  const dealsFresh = !DATA.deals?.checked || GAME.daysSince(DATA.deals.checked) <= 60;
  const live = (DATA.deals?.deals || []).filter(d => d.until ? d.until >= GAME.today() : dealsFresh);
  const ends = d => new Date(d + "T12:00").toLocaleDateString("en-AU", {day: "numeric", month: "short"});
  const dealCards = live.map(d => { const sv = d.svc && DATA.svc[d.svc]; return `<div class="deal" style="--c:${sv ? sv.color : d.color || "var(--gold)"}">
      <span class="deal-top"><span class="sw"></span><span class="deal-who">${esc(sv ? sv.name : d.name)}</span>${d.until ? `<span class="deal-end">Ends ${ends(d.until)}</span>` : `<span class="deal-end quiet">Ongoing</span>`}</span>
      <b>${esc(d.title)}</b><p>${esc(d.detail)}</p><a href="${esc(d.src)}" target="_blank" rel="noopener">Source: ${esc(d.srcName)}</a></div>`; }).join("");
  const yrow = s => {
    const mine = p.owned.includes(s.id), monthly = mine && !p.yearly[s.id] ? GAME.priceOf(p, DATA, s.id) : s.from, yo = yearlyFor(s, monthly);
    return `<li style="--c:${s.color}" class="${mine ? "mine" : ""}${yo ? "" : " none"}"><span class="yn"><span class="sw"></span><span><b>${esc(s.name)}</b><small>${yo ? esc(yo.n) : "Monthly only"}${!mine ? "" : p.yearly[s.id] ? " · you pay yearly" : yo && !near(yo.p, monthly) ? ` · you're on ${esc(planName(p, s))}` : " · you have it"}</small></span></span>
      <span class="ym">${yo ? `${money(yo.p * 12)}<small>monthly × 12</small>` : `${money(s.from)}<small>a month</small>`}</span>
      <span class="yy">${yo ? `${money(yo.y)}<small>${money(yo.y / 12)} a month</small>` : `<small>No yearly plan</small>`}</span>
      <span class="ys">${yo ? mine && yo.upgrade ? `<small>An upgrade from ${esc(planName(p, s))}: ${money(yo.y - monthly * 12)} more a year</small>` : `<b>${money(yo.save)}</b><small>${yo.pct}% off</small>` : ""}</span>
      <span class="yt">${s.trial ? `${s.trial}-day free trial` : ""}</span></li>`; };
  const checked = DATA.deals?.checked ? new Date(DATA.deals.checked + "T12:00").toLocaleDateString("en-AU", {day: "numeric", month: "long", year: "numeric"}) : "December 2026";
  const deals = `<section class="row"><div class="rh"><div><span class="eyebrow gold">Checked ${checked}</span><h2>Deals and yearly plans</h2></div></div>
    <p class="rsub">Yearly plans are the cheapest way to keep a service you'd never cancel. For the rest, rotating month to month still wins.</p>
    ${dealCards ? `<div class="deals">${dealCards}</div>` : ""}
    ${(() => {
      const save = s => { const yo = yearlyFor(s, s.from); return yo ? yo.save : -1; };
      const top = [...DATA.paid].sort((a, b) => save(b) - save(a)).slice(0, 3).map(s => s.id);
      const first = DATA.paid.filter(s => p.owned.includes(s.id) || top.includes(s.id)).sort((a, b) => save(b) - save(a));
      const rest = DATA.paid.filter(s => !first.includes(s));
      return `<ol class="ytable"><li class="yh"><span>Service</span><span>Monthly</span><span>Yearly</span><span>You save</span><span></span></li>${first.map(yrow).join("")}</ol>
        ${rest.length ? `<details class="ymore"><summary>Yearly prices for the other ${rest.length} services</summary><ol class="ytable">${rest.map(yrow).join("")}</ol></details>` : ""}`;
    })()}
    <p class="muted small">Yearly prices from Compare TV and WhistleOut, checked ${checked}; Apple's yearly plan isn't on every comparison site, so check Apple's own page. Yearly plans lock you in for 12 months. Prices change: check the service before you sign up.</p></section>`;

  return `<div class="pagehead"><span class="eyebrow gold">${esc(p.name)}'s</span><h1 class="ph1">Spend</h1></div>
    ${hero}${rows}${save_}${planner}${sportSpend()}${deals}${history}${adder}
    <p class="muted small fine">Each service is priced at its cheapest plan until you tap it and pick yours.</p>`;
}

// The plan further ahead, with this month's subscription at the top when it's already sorted.
function longPlan(n, k) {
  const done = C.done && DATA.svc[C.done.id];
  const out = plan(C.c, done ? n - 1 : n, k, C.from).map(m => ({...m, mo: m.m + C.from}));
  return done ? [{s: done, mo: 0, m: 0, done: true, listed: 0, more: 0, going: 0, back: []}, ...out] : out;
}
function planCalendar() { rotationCalendar(); }
function subSheet(id) {
  const s = DATA.svc[id]; if (!s) return;
  const hasYearly = (s.plans || []).some(x => x.y);
  let cyc = me().yearly[id] ? "y" : "m";
  const paint = () => {
    const p = me(), owned = p.owned.includes(id), price = GAME.priceOf(p, DATA, id), yearly = p.yearly[id];
    const v = GAME.value(p, DATA, C.pick).find(x => x.s.id === id), sub = p.subs.filter(x => x.id === id).sort((a, b) => a.a.localeCompare(b.a))[0];
    const plans = (s.plans || []).filter(x => cyc === "m" || x.y);
    const isOn = x => cyc === "y" ? !!yearly && near(x.y, yearly) : !yearly && near(x.p, price);
    const custom = cyc === "y" ? !!yearly && !plans.some(isOn) : !yearly && !plans.some(isOn);
    const cur = yearly ? yearly : price;
    const yo = !yearly && owned ? yearlyFor(s, price) : null;
    openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button>
      <div class="sbody plain subsheet" style="--c:${s.color}">
        <div class="ss-head"><span class="sw big"></span><div><span class="eyebrow">${owned ? "You pay" : "Not on your bill"}</span><h2>${esc(s.name)}</h2></div>
          <div class="ss-price">${money(cur)}<small>${yearly ? `a year · ${money(price)}/month` : "/month"}</small></div></div>
        ${owned ? `<p class="muted small">${v?.n ? `${plural(v.n, "title")} in ${monthName()}, ${money(price / v.n)} each.` : `Nothing watched on it in ${monthName()} yet.`}${sub ? ` On your bill since ${new Date(sub.a + "T12:00").toLocaleDateString("en-AU", {day: "numeric", month: "long"})}.` : ""}</p>` : ""}
        ${yo && near(yo.p, price) ? `<p class="ss-tip">${icon("calendar")}<span>Paying yearly on the ${esc(yo.n)} plan costs <b>${money(yo.y)}</b>, saving <b>${money(yo.save)}</b> a year (${yo.pct}% off). It locks you in for 12 months.</span></p>` : ""}
        ${!hasYearly ? `<p class="muted small">${esc(s.name)} has no yearly plan; it's month to month only.</p>` : ""}
        <div class="ss-plan"><span class="eyebrow">Your plan</span>
          ${hasYearly ? `<div class="seg" role="group" aria-label="Billing"><button type="button" data-cyc="m" aria-pressed="${cyc === "m"}">Monthly</button><button type="button" data-cyc="y" aria-pressed="${cyc === "y"}">Yearly</button></div>` : ""}</div>
        <div class="plans">${plans.map(x => `<button type="button" data-plan="${cyc === "y" ? x.y : x.p}" aria-pressed="${isOn(x)}"><b>${esc(x.n)}</b>
          <span>${money(cyc === "y" ? x.y : x.p)}</span>${cyc === "y" ? `<small>${money(x.y / 12)}/mo · save ${money(x.p * 12 - x.y)}</small>` : ""}</button>`).join("")}</div>
        <form class="ownprice" id="own"><label for="op">Paying something else? Enter it ${cyc === "y" ? "per year" : "per month"}.</label>
          <span class="money-in"><span>$</span><input id="op" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="${(cyc === "y" ? (yearly || price * 12) : price).toFixed(2)}" value="${custom ? (cyc === "y" ? yearly : price).toFixed(2) : ""}" aria-label="Your ${cyc === "y" ? "yearly" : "monthly"} price"></span>
          <button class="btn" type="submit">Set</button></form>
        ${owned ? `<div class="renew"><label for="rn"><span class="eyebrow">${yearly ? "Renews yearly on" : "Next renewal"}</span><small>Change it to match your billing date</small></label>
          <input type="date" id="rn" value="${nextRenewal(p, id) || ""}">
          <button class="btn" type="button" id="remind">${icon("calendar")}Remind me the day before</button></div>` : ""}
        <div class="row-btns">
          <button class="btn" type="button" data-act="all" data-arg="${id}">See what's on${icon("chev")}</button>
          ${owned ? `<button class="btn danger" type="button" id="cancel">${icon("pause")}I've cancelled it</button>` : `<button class="btn primary" type="button" id="addit">${icon("plus")}I pay for this</button>`}
        </div>
      </div>`);
    // A yearly amount is kept as-is and its monthly equivalent drives every total.
    const setPrice = n => {
      if (!(n >= 0 && n < (cyc === "y" ? 5000 : 500))) return;
      const p = me();
      if (cyc === "y") { if (!p.yearly[id]) p.renew[id] = (d => { d.setFullYear(d.getFullYear() + 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })(new Date(GAME.today() + "T12:00")); p.yearly[id] = Math.round(n * 100) / 100; p.price[id] = p.yearly[id] / 12; }
      else { if (p.yearly[id]) delete p.renew[id]; delete p.yearly[id]; if (near(n, s.from || 0)) delete p.price[id]; else p.price[id] = Math.round(n * 100) / 100; }
      save(); paint(); refresh();
    };
    $(".seg", sheet)?.addEventListener("click", e => { const b = e.target.closest("[data-cyc]"); if (b) { cyc = b.dataset.cyc; paint(); } });
    $(".plans", sheet).onclick = e => { const b = e.target.closest("[data-plan]"); if (b) setPrice(Number(b.dataset.plan)); };
    $("#own").onsubmit = e => { e.preventDefault(); setPrice(Number($("#op").value.replace(/[^0-9.]/g, ""))); };
    $("#rn")?.addEventListener("change", e => { if (/^\d{4}-\d\d-\d\d$/.test(e.target.value)) { me().renew[id] = e.target.value; save(); refresh(); } });
    $("#remind")?.addEventListener("click", () => remindCancel(me(), id));
    $("#addit")?.addEventListener("click", () => { setOwned(me(), id, true); save(); paint(); refresh(); note(`${s.name} added`, `${money(GAME.priceOf(me(), DATA, id))} a month`); });
    $("#cancel")?.addEventListener("click", e => {
      const b = e.currentTarget;
      if (!b.dataset.armed) { b.dataset.armed = 1; b.innerHTML = "Tap again to take it off your bill"; return; }
      setOwned(me(), id, false); if (yearly) { delete me().yearly[id]; delete me().price[id]; } save(); sheet.close(); refresh(); note(`${s.name} off your bill`, yearly ? "Yearly plans run to the end of the year you paid for" : `Saving ${money(price)} a month`);
    });
    $$("[data-act='all']", sheet).forEach(b => b.addEventListener("click", () => sheet.close()));
  };
  paint();
}

// Release calendar: the next episode or season of every show you follow, by date.
function upcomingFor(p) {
  const listS = new Set(p.list);
  const fan = k => listS.has(k) || p.log[k]?.s === "p" || (p.log[k]?.s === "w" && p.log[k].r !== 1 && p.log[k].r !== 2);
  return DATA.titles.filter(t => t.t === "s" && t.nx && fan(key(t)) && daysTo(t.nx) >= -3 && daysTo(t.nx) <= 120).sort((a, b) => a.nx.localeCompare(b.nx));
}
function upcomingView(ts) {
  const day = d => { const n = daysTo(d); return n < 0 ? "Out now" : n === 0 ? "Today" : n === 1 ? "Tomorrow" : new Date(d + "T12:00").toLocaleDateString("en-AU", {weekday: "long", day: "numeric", month: "long"}); };
  const by = {};
  ts.forEach(t => (by[t.nx] ||= []).push(t));
  return `<div class="upc-head"><p class="muted small">${plural(ts.length, "show")} with dates from TMDB. Times vary by service.</p><button class="btn sm" type="button" id="upcal">${icon("calendar")}Add all to calendar</button></div>
    <ol class="upc">${Object.entries(by).map(([d, xs]) => `<li><div class="upc-d"><b>${day(d)}</b>${daysTo(d) > 1 ? `<small>in ${daysTo(d)} days</small>` : ""}</div>
      <div class="upc-items">${xs.map(t => { const a = airing(t), sv = t.s.map(id => DATA.svc[id]).filter(Boolean)[0]; return `<button type="button" class="upc-i" data-open="${key(t)}" style="--c:${sv?.color || "var(--muted)"}">
        ${t.p ? img(POSTER_SM + t.p, "", true) : ""}<span><b>${esc(t.n)}</b><small>${a.premiere ? `Season ${t.nxs} premiere` : `S${t.nxs} E${t.nxe}`}${sv ? ` · ${esc(sv.name)}` : ""}</small></span>${a.premiere ? `<em>New season</em>` : ""}</button>`; }).join("")}</div></li>`).join("")}</ol>`;
}
function upcomingCalendar() {
  const ts = upcomingFor(me()).filter(t => daysTo(t.nx) >= 0);
  icsFile("New episodes", ts.map(t => ({date: t.nx, time: "180000", end: "183000",
    title: t.nxe === 1 ? `${t.n}: season ${t.nxs} starts` : `${t.n}: new episode (S${t.nxs} E${t.nxe})`,
    desc: `On ${t.s.map(id => DATA.svc[id]?.name).filter(Boolean).join(", ") || "streaming"}.\n${location.origin + location.pathname}`})));
}

// Watchlist by where you can watch it: what's ready now, then the fewest paid services that cover the rest.
function listByService(p, list) {
  const owned = C.c.owned, ready = id => owned.has(id) || DATA.svc[id]?.free;
  const now = {}, later = [];
  for (const t of list) {
    const id = t.s.find(i => owned.has(i)) || t.s.find(i => DATA.svc[i]?.free);
    if (id) (now[id] ||= []).push(t); else later.push(t);
  }
  const cover = [], left = [...later];
  const order = new Map(C.months.map((m, i) => [m.s.id, i]));      // Discover's plan order first, then most titles
  while (left.length) {
    const best = DATA.paid.filter(s => !owned.has(s.id)).map(s => ({s, ts: left.filter(t => t.s.includes(s.id))})).filter(x => x.ts.length)
      .sort((a, b) => (order.get(a.s.id) ?? 99) - (order.get(b.s.id) ?? 99) || b.ts.length - a.ts.length || a.s.from - b.s.from)[0];
    if (!best || !best.ts.length) break;
    cover.push(best); best.ts.forEach(t => left.splice(left.indexOf(t), 1));
  }
  const nowN = Object.values(now).reduce((a, x) => a + x.length, 0), cost = cover.reduce((a, c) => a + GAME.priceOf(p, DATA, c.s.id), 0);
  const group = (s, ts, tag) => `<section class="lgroup" style="--c:${s.color}"><div class="lg-h"><span class="sw"></span><b>${esc(s.name)}</b><span class="lg-n">${plural(ts.length, "title")}</span><span class="lg-tag">${tag}</span>
      ${!ready(s.id) ? `<button class="textlink" type="button" data-act="sub" data-arg="${s.id}">Add to bill</button>` : ""}</div>
    <div class="grid">${ts.map(t => card(t, {services: false})).join("")}</div></section>`;
  return `<div class="lsum">
      <div><b>${nowN}</b><span>ready to watch now</span></div>
      ${cover.length ? `<div><b>${later.length - left.length}</b><span>need another service</span></div><div><b>${money(cost)}</b><span>to watch them all</span></div>
` : ""}
    </div>
    ${Object.entries(now).sort((a, b) => b[1].length - a[1].length).map(([id, ts]) => group(DATA.svc[id], ts, DATA.svc[id].free ? "Free" : hasLabel(id) || "You have it")).join("")}
    ${cover.map((c, i) => group(c.s, c.ts, `${i === 0 ? "Next" : "Then"} · ${money(GAME.priceOf(p, DATA, c.s.id))}/month`)).join("")}
    ${left.length ? `<section class="lgroup"><div class="lg-h"><b>Not streaming in Australia right now</b><span class="lg-n">${plural(left.length, "title")}</span></div><div class="grid">${left.map(t => card(t)).join("")}</div></section>` : ""}`;
}

/* ============================== Year in review ============================== */
// Your year in streaming, from the watch log and the bill: shown on Progress and shareable as an image.
function yearReview(p = me(), year = new Date().getFullYear()) {
  const es = Object.entries(p.log).map(([k, e]) => ({k, e, t: DATA.byKey.get(k)}))
    .filter(x => x.t && !x.e.q && x.e.d.startsWith(String(year)));
  // A series marked watched without episode tracking counts its latest season this year, not every season ever made.
  const yearMins = x => x.t.t === "s" && x.e.s === "w" && x.e.ep === undefined
    ? (epsOf(x.t)?.slice(-1)[0] || 8) * (x.t.er || 45) : GAME.minutes(x.t, x.e);
  const watched = es.filter(x => x.e.s === "w"), mins = es.reduce((a, x) => a + yearMins(x), 0);
  const gc = {}; es.forEach(x => x.t.g.forEach(g => { gc[g] = (gc[g] || 0) + 1; }));
  const topG = Object.entries(gc).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g]) => DATA.genres[g]);
  const sc = {}; es.forEach(x => { const id = x.t.s.find(i => p.owned.includes(i)) || x.t.s[0]; if (id) sc[id] = (sc[id] || 0) + 1; });
  const topS = Object.entries(sc).sort((a, b) => b[1] - a[1])[0];
  const best = watched.filter(x => x.e.r).sort((a, b) => b.e.r - a.e.r || (b.t.v || 0) - (a.t.v || 0)).slice(0, 3).map(x => x.t);
  const spend = GAME.spendByMonth(p, DATA, 12).filter(m => m.m.startsWith(String(year))).reduce((a, m) => a + m.total, 0);
  const months = new Set(es.map(x => x.e.d.slice(0, 7))).size;
  return {year, n: es.length, films: watched.filter(x => x.t.t === "m").length, series: es.filter(x => x.t.t === "s").length,
    hours: Math.round(mins / 60), topG, topS: topS ? DATA.svc[topS[0]] : null, topSn: topS?.[1] || 0, best, spend, months,
    perHour: spend && mins ? spend / (mins / 60) : null, level: GAME.summary(p, DATA, {others: others()}).level};
}
function yearCard(y) {
  return `<section class="wrap">
    <div class="wrap-top"><span class="eyebrow gold">${y.year} so far</span><h2 class="xl">Your year in streaming</h2></div>
    <div class="wrap-grid">
      <div class="big"><b>${fmt(y.n)}</b><span>titles watched${y.films || y.series ? `: ${plural(y.films, "film")}, ${plural(y.series, "series", "series")}` : ""}</span></div>
      <div><b>${fmt(y.hours)}<small>h</small></b><span>in front of the screen</span></div>
      <div><b>${y.topG[0] ? esc(y.topG[0]) : "–"}</b><span>top genre${y.topG[1] ? `, then ${esc(y.topG.slice(1).join(" and "))}` : ""}</span></div>
      <div><b style="color:${y.topS?.color || "inherit"}">${y.topS ? esc(y.topS.name) : "–"}</b><span>most watched service</span></div>
      ${y.spend ? `<div><b>${money(y.spend)}</b><span>spent on streaming${y.perHour ? `, ${money(y.perHour)} an hour` : ""}</span></div>` : ""}
      <div><b>${y.level.level}</b><span>level: ${esc(y.level.name)}</span></div>
    </div>
    ${y.best.length ? `<div class="wrap-best"><span class="eyebrow">Your best of the year</span><div class="wrap-posters">${y.best.map(t => `<button type="button" data-open="${key(t)}">${t.p ? img(POSTER_SM + t.p, "", true) : esc(t.n)}</button>`).join("")}</div></div>` : ""}
    <button class="btn primary" type="button" data-act="shareyear">${icon("share")}Share my year</button>
  </section>`;
}
// Draws the year as a 1080x1350 image and hands it to the share sheet (or downloads it).
async function shareYear() {
  const y = yearReview(), W = 1080, H = 1350, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  await document.fonts.ready;
  const D = '"Big Shoulders Display", Impact, sans-serif', B = '"Public Sans", Helvetica, sans-serif';
  const grad = g.createLinearGradient(0, 0, W, H); grad.addColorStop(0, "#1b1730"); grad.addColorStop(1, "#07090f");
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  g.fillStyle = "#ffd84a"; g.font = `800 34px ${B}`; g.fillText(`${y.year} IN STREAMING`, 80, 120);
  g.fillStyle = "#fff"; g.font = `900 150px ${D}`; g.fillText(`${me().name.toUpperCase()}`, 80, 270);
  const stat = (x, yy, big, small, col = "#fff") => { g.fillStyle = col; g.font = `900 120px ${D}`; g.fillText(big, x, yy); g.fillStyle = "#a9b0c2"; g.font = `600 30px ${B}`; g.fillText(small, x, yy + 46); };
  stat(80, 480, fmt(y.n), "titles watched");
  stat(560, 480, `${fmt(y.hours)}h`, "watching");
  stat(80, 700, (y.topG[0] || "–").toUpperCase(), "top genre", "#ffd84a");
  stat(560, 700, (y.topS?.name || "–").toUpperCase(), "most watched", y.topS?.color || "#fff");
  if (y.spend) stat(80, 920, money(y.spend), y.perHour ? `spent · ${money(y.perHour)} an hour` : "spent");
  stat(560, 920, `LVL ${y.level.level}`, y.level.name);
  const load = src => new Promise(res => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  const posters = [];       // TMDB's image server doesn't allow its posters to be drawn into a shareable image
  if (y.best.length) { g.fillStyle = "#a9b0c2"; g.font = `700 28px ${B}`; g.fillText("BEST OF THE YEAR", 80, 1040); }
  if (posters.some(Boolean)) posters.forEach((im, i) => { if (im) { try { g.drawImage(im, 80 + i * 190, 1065, 170, 255); } catch (e) {} } });
  else y.best.forEach((t, i) => {                                  // posters can't be drawn (no CORS): list the titles
    g.fillStyle = "#fff"; g.font = `900 64px ${D}`;
    const name = t.n.toUpperCase(), max = W - 160; let n = name;
    while (g.measureText(n).width > max && n.length > 4) n = n.slice(0, -2);
    g.fillText(n === name ? n : n + "…", 80, 1110 + i * 72);
  });
  g.fillStyle = "#6f7890"; g.font = `600 26px ${B}`; g.fillText("Which one this month?", W - 380, H - 50);
  let blob = null;
  try { blob = await new Promise(r => cv.toBlob(r, "image/png")); } catch (e) {}
  if (!blob) { note("Couldn't make the image", "Try again in a moment"); return; }
  const file = new File([blob], `my-${y.year}-in-streaming.png`, {type: "image/png"});
  try { if (navigator.canShare?.({files: [file]})) { await navigator.share({files: [file], title: `My ${y.year} in streaming`}); return; } } catch (e) { if (e.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
}

/* ============================== Progress ============================== */
function vTrophies() {
  const p = me(), g = C.game, L = g.level, st = g.streak;
  const qs = GAME.quests(p, DATA, C.pick), rc = GAME.recap(p, DATA);
  const bs = [...g.badges].sort((a, b) => b.tier - a.tier || b.pct - a.pct);
  const taste = GAME.tasteProfile(p, DATA).filter(x => x.n || x.w).sort((a, b) => b.w - a.w);
  const tmax = Math.max(1, ...taste.map(x => Math.abs(x.w)));
  const board = S.profiles.length > 1 ? S.profiles.map(x => ({x, s: GAME.summary(x, DATA, {others: S.profiles.filter(y => y !== x)})})).sort((a, b) => b.s.xp.total - a.s.xp.total) : [];
  const parts = g.xp.parts;
  const yr = yearReview(p);
  return `<div class="pagehead"><span class="eyebrow gold">${esc(p.name)}'s</span><h1 class="ph1">Progress</h1></div>
    ${yr.n ? yearCard(yr) : ""}
    <section class="lvl">
      <div class="lvl-ring">${ring(L.pct, 148, 10)}<span><small>Level</small><b>${L.level}</b></span></div>
      <div class="lvl-txt">
        <span class="eyebrow gold">${fmt(L.xp)} XP</span>
        <h2 class="xl">${esc(L.name)}</h2>
        <div class="xpbar"><i style="width:${L.pct * 100}%"></i></div>
        <p class="muted">${fmt(L.toNext)} XP to level ${L.level + 1}</p>
        <div class="xpparts">${[["Watched", parts.watchXp], ["Ratings", parts.rateXp], ["Badges", parts.badgeXp], ["Challenges", parts.questXp], ["Watchlist", parts.listXp]].filter(([, v]) => v).map(([l, v]) => `<span><b>${fmt(v)}</b>${l}</span>`).join("")}</div>
      </div>
    </section>
    <div class="cols">
      <section class="panel streak${st.activeThisWeek ? " hot" : ""}">
        <span class="eyebrow">Weekly streak</span>
        <div class="st-main">${icon("flame", "flame-big")}<b>${st.current}</b><span>week${st.current === 1 ? "" : "s"} in a row</span></div>
        <div class="weeks">${st.last8.map((on, i) => `<span class="${on ? "on" : ""}${i === 7 ? " now" : ""}" title="${i === 7 ? "This week" : `${7 - i} week${7 - i === 1 ? "" : "s"} ago`}"></span>`).join("")}</div>
        <p class="muted small">${st.activeThisWeek ? "You're on the board this week." : st.current ? "Log something this week to keep it alive." : "Watch something this week to start a streak."} Best: ${plural(st.best, "week")}.</p>
      </section>
      <section class="panel">
        <span class="eyebrow">${monthName()} so far</span>
        <div class="recap">
          <div><b>${rc.n}</b><span>Watched</span></div><div><b>${rc.hours}<small>h</small></b><span>Watching time</span></div>
          <div><b class="sm">${rc.topGenre ? esc(rc.topGenre) : "–"}</b><span>Top genre</span></div>
          <div><b class="sm">${rc.best ? esc(rc.best.n) : "–"}</b><span>${rc.best ? `Best rated · ${rc.bestR}★` : "Best rated"}</span></div>
        </div>
      </section>
    </div>
    <section class="row"><div class="rh"><div><span class="eyebrow">Resets on the 1st · ${qs.filter(q => q.done).length}/${qs.length} done</span><h2>${monthName()} challenges</h2></div></div>
      <div class="qlist">${qs.map(q => `<div class="qrow${q.done ? " done" : ""}"><span class="qi">${icon(q.done ? "check" : q.icon)}</span>
        <span class="qt"><b>${esc(q.name)}</b><span>${esc(q.desc)}</span><span class="qbar"><i style="width:${q.have / q.goal * 100}%"></i></span></span>
        <span class="qx"><b>${q.have}/${q.goal}</b><span>+${q.xp} XP</span></span></div>`).join("")}</div></section>
    ${valueBlock(false)}
    <section class="row"><div class="rh"><div><span class="eyebrow">${bs.filter(b => b.tier).length} of ${bs.length} unlocked · Bronze, Silver, Gold</span><h2>Badges</h2></div></div>
      <div class="badges">${bs.map(b => `<div class="badge t${b.tier}">${medal(b, 72)}<b>${esc(b.name)}</b><span>${esc(b.desc)}</span>
        <small>${b.tier === 3 ? "Maxed out" : b.single ? "Locked" : `${fmt(b.have)} / ${fmt(b.next)} for ${GAME.TIER[b.tier + 1]}`}</small></div>`).join("")}</div></section>
    ${taste.length ? `<section class="row"><div class="rh"><div><span class="eyebrow">Learned from your ratings and picks</span><h2>Your taste</h2></div></div>
      <ol class="taste">${taste.slice(0, 10).map(x => `<li><span class="nm">${esc(x.name)}</span><span class="track${x.w < 0 ? " neg" : ""}"><i style="width:${Math.abs(x.w) / tmax * 100}%"></i></span>
        <span class="tv">${x.avg ? `${x.avg.toFixed(1)}★ · ${x.n}` : "picked"}</span></li>`).join("")}</ol></section>` : ""}
    ${board.length ? `<section class="row"><div class="rh"><div><span class="eyebrow">On this device</span><h2>Leaderboard</h2></div></div>
      <ol class="board">${board.map(({x, s}, i) => `<li class="${x === p ? "me" : ""}"><span class="pos">${i + 1}</span>${avatar(x, "sm")}<span class="bn"><b>${esc(x.name)}</b><span>Level ${s.level.level} · ${esc(s.level.name)}</span></span>
        <span class="bx"><b>${fmt(s.xp.total)}</b><span>XP</span></span><span class="bs">${icon("flame")}${s.streak.current}</span></li>`).join("")}</ol></section>` : ""}`;
}

/* ============================== sheets ============================== */
// Sheets behave like phone sheets: the Back button or a back swipe closes them, and so does dragging
// them down. Opening one adds a history entry; closing it by hand takes that entry away again, unless
// the close was part of going somewhere else.
let ignorePop = 0, lastFocus = null;
// A key for the focused control (its id or data-* attributes), so focus can return to its replacement after a repaint.
const focusKey = el => { if (!el || el === document.body) return null; if (el.id) return "#" + CSS.escape(el.id);
  const a = [...el.attributes].filter(x => x.name.startsWith("data-")).map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join("");
  return a ? el.tagName.toLowerCase() + a : null; };
const refocus = (root, k) => { if (!k) return; const el = $(k, root); if (el) el.focus({preventScroll: true}); };
function openSheet(html, cls = "") {
  const tb = document.getElementById("toasts"), cur = sheet.open && $(".sheet", sheet);
  const fk = cur && cur.contains(document.activeElement) ? focusKey(document.activeElement) : null;
  if (cur) { cur.className = `sheet ${cls}`; cur.innerHTML = html; cur.style.transform = ""; refocus(cur, fk); }
  else { sheet.innerHTML = `<div class="sheet ${cls}" tabindex="-1" autofocus>${html}</div>`; dragToClose($(".sheet", sheet)); }
  sheet.appendChild(tb);
  const sb = $(".sheet > .sback", sheet); if (sb) sb.parentNode.prepend(sb);
  const xb = $(".sheet > .x", sheet); if (xb) xb.parentNode.prepend(xb);   // first, so it sticks to the top from the start
  if (cur && fk && !cur.contains(document.activeElement)) refocus(cur, fk);   // moving the Back button above drops its focus
  sheet.setAttribute("aria-label", ($(".sheet h2, .sheet .qa-head b, .sheet h1", sheet)?.textContent || "Details").trim());
  if (!sheet.open) { lastFocus = document.activeElement; lastFocusKey = focusKey(lastFocus); lastFocusIdx = lastFocusKey ? $$(lastFocusKey).indexOf(lastFocus) : -1; sheet.showModal(); document.body.classList.add("locked"); history.pushState({sheet: 1}, ""); }
  $(".x", sheet)?.addEventListener("click", () => sheet.close());
}
let lastFocusKey = null, lastFocusIdx = -1;
sheet.addEventListener("close", () => {
  document.body.appendChild(document.getElementById("toasts"));
  if (behindDirty) { behindDirty = false; if (app.dataset.mode === "shell") renderView(true); }
  if (lastFocus && !lastFocus.isConnected && lastFocusKey) lastFocus = $$(lastFocusKey)[Math.max(0, lastFocusIdx)] || null;   // the opener was redrawn
  const extra = detailStack.length + (returnTo ? returnTo.depth || 1 : 0); detailStack = []; detailK = null; returnTo = null;
  const ownEntry = !!history.state?.sheet;
  document.body.classList.remove("locked"); refreshers = [];
  if (lastFocus?.isConnected) lastFocus.focus({preventScroll: true});
  lastFocus = null;
  const at = location.href;
  setTimeout(() => { let n = 0; if (location.href === at && (extra || history.state?.sheet)) { n = extra + (ownEntry || history.state?.sheet ? 1 : 0); if (n) { ignorePop++; history.go(-n); } } if (!n) afterSheet(); }, 0);
});
// Something to do once a closing sheet has taken its history entries away (going to another tab from a sheet).
let afterClose = null;
const afterSheet = () => { const f = afterClose; afterClose = null; f?.(); };
sheet.addEventListener("click", e => { if (e.target === sheet) sheet.close(); });
document.addEventListener("click", e => { if (e.target.closest("[data-sback]")) history.back(); });
addEventListener("popstate", () => {
  if (ignorePop > 0) { ignorePop--; if (!ignorePop) afterSheet(); return; }
  if (sheet.open && detailStack.length) return openDetail(detailStack.pop(), true);
  if (sheet.open && returnTo) { const r = returnTo; returnTo = null; return r.f(); }
  if (sheet.open) sheet.close();
  else if (V.expanded && app.dataset.mode === "shell") { V.expanded = null; renderView(); document.getElementById("services")?.scrollIntoView(); }
});
function dragToClose(el) {
  if (!el || matchMedia("(min-width:901px)").matches) return;
  let y0 = null, x0 = 0, dy = 0, active = false;
  el.addEventListener("touchstart", e => {
    if (el.scrollTop > 0 || e.target.closest(".deck,.tg-card,.rail,.scrollx,input,.ep-bar")) { y0 = null; return; }
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0; active = false;
  }, {passive: true});
  el.addEventListener("touchmove", e => {
    if (y0 === null) return;
    dy = e.touches[0].clientY - y0;
    if (!active && (dy < 8 || Math.abs(e.touches[0].clientX - x0) > dy)) { if (dy < 0 || Math.abs(e.touches[0].clientX - x0) > 12) y0 = null; return; }
    active = true; e.preventDefault(); el.style.transition = "none"; el.style.transform = `translateY(${Math.max(0, dy)}px)`;
  }, {passive: false});
  el.addEventListener("touchend", () => {
    if (!active) { y0 = null; return; }
    el.style.transition = "transform .25s var(--ease)";
    if (dy > 110) { el.style.transform = "translateY(100%)"; setTimeout(() => sheet.close(), 180); }
    else el.style.transform = "";
    y0 = null; active = false;
  });
}

let detailStack = [], detailK = null;
// Pick the season and episode you're up to in one go (aired episodes only).
function episodePicker(k, se0) {
  const t = DATA.byKey.get(k), eps = epsOf(t) || [], e = me().log[k] || {};
  let se = Math.min(se0 || e.se || 1, Math.max(1, eps.length));
  const paint = () => openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button>
    <div class="sbody plain"><div><span class="eyebrow gold">${esc(t.n)}</span><h2 class="sh2">Where are you up to?</h2></div>
      <div class="chips" role="group" aria-label="Season">${eps.map((n, i) => `<button class="chip sm" type="button" data-ps="${i + 1}" aria-pressed="${se === i + 1}">Season ${i + 1}</button>`).join("")}</div>
      <p class="muted small">Tap the last episode you watched.</p>
      <div class="epgrid">${Array.from({length: eps[se - 1] || 0}, (_, i) => `<button type="button" data-pe="${i + 1}" aria-pressed="${se === e.se && i + 1 === e.ep}">${i + 1}</button>`).join("")}</div>
    </div>`, "mini");
  paint();
  ($('[data-pe][aria-pressed="true"]', sheet) || $("[data-pe]", sheet))?.focus();
  $(".sheet", sheet).onclick = ev => {
    const a = ev.target.closest("[data-ps]"), b = ev.target.closest("[data-pe]");
    if (a) { se = Number(a.dataset.ps); paint(); }
    if (b) { const n = Number(b.dataset.pe); act(p2 => { p2.log[k] = {...(p2.log[k] || {}), s: "p", se, ep: n, d: GAME.today()}; p2.list = p2.list.filter(x => x !== k); p2.hidden = p2.hidden.filter(x => x !== k); }, t.n, `Up to S${se} E${n}`); openDetail(k, true); $(se0 ? `[data-tse="${se}"]` : "[data-pick]", sheet)?.focus(); }
  };
}
function openDetail(k, back) {
  const t = DATA.byKey.get(k); if (!t) return;
  if (!back && sheet.open && detailK && detailK !== k && $(`.sbody[data-k="${detailK}"]`, sheet)) { detailStack.push(detailK); history.pushState({sheet: 1}, ""); }
  detailK = k;
  $(".sheet", sheet)?.scrollTo?.(0, 0);
  const c = DATA.svc[t.s[0]]?.color || "#8b94a8";
  let ex;
  // The full index (1 MB) only when More like this needs titles outside the catalogue.
  extra(t).then(x => { ex = x || {}; if (sheet.open && $(`.sbody[data-k="${k}"]`, sheet)) paint();
    if (!ALL && (ex.rec || []).some(r => !DATA.byKey.has(r))) loadAll().then(() => { if (sheet.open && $(`.sbody[data-k="${k}"]`, sheet)) paint(); }); });
  const paint = () => {
    const air = airing(t), ov = ex?.ov;
    const p = me(), e = p.log[k], on = p.list.includes(k), hid = p.hidden.includes(k);
    const st = e?.s === "w" ? "watched" : e?.s === "p" ? "watching" : hid ? "hidden" : on ? "want" : "";
    const scrollTop = $(".sheet", sheet)?.scrollTop || 0;
    const states = [["want", "bookmark", on ? "On watchlist" : "Watchlist"], ...(t.t === "s" ? [["watching", "play", "Watching"]] : []), ["watched", "check", "Watched"], ["hidden", "x", "Not for me"]];
    openSheet(`
      <div class="art tart${t.b ? "" : " noart"}">${t.b ? backdrop(t.b) : t.p ? img(POSTER + t.p, "blur", true) : ""}
        ${ex?.tr ? `<a class="trailer" href="https://www.youtube.com/watch?v=${encodeURIComponent(ex.tr)}" target="_blank" rel="noopener"><span>${icon("play")}</span>Trailer</a>` : ""}</div>
      <button class="x" type="button" aria-label="Close">${icon("x")}</button>
      ${detailStack.length || returnTo ? `<button class="sback" type="button" data-sback>${icon("back")}${esc(detailStack.length ? DATA.byKey.get(detailStack[detailStack.length - 1])?.n || "Back" : returnTo.label)}</button>` : ""}
      <div class="sbody tpage" data-k="${k}">
        <div class="shead"><span class="poster" style="--c:${c}">${t.p ? img(POSTER + t.p, "", true) : `<span class="ph">${esc(t.n)}</span>`}</span>
          <div><h2>${esc(t.n)}</h2>
            <div class="meta">${[t.c ? `<span class="cert">${esc(t.c)}</span>` : "", t.t === "m" ? "Film" : "Series", t.y, t.t === "m" ? esc(runtime(t)) : t.ss ? plural(t.ss, "season") : ""].filter(Boolean).join('<span class="dotsep"></span>')}</div>
            <div class="scores">${t.ir ? `<a class="score imdb-s" href="https://www.imdb.com/title/${esc(t.im)}/" target="_blank" rel="noopener"><span class="imdb">IMDb</span><b>${t.ir.toFixed(1)}</b><small>${t.iv >= 1000 ? fmt(t.iv / 1000) + "k" : fmt(t.iv)}</small></a>` : ""}${t.r ? `<span class="score"><span class="star">★</span><b>${t.r.toFixed(1)}</b><small>TMDB</small></span>` : ""}</div>
            ${t.g.length ? `<div class="tgenres">${t.g.map(g => `<span>${esc(DATA.genres[g])}</span>`).join("")}</div>` : ""}</div></div>
        ${air ? `<p class="airing${air.n <= 7 ? " soon" : ""}">${icon(air.premiere ? "spark" : "tv")}<span>${esc(air.long)}</span></p>` : ""}
        ${recentlyLeft(t).length ? `<p class="airing gone">${icon("x")}<span>Left ${esc(recentlyLeft(t).map(([id, d]) => `${DATA.svc[id].name} on ${shortDate(d)}`).join(" and "))}</span></p>` : ""}
        ${isNew(t) ? `<p class="airing new">${icon("bolt")}<span>Just added to ${esc(Object.entries(addedTo(t)).filter(([, d]) => GAME.daysSince(d) <= 21).map(([id]) => DATA.svc[id]?.name).filter(Boolean).join(" and "))}</span></p>` : ""}
        <div class="states s${states.length}">${states.map(([id, ic, l]) => `<button type="button" data-st="${id}" aria-pressed="${st === id}">${icon(ic)}<span>${l}</span></button>`).join("")}</div>
        ${tpFit(t, ex)}
        ${ex?.tg ? `<p class="tagline">${esc(ex.tg)}</p>` : ""}
        ${ov ? (ov.length > 240 ? `<p class="ov clamp" tabindex="0" role="button" aria-label="Show the full description" onclick="this.classList.remove('clamp');this.removeAttribute('role');this.removeAttribute('aria-label')">${esc(ov)}</p>` : `<p class="ov">${esc(ov)}</p>`) : ex === undefined ? `<p class="ov skel" aria-hidden="true"><i></i><i></i><i></i></p>` : ""}
        ${t.lite && ex !== undefined && !ov ? `<p class="muted small">We only have the basics for this one.</p>` : ""}
        <div class="where"><span class="eyebrow">Where to watch</span>${tpCost(t)}${!t.s.length ? `<p class="notstreaming">${icon("x")}<span><b>Not streaming on any of the ${DATA.services.length} services in Australia.</b>${t.rb ? " You can rent or buy it from the digital stores (Apple TV, Google Play, Prime Video)." : ""}</span></p>` : ""}${whereRows(t)}${t.mn ? `<p class="muted small">Checked by hand${typeof t.mn === "string" ? ` on ${new Date(t.mn + "T12:00").toLocaleDateString("en-AU", {day: "numeric", month: "long", year: "numeric"})}` : ""}: the usual listing data doesn't cover it.</p>` : ""}</div>
        <!-- Other features' lines go here, after Where to watch: register them with TITLE_LINES.push(fn) -->
        ${titleLines(t, ex)}
        ${e ? `<div class="rate">
            <div class="rate-top"><span class="rate-l">${e.r ? RATE_WORDS[e.r] : "How was it?"}</span><span class="rate-d">${e.q ? "Seen before" : (e.s === "p" ? "Updated " : "Watched ") + new Date(e.d + "T12:00").toLocaleDateString("en-AU", {day: "numeric", month: "short"})}</span></div>
            <div class="rate-s" role="group" aria-label="Your rating">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-r="${i}" aria-pressed="${e.r === i}" class="${i <= e.r ? "on" : ""}" aria-label="${i} star${i > 1 ? "s" : ""}: ${RATE_WORDS[i]}">${icon("star")}</button>`).join("")}</div>
            ${e.s === "p" ? (() => { const pr = progressOf(t, e), nx = upNext(t, e); return `<div class="episodes">
              <div class="ep-top"><span class="ep-now"><small>Season</small><b>${pr ? pr.se : e.se || 1}</b><small>Episode</small><b>${e.ep || 0}</b>${pr ? `<small>of ${pr.inSeason}</small>` : ""}</span>
                ${pr ? `<span class="ep-pct">${Math.round(pr.pct * 100)}%<small>${fmt(pr.done)} of ${fmt(pr.total)} episodes</small></span>` : ""}</div>
              ${pr ? `<div class="ep-bar">${epsOf(t).map((n, i) => `<i style="flex:${n}" class="${i + 1 < pr.se ? "done" : i + 1 === pr.se ? "now" : ""}"><b style="width:${i + 1 < pr.se ? 100 : i + 1 === pr.se ? Math.min(100, (e.ep || 0) / n * 100) : 0}%"></b></i>`).join("")}</div>` : ""}
              <div class="ep-btns"><button class="btn sm" type="button" data-epd="-1" aria-label="Back one episode">${icon("minus")}</button>
                ${nx ? `<button class="btn primary" type="button" data-epd="1">${icon("check")}Mark S${nx.se} E${nx.ep} watched</button>` : `<button class="btn primary" type="button" data-st="watched">${icon("check")}Finished the series</button>`}
                ${epsOf(t) ? `<button class="btn sm" type="button" data-pick aria-label="Choose the episode you're up to">Up to…</button>` : ""}</div>
            </div>`; })() : ""}
          </div>` : `<p class="hint">${icon("star")}<span>Tap <b>Watched</b> to rate it.</span></p>`}
        ${tpSeasons(t, ex, e)}
        ${tpCast(t, ex)}
        ${(() => { const recs = (ex?.rec || []).map(r => DATA.byKey.get(r)).filter(r => r && r.p && !p.hidden.includes(key(r)))
            .sort((a, b) => (b.s.length ? 1 : 0) - (a.s.length ? 1 : 0)).slice(0, 12);
          return recs.length ? `<div class="mlt"><span class="eyebrow">More like this</span><div class="rail">${recs.map(r => card(r)).join("")}</div></div>` : ""; })()}
        <a class="textlink" href="https://www.themoviedb.org/${t.t === "m" ? "movie" : "tv"}/${t.i}?language=en-AU" target="_blank" rel="noopener">Full details on TMDB${icon("chev")}</a>
        ${t.rb && t.s.length ? `<p class="muted small">Also available to rent or buy.</p>` : ""}
        <a class="textlink" href="https://www.justwatch.com/au/search?q=${encodeURIComponent(t.n)}" target="_blank" rel="noopener">Check JustWatch for rentals and prices${icon("chev")}</a>
        ${tpBar(t, k)}
      </div>`);
    $(".sheet", sheet).scrollTop = scrollTop;
    $("#tshare")?.addEventListener("click", () => shareTitle(t));
    $(".sbody", sheet).onclick = ev => {
      if (tpClick(ev, t, k)) return;
      if (ev.target.closest("[data-pick]")) return episodePicker(k);
      const s = ev.target.closest("[data-st]"), r = ev.target.closest("[data-r]"), se = ev.target.closest("[data-se]"), pn = ev.target.closest("[data-person]"), epd = ev.target.closest("[data-epd]");
      if (pn) showPerson(pn.dataset.person);
      else if (s) act(p2 => setStatus(p2, k, s.dataset.st), t.n, undoText(k, s.dataset.st));
      else if (r) act(p2 => rate(p2, k, Number(r.dataset.r)), t.n, me().log[k]?.r === Number(r.dataset.r) ? "Rating cleared" : null);
      else if (se) act(p2 => { const e2 = p2.log[k]; e2.se = Math.max(1, Math.min(epsOf(t)?.length || t.ss || 99, (e2.se || 1) + Number(se.dataset.se))); e2.ep = 0; e2.d = GAME.today(); }, t.n);
      else if (epd) act(p2 => bumpEpisode(p2, k, t, Number(epd.dataset.epd)), t.n, Number(epd.dataset.epd) > 0 ? "Episode marked" : "Back one episode");
    };
  };
  refreshers = [paint];
  paint();
}

// What a status tap takes away, if anything (null when it only adds).
function undoText(k, st) {
  const p = me(), e = p.log[k];
  if (st === "hidden") return p.hidden.includes(k) ? null : "Hidden from your picks";
  if (st === "want") return p.list.includes(k) ? "Removed from your list" : null;
  if (st === "watched") return e?.s === "w" ? `No longer marked watched${e.r ? ", rating removed" : ""}` : e?.s === "p" && e.ep ? "Marked watched" : p.list.includes(k) ? "Marked watched, off your watchlist" : null;
  if (st === "watching") return e?.s === "p" ? "Progress cleared" : e?.s === "w" && e.r ? "Moved back to watching" : null;
  return null;
}

/* ============================== Search filters ============================== */
const FILTERS = [
  ["src", "Rating from", [["imdb", "IMDb"], ["tmdb", "TMDB"]]],
  ["min", "Rated at least", [[0, "Any"], [6, "6+"], [7, "7+"], [7.5, "7.5+"], [8, "8+"]]],
  ["era", "Released", [["any", "Any time"], ["2020", "2020s"], ["2010", "2010s"], ["2000", "2000s"], ["1990", "1990s"], ["old", "Older"]]],
  ["len", "Length", [["any", "Any"], ["short", "Film under 100 min"], ["epic", "Film over 2½ hrs"], ["mini", "Mini-series"], ["long", "5+ seasons"]]],
  ["lang", "Language", [["any", "Any"], ["en", "English"], ["other", "Not English"]]],
  ["cert", "Classification", [["any", "Any"], ["kids", "G and PG"], ["m", "Up to M"], ["adult", "MA15+ and R18+"]]],
  ["avail", "Where", [["any", "Any service"], ["mine", "What I can watch now"], ["free", "Free only"]]],
];
const F0 = {src: "imdb", min: 0, era: "any", len: "any", lang: "any", cert: "any", avail: "any"};
const ratingOf = (t, src = V.f.src) => src === "imdb" ? (t.ir ?? t.r ?? null) : (t.r ?? null);
function filterFn(f = V.f) {
  const c = C.c;
  return t => {
    if (f.min && !((ratingOf(t, f.src) || 0) >= f.min)) return false;
    if (f.era !== "any") { const y = t.y || 0, r = yrRange(f.era); if (r ? !y || y < r[0] || y > r[1] : f.era === "old" ? y >= 1990 || !y : y < +f.era || y >= +f.era + 10) return false; }
    if (f.len === "short" && !(t.t === "m" && t.rt && t.rt < 100)) return false;
    if (f.len === "epic" && !(t.t === "m" && t.rt >= 150)) return false;
    if (f.len === "mini" && !(t.t === "s" && t.ep && t.ep <= 10)) return false;
    if (f.len === "long" && !(t.t === "s" && t.ss >= 5)) return false;
    if (f.lang === "en" && t.l !== "en") return false;
    if (f.lang === "other" && (!t.l || t.l === "en")) return false;
    if (f.cert !== "any") { const g = certGroup(t.c); if (f.cert === "m" ? !(g === "kids" || g === "m") : g !== f.cert) return false; }
    if (f.avail === "mine" && !t.s.some(id => DATA.svc[id]?.free || c.owned.has(id))) return false;
    if (f.avail === "free" && !t.s.some(id => DATA.svc[id]?.free)) return false;
    return true;
  };
}
// A picked range of years is stored as "r2015-2020".
const yrRange = v => /^r\d{4}-\d{4}$/.test(v) ? v.slice(1).split("-").map(Number) : null;
const filterLabel = (k, opts, f = V.f) => { const r = k === "era" && yrRange(f.era); return r ? (r[0] === r[1] ? `${r[0]}` : `${r[0]}–${r[1]}`) : opts.find(o => String(o[0]) === String(f[k]))?.[1] || ""; };
const activeFilters = (f = V.f) => FILTERS.filter(([k]) => k !== "src" && f[k] !== F0[k]);
const ORDERS = [["you", "Best for you"], ["rated", "Top rated"], ["new", "Newest"], ["pop", "Most popular"]];
const filterCount = () => activeFilters().length + V.svcs.length + (V.order !== "you" ? 1 : 0) + (V.hideSeen ? 0 : 1);
// Recent searches, on this device.
function rememberSearch(q) {
  q = (q || "").trim(); if (q.length < 2) return;
  S.recent = [q, ...(S.recent || []).filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 8); save();
}
// From and to pickers for a range of years; the phone's own wheel picker on iPhone.
function yearPickers([a, b]) {
  const ys = []; for (let y = THIS_YEAR + 1; y >= 1920; y--) ys.push(y);
  const sel = (id, v) => `<select id="${id}">${ys.map(y => `<option value="${y}"${y === v ? " selected" : ""}>${y}</option>`).join("")}</select>`;
  return `<div class="yrange"><label for="yfrom">From</label>${sel("yfrom", a)}<label for="yto">to</label>${sel("yto", b)}</div>`;
}
function filtersSheet() {
  const draft = {...V.f}, extra = {order: V.order, svcs: [...V.svcs], hideSeen: V.hideSeen};
  const paint = () => {
    const p = me(), seen = k => p.log[k] || p.hidden.includes(k);
    const ql = norm(V.q), mood = moodFn(V.mood), person = V.person && PEOPLE ? new Set(PEOPLE.find(x => x.name === V.person)?.keys || []) : null;
    const n = DATA.titles.filter(t => (V.type === "all" || t.t === V.type) && filterFn(draft)(t) && (!extra.svcs.length || t.s.some(id => extra.svcs.includes(id)))
      && !(!ql && extra.hideSeen && seen(key(t))) && (!ql || searchQuery(ql).test(t)) && (ql || V.genre === null || t.g.includes(V.genre)) && (ql || !V.mood || mood(t))
      && (!person || person.has(key(t))) && okForGroup(t)).length;
    openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button>
      <div class="sbody plain fsheet"><div><span class="eyebrow gold">Search</span><h2 class="sh2">Filter and sort</h2></div>
        <div class="fgroup"><span class="eyebrow">Sort by</span><div class="fopts">${ORDERS.map(([v, l]) => `<button type="button" data-ord="${v}" aria-pressed="${extra.order === v}">${l}</button>`).join("")}</div></div>
        <div class="fgroup"><span class="eyebrow">On these services</span><div class="fopts">${DATA.services.map(sv => `<button type="button" class="svopt" data-svc="${sv.id}" style="--c:${sv.color}" aria-pressed="${extra.svcs.includes(sv.id)}"><span class="sw"></span>${esc(sv.name)}</button>`).join("")}</div></div>
        <div class="fgroup"><span class="eyebrow">What you've seen</span><div class="fopts"><button type="button" data-hs="1" aria-pressed="${extra.hideSeen}">Hide it</button><button type="button" data-hs="0" aria-pressed="${!extra.hideSeen}">Show it</button></div></div>
        ${FILTERS.map(([k, label, opts]) => `<div class="fgroup"><span class="eyebrow">${label}</span><div class="fopts">${opts.map(([v, l]) =>
          `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${String(draft[k]) === String(v)}">${l}</button>`).join("")}${k === "era" ? `<button type="button" data-yr aria-pressed="${!!yrRange(draft.era)}">Pick years</button>` : ""}</div>${k === "era" && yrRange(draft.era) ? yearPickers(yrRange(draft.era)) : ""}</div>`).join("")}
        <p class="muted small">IMDb ratings come from IMDb's public ratings file, refreshed weekly; titles without one use TMDB's.</p>
        <div class="fbtns"><button class="btn quiet" type="button" id="fclear">Clear all</button><button class="btn primary" type="button" id="fgo">Show ${plural(n, "result")}</button></div>
      </div>`);
    $(".fsheet", sheet).onclick = e => {
      const y0 = $(".sheet", sheet).scrollTop, again = () => { paint(); $(".sheet", sheet).scrollTop = y0; };
      const o = e.target.closest("[data-ord]"), sv = e.target.closest("[data-svc]"), hs = e.target.closest("[data-hs]");
      if (o) { extra.order = o.dataset.ord; return again(); }
      if (sv) { const id = sv.dataset.svc; extra.svcs = extra.svcs.includes(id) ? extra.svcs.filter(x => x !== id) : [...extra.svcs, id]; return again(); }
      if (hs) { extra.hideSeen = hs.dataset.hs === "1"; return again(); }
      if (e.target.closest("[data-yr]")) { if (!yrRange(draft.era)) draft.era = `r${THIS_YEAR - 5}-${THIS_YEAR}`; again(); return $("#yfrom")?.focus(); }
      const b = e.target.closest("[data-k]");
      if (b) { const k = b.dataset.k, raw = b.dataset.v; draft[k] = typeof F0[k] === "number" ? Number(raw) : raw; const y = $(".sheet", sheet).scrollTop; paint(); $(".sheet", sheet).scrollTop = y; }
    };
    $(".fsheet", sheet).onchange = e => {
      if (!e.target.matches(".yrange select")) return;
      let a = +$("#yfrom").value, b = +$("#yto").value; if (a > b) [a, b] = e.target.id === "yfrom" ? [a, a] : [b, b];
      const y0 = $(".sheet", sheet).scrollTop, id = e.target.id; draft.era = `r${a}-${b}`; paint(); $(".sheet", sheet).scrollTop = y0; $("#" + id)?.focus();
    };
    $("#fclear").onclick = () => { Object.assign(draft, F0, {src: draft.src}); Object.assign(extra, {order: "you", svcs: [], hideSeen: true}); paint(); };
    $("#fgo").onclick = () => { V.f = {...draft}; V.order = extra.order; V.svcs = extra.svcs; V.hideSeen = extra.hideSeen; V.shown = 60; sheet.close(); renderView(); };
  };
  paint();
}

/* ============================== Why this pick ============================== */
// The working behind the monthly pick: each service you don't have, scored the same way the plan scores it.
function whySheet() {
  const {c, months} = C, m0 = months[0], cands = (months.cands || []).slice(0, 6);
  if (!m0) return;
  const max = Math.max(1, ...cands.map(x => x.val));
  openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button>
    <div class="sbody plain why-s"><div><span class="eyebrow gold">This month's service</span><h2 class="sh2">Why ${esc(m0.s.name)}?</h2></div>
      <p>Each service, including the ones you pay for now, scores <b>40 for every title on ${c.together ? "your watchlists" : "your watchlist"}</b>, <b>80 for every show you're part-way through</b>, and <b>a little for every other well-rated title</b> for your taste that you can't watch free (less for each one, so a huge library can't outvote your list). A new season of a show you follow counts once it has finished coming out, or while it airs if you watch it weekly. The score is then weighed against the price, so a dear service needs more reasons.</p>
      <ol class="why-list">${cands.map(x => `<li class="${x.s === m0.s ? "on" : ""}" style="--c:${x.s.color}">
        <span class="wn"><span class="sw"></span><b>${esc(x.s.name)}</b><small>${x.s.from ? money(x.s.from) + "/mo" : ""}${x.kept ? " · you have it" : ""}</small></span>
        <span class="wbar"><i style="width:${x.val / max * 100}%"></i></span>
        <span class="wd">${esc(reasons(x)) || "Nothing for you yet"}${x.back.length ? ` · ${esc(x.back[0].n)} returns` : ""}</span></li>`).join("")}</ol>
      ${rotationWhy(m0)}
      <p class="muted small">Rate what you've seen and add to your watchlist to sharpen it.</p>
      <div class="row-btns"><button class="btn" type="button" data-act="compare" data-arg="${m0.s.id}">${icon("sliders")}Compare ${esc(m0.s.name)} with another</button></div>
    </div>`);
}

/* ============================== Compare ============================== */
// Two services side by side, on the numbers that decide a month: what's there for you, what's exclusive,
// what's coming, and what it costs.
const CMP = {a: null, b: null};
function compareSheet(a, b) {
  const paid = DATA.services;
  CMP.a = a || CMP.a || C.months[0]?.s.id || C.pickR?.s.id || DATA.paid[0].id;
  CMP.b = b || (CMP.b && CMP.b !== CMP.a ? CMP.b : (C.toAdd.find(r => r.s.id !== CMP.a) || C.per.find(r => r.s.id !== CMP.a)).s.id);
  const paint = () => {
    const p = me(), c = C.c, ra = C.per.find(r => r.s.id === CMP.a), rb = C.per.find(r => r.s.id === CMP.b);
    const sides = [ra, rb].map(r => {
      const s = r.s, set = new Set(r.match);
      const list = group().flatMap(x => x.list).filter((k, i, arr) => arr.indexOf(k) === i).map(k => DATA.byKey.get(k)).filter(t => t && t.s.includes(s.id)).length;
      const back = DATA.titles.filter(t => t.s.includes(s.id) && airing(t)?.premiere && airing(t).n >= 0 && airing(t).n <= 60).length;
      const fresh = DATA.titles.filter(t => isNew(t, [s.id])).length;
      const top = r.match.slice(0, 50).map(t => t.ir || t.r).filter(Boolean);
      const yo = yearlyFor(s, s.from || 0);
      return {r, s, set, list, back, fresh, avg: top.length ? top.reduce((x, y) => x + y, 0) / top.length : null, yo,
        price: s.free ? 0 : GAME.priceOf(p, DATA, s.id), have: s.free || c.owned.has(s.id)};
    });
    const [A, B] = sides;
    const elsewhere = (t, self) => t.s.some(id => id !== self && (DATA.svc[id]?.free || C.c.owned.has(id)));
    const onlyA = A.r.match.filter(t => !t.s.includes(B.s.id) && !elsewhere(t, A.s.id)), onlyB = B.r.match.filter(t => !t.s.includes(A.s.id) && !elsewhere(t, B.s.id));
    const both = A.r.match.filter(t => t.s.includes(B.s.id)).length;
    const rows = [
      ["Titles for your taste", A.r.match.length, B.r.match.length, 1],
      ["Only on this one", onlyA.length, onlyB.length, 1],
      ["Great ones you can't get elsewhere", A.r.good, B.r.good, 1],
      [c.together ? "From your lists" : "From your list", A.list, B.list, 1],
      ["Average rating of your top 50", A.avg, B.avg, 1, v => v ? v.toFixed(1) : "–"],
      ["New seasons, next 2 months", A.back, B.back, 1],
      ["Just added", A.fresh, B.fresh, 1],
      ["Price a month", A.price, B.price, -1, (v, x) => x.s.free ? "Free" : money(v)],
    ];
    let winsA = 0, winsB = 0;
    const cell = (v, o, dir, fmtV, x) => { const better = v !== null && o !== null && (dir > 0 ? v > o : v < o); return `<td class="${better ? "win" : ""}">${fmtV ? fmtV(v, x) : fmt(v)}</td>`; };
    const trs = rows.map(([l, va, vb, dir, fv]) => {
      if (va !== null && vb !== null && va !== vb) (dir > 0 ? va > vb : va < vb) ? winsA++ : winsB++;
      return `<tr><th>${l}</th>${cell(va, vb, dir, fv, A)}${cell(vb, va, dir, fv, B)}</tr>`;
    }).join("");
    // Genre strengths: the genres that matter to you (or the biggest overall), counted on each side.
    const gs = (c.liked.size ? [...c.liked] : DATA.genres.map((g, i) => i)).map(g => [g, A.r.match.filter(t => t.g.includes(g)).length, B.r.match.filter(t => t.g.includes(g)).length])
      .filter(x => x[1] + x[2]).sort((x, y) => (y[1] + y[2]) - (x[1] + x[2])).slice(0, 6);
    const gmax = Math.max(1, ...gs.flatMap(x => [x[1], x[2]]));
    const winner = winsA === winsB ? null : winsA > winsB ? A : B;
    const pick = (cur, other) => `<div class="cmp-pick">${paid.filter(s => s.id !== other).map(s => `<button type="button" class="chip sm" data-pick="${cur}" data-id="${s.id}" style="--c:${s.color}" aria-pressed="${CMP[cur] === s.id}"><span class="sw"></span>${esc(s.name)}</button>`).join("")}</div>`;
    openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button>
      <div class="sbody plain cmp">
        <div><span class="eyebrow gold">Side by side${c.together ? `, for ${esc(groupName())}` : ""}</span><h2 class="sh2">Compare</h2></div>
        <details class="cmp-choose"><summary>Change services</summary>${pick("a", CMP.b)}<span class="muted small">versus</span>${pick("b", CMP.a)}</details>
        <div class="cmp-head">${[A, B].map(x => `<div style="--c:${x.s.color}" class="${winner === x ? "top" : ""}"><span class="sw"></span><b>${esc(x.s.name)}</b><small>${x.have ? (x.s.free ? "Free" : "You have it") : money(x.price) + " a month"}</small>${winner === x ? `<span class="cmp-crown">${icon("trophy")}Better for you</span>` : ""}</div>`).join("")}</div>
        <table class="cmp-t"><tbody>${trs}</tbody></table>
        <p class="cmp-verdict">${winner ? `<b>${esc(winner.s.name)}</b> wins ${Math.max(winsA, winsB)} of ${winsA + winsB} head to heads${winner.price > (winner === A ? B : A).price ? `, though it costs ${money(winner.price - (winner === A ? B : A).price)} more a month` : ""}.` : "Too close to call. Go with the one your list needs."} ${both ? `${fmt(both)} of your titles are on both.` : ""}</p>
        ${gs.length ? `<div class="cmp-genres"><span class="eyebrow">Genre by genre</span>${gs.map(([g, a1, b1]) => `<div class="cg"><span class="cg-a"><i style="width:${a1 / gmax * 100}%;--c:${A.s.color}"></i><b>${a1}</b></span><span class="cg-n">${esc(DATA.genres[g])}</span><span class="cg-b"><b>${b1}</b><i style="width:${b1 / gmax * 100}%;--c:${B.s.color}"></i></span></div>`).join("")}</div>` : ""}
        ${[[A, onlyA], [B, onlyB]].map(([x, only]) => only.length ? `<div class="cmp-only"><span class="eyebrow">Only on ${esc(x.s.name)}, best for you</span><div class="rail">${only.slice(0, 12).map(t => card(t, {services: false})).join("")}</div></div>` : "").join("")}
      </div>`);
    $(".cmp-choose", sheet).onclick = e => { const b2 = e.target.closest("[data-pick]"); if (!b2) return; CMP[b2.dataset.pick] = b2.dataset.id; paint(); $(".cmp-choose", sheet).open = true; };
  };
  refreshers = [];
  paint();
}

/* ============================== Everything index ============================== */
// Every title on every service plus well-known ones that aren't streaming (data/all.json), loaded the
// first time someone searches. Titles outside the catalogue become light entries: name, year, poster, services.
let ALL = null, allLoading = null;
let allFailed = false;
function loadAll() {
  allFailed = false;
  allLoading ||= fetch(dataUrl("data/all.json", "all"), {cache: dataCache("all")}).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(x => {
    ALL = [];
    for (let j = 0; j < x.id.length; j++) {
      const id = x.id[j], k = (id < 0 ? "s" : "m") + Math.abs(id), m = x.m[j];
      let t = DATA.byKey.get(k);
      if (!t) {
        t = {i: Math.abs(id), t: k[0], n: x.n[j], y: x.y[j] || null, g: [], r: null, v: x.v[j], pop: 0, p: x.p[j] ? `/${x.p[j]}.jpg` : null, b: null, l: null, lite: 1,
          s: x.svcs.filter((sid, i) => m & (1 << i) && DATA.svc[sid])};
        DATA.byKey.set(k, t);
      }
      if (m & (1 << 30)) t.rb = 1;
      ALL.push({t, n: nm(t)});
    }
    if (V.tab === "search") drawResults();
  }).catch(() => { allLoading = null; allFailed = true; if (V.tab === "search") drawResults(); });
  return allLoading;
}
// The one-line answer: where it's streaming, or that it isn't.
// Where-to-watch rows, best first; a row is a link to the service when it has a search link (services.json `open`).
const svcRank = s => me().owned.includes(s.id) ? 0 : hhHas(s.id) ? 1 : s.free ? 2 : 3 + (s.from || 99) / 1000;
function whereRows(t) {
  const rank = svcRank;
  return t.s.map(id => DATA.svc[id]).filter(Boolean).sort((a, b) => rank(a) - rank(b)).map(s => {
    const label = s.free ? "Free" : hasLabel(s.id) || (s.from ? "from " + money(s.from) + "/month" : "price unknown");
    const url = s.open ? s.open.replace("{q}", encodeURIComponent(t.n)) : null;
    return url ? `<a style="--c:${s.color}" href="${esc(url)}" target="_blank" rel="noopener"><span class="sw"></span>Open in ${esc(s.name)}<small>${label}</small>${icon("chev")}</a>`
      : `<div style="--c:${s.color}"><span class="sw"></span>${esc(s.name)}<small>${label}</small></div>`;
  }).join("");
}
// Who in the household pays for a service: "You have it", "Sam has it".
const hhHas = id => S.profiles.some(o => o.owned.includes(id));
const hasLabel = id => me().owned.includes(id) ? "You have it" : (o => o ? `${esc(o.name)} has it` : null)(S.profiles.find(o => o.owned.includes(id)));
function whereLine(t, p = me()) {
  const on = t.s.map(id => DATA.svc[id]).filter(Boolean);
  if (!on.length) return {yes: false, text: `Not streaming on any service in Australia${t.rb ? ". You can rent or buy it." : "."}`};
  const have = on.filter(s => s.free || hhHas(s.id));
  return {yes: true, on, have, text: have.length ? `You can watch it now on ${listJoin(have.map(s => s.name))}${have.some(s => s.free) && have.every(s => s.free) ? ", free" : ""}`
    : `On ${on.map(s => s.name).join(", ").replace(/, ([^,]*)$/, " and $1")}`};
}

/* ============================== People ============================== */
// Cast, directors and creators, loaded the first time someone searches.
let PEOPLE = null, peopleLoading = null;
function loadPeople() {
  peopleLoading ||= fetch(dataUrl("data/people.json", "people"), {cache: dataCache("people")}).then(r => r.json()).then(x => {
    PEOPLE = x.map(([name, keys]) => ({name, keys, n: norm(name)}));
    if (V.tab === "search") drawResults();
  }).catch(() => { PEOPLE = []; });
  return peopleLoading;
}
function peopleMatching(ql) {
  if (!PEOPLE || ql.length < 3) return [];
  const words = n => n.split(" ");
  return PEOPLE.filter(p => p.n.includes(ql))
    .map(p => ({p, r: p.n === ql ? 0 : p.n.startsWith(ql) || words(p.n).some(w => w.startsWith(ql)) ? 1 : 2}))
    .sort((a, b) => a.r - b.r || b.p.keys.length - a.p.keys.length).slice(0, 8).map(x => x.p);
}
function showPerson(name) {
  V.person = name; V.q = ""; V.genre = null; V.shown = 60;
  const go = () => { if (location.hash !== "#search") V.jumpTop = true, location.hash = "#search"; else { renderView(); scrollTo(0, 0); } };
  // From a title page: close it first and let it take back its history entries, so Back from Search returns to
  // where the page was opened (changing tab straight away left Back landing on Discover, or doing nothing).
  if (sheet.open) { afterClose = go; sheet.close(); } else go();
}

/* ============================== Updates ============================== */
// Things worth knowing since last time: new seasons and episodes of your shows, list titles that just
// landed somewhere you can watch, bills about to renew and deals about to end. Each has a stable id so the
// bell counts only what's new.
function updates() {
  const p = me(), out = [], owned = C.c.owned;
  const canWatch = id => owned.has(id) || DATA.svc[id]?.free;
  const listS = new Set(p.list);
  const fan = k => listS.has(k) || p.log[k]?.s === "p" || (p.log[k]?.s === "w" && p.log[k].r !== 1 && p.log[k].r !== 2);
  for (const t of DATA.titles) {
    const k = key(t);
    if (fan(k)) {
      const a = airing(t);
      if (a && a.premiere && a.n <= 30) {
        const on = t.s.map(id => DATA.svc[id]).filter(Boolean), have = on.find(s => canWatch(s.id));
        out.push({id: `pr:${k}:${t.nxs}`, k, icon: "spark", d: t.nx, sort: a.n,
          html: `<b>${esc(t.n)}</b> season ${t.nxs} ${a.n < 0 ? "is out" : "starts " + (a.n <= 1 ? (a.n ? "tomorrow" : "today") : shortDate(t.nx))} on ${esc(on.map(s => s.name).join(" and "))}${have ? "" : `<em>Not on your services</em>`}`});
      } else if (a && !a.premiere && p.log[k]?.s === "p" && a.n >= -3 && a.n <= 7)
        out.push({id: `ep:${k}:${t.nx}`, k, icon: "tv", d: t.nx, sort: a.n, html: `New <b>${esc(t.n)}</b> episode ${a.n < 0 ? "is out" : a.n <= 1 ? (a.n ? "tomorrow" : "today") : shortDate(t.nx)} (S${t.nxs} E${t.nxe})`});
    }
    if (listS.has(k) && addedTo(t)) for (const [id, d] of Object.entries(addedTo(t))) if (GAME.daysSince(d) <= 21)
      out.push({id: `add:${k}:${id}`, k, icon: "bolt", d, sort: -GAME.daysSince(d) - 30,
        html: `<b>${esc(t.n)}</b> from your list just landed on ${esc(DATA.svc[id]?.name || id)}${canWatch(id) ? `<em>${DATA.svc[id]?.free ? "Free to watch" : "You have it"}</em>` : ""}`});
  }
  // Something you want to watch, or are partway through, has left a service.
  for (const k of new Set([...p.list, ...Object.keys(p.log).filter(x => p.log[x].s === "p")])) {
    const t = DATA.byKey.get(k); if (!t) continue;
    for (const [id, d] of recentlyLeft(t, 21)) {
      const still = t.s.map(x => DATA.svc[x]?.name).filter(Boolean);
      out.push({id: `left:${k}:${id}:${d}`, k, icon: "x", d, sort: -GAME.daysSince(d) - 20,
        html: `<b>${esc(t.n)}</b> left ${esc(DATA.svc[id].name)} on ${shortDate(d)}<em>${still.length ? `Still on ${esc(still.join(" and "))}` : "Not streaming anywhere now"}</em>`});
    }
  }
  for (const id of []) { const r = nextRenewal(p, id); if (r && daysTo(r) <= 3)
    out.push({id: `rn:${id}:${r}`, sub: id, icon: "calendar", d: r, sort: daysTo(r) - 50,
      html: `<b>${esc(DATA.svc[id].name)}</b> renews ${daysTo(r) === 0 ? "today" : daysTo(r) === 1 ? "tomorrow" : "in " + daysTo(r) + " days"}, ${money(p.yearly[id] || GAME.priceOf(p, DATA, id))}`}); }
  for (const d of DATA.deals?.deals || []) if (d.until && d.until >= GAME.today() && daysTo(d.until) <= 7)
    out.push({id: `deal:${d.title}`, spend: 1, icon: "tag", d: d.until, sort: daysTo(d.until),
      html: `Deal ending ${shortDate(d.until)}: <b>${esc(d.title)}</b>`});
  return out.sort((a, b) => a.sort - b.sort);
}
function updatesSheet() {
  const p = me(), ups = updates(), seen = new Set(p.updSeen);
  openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button>
    <div class="sbody plain"><div><span class="eyebrow gold">For ${esc(p.name)}</span><h2 class="sh2">Updates</h2></div>
      ${ups.length ? `<ul class="upd">${ups.map(u => `<li class="${seen.has(u.id) ? "" : "unread"}"><button type="button" ${u.k ? `data-open="${u.k}"` : u.sub ? `data-act="sub" data-arg="${u.sub}"` : `data-go="spend"`}>
          <span class="ui">${icon(u.icon)}</span><span class="ut">${u.html}</span>${icon("chev")}</button></li>`).join("")}</ul>`
        : `<div class="emptystate">${icon("bell", "big")}<b>All quiet</b><p>New seasons of your shows, watchlist titles landing on your services and deals about to end show up here.</p></div>`}
      <p class="muted small">Follows the shows you've watched, are watching or have on your list. Checked weekly.</p>
    </div>`);
  $(".upd", sheet)?.addEventListener("click", e => { if (e.target.closest("[data-go]")) { sheet.close(); V.jumpTop = true; location.hash = "#spend"; } });
  p.updSeen = [...new Set([...p.updSeen, ...ups.map(u => u.id)])].slice(-400); save();
  sheet.addEventListener("close", () => renderView(true), {once: true});
}

/* ============================== Episodes ============================== */
// Episodes per season from TMDB (t.eps), else an even split of the total. A Watching entry keeps the season
// (e.se) and the last episode finished in it (e.ep, 0 = none yet).
// One more episode watched: rolls into the next season at the end of one.

/* ============================== Tonight ============================== */
// Something to start now: on a service someone here has (or a free one), not seen by anyone in the group,
// matched to the group's taste, and short enough for the time picked. Watchlists count most.
const TONIGHT = {time: "any", mood: null, seed: 0};
const MOODS = [["Laugh", ["Comedy"]], ["Edge of my seat", ["Thriller", "Mystery", "Crime"]], ["Big and fun", ["Action", "Adventure", "Sci-Fi", "Fantasy"]],
  ["Something real", ["Documentary", "History"]], ["Feel something", ["Drama", "Romance"]], ["Easy watching", ["Family", "Animation", "Reality"]], ["Scare me", ["Horror"]]];
function tonightPool(n, o = TONIGHT) {
  const c = C.c, score = C.score, ps = c.ps;
  const can = t => t.s.some(id => DATA.svc[id]?.free || c.owned.has(id));
  const lists = ps.map(p => new Set(p.list)), hid = ps.map(p => new Set(p.hidden));
  const seen = k => ps.some((p, i) => p.log[k] || hid[i].has(k));
  const moodG = o.mood !== null ? MOODS[o.mood][1].map(g => DATA.genres.indexOf(g)) : null, firstOnly = o.mood !== null && MOODS[o.mood][0] === "Laugh";
  const fits = t => o.time === "any" ? true
    : o.time === "short" ? (t.t === "m" ? t.rt && t.rt <= 105 : t.er && t.er <= 35)
    : o.time === "film" ? t.t === "m" && (!t.rt || t.rt <= 160)
    : t.t === "s" && t.ss;
  let rnd = o.seed * 9301 + 49297;
  const rand = () => (rnd = (rnd * 9301 + 49297) % 233280) / 233280;
  const out = [];
  for (const t of DATA.titles) {
    const k = key(t);
    if (!t.p || !can(t) || seen(k) || !fits(t) || (t.r && t.r < 6.3) || !okForGroup(t)) continue;
    if (moodG && !(firstOnly ? moodG.includes(t.g[0]) : t.g.some(g => moodG.includes(g)))) continue;
    const listed = ps.filter((p, i) => lists[i].has(k));
    const sc = score(t);
    if (sc === null && !listed.length && !moodG) continue;          // picking a mood overrides your usual genres
    out.push({t, listed, w: (sc || 8) + listed.length * 4 + (t.r || 6.5) * .4 + rand() * 3});
  }
  return out.sort((a, b) => b.w - a.w).slice(0, n || 30).map(x => n ? x.t : x);
}
// Starting something tonight: a series goes to Watching for everyone planning together; a film is
// remembered and the app asks how it was next time it opens.
function watchTonight(t, both) {
  const k = key(t), ps = both && S.profiles.length > 1 ? S.profiles : group();
  const where = whereLine(t), on = where.have?.length ? ` on ${where.have.map(s => s.name).join(" and ")}` : "";
  act(() => {                                          // through act(), so Undo puts Watching back as it was
    for (const q of ps) {
      if (t.t === "s") { if (q.log[k]?.s !== "p") setStatus(q, k, "watching"); }
      else q.tonight = {k, d: GAME.today(), at: Date.now()};
    }
  }, null, t.t === "s" ? `${t.n} is in Continue watching${on ? `. Watch it${on}` : ""}` : `Enjoy ${t.n}${on}`);
}
let returnTo = null;          // a sheet to come back to with Back (Tonight → More about it → Back)
function tonightSheet(resume) {
  let picks = [];
  let i = 0;
  const reshuffle = () => { picks = tonightPool(0); TONIGHT.i = 0; i = 0; };
  TONIGHT.seed ||= Date.now() % 1000; reshuffle();
  if (resume && TONIGHT.at) i = TONIGHT.i = Math.min(TONIGHT.at, Math.max(0, picks.length - 1));
  // The most recent show someone here is part-way through, with an aired episode waiting, on a service you have.
  const carry = (() => { const c = C.c; for (const p of c.ps) for (const [k, e] of Object.entries(p.log).filter(([, e]) => e.s === "p").sort((a, b) => b[1].d.localeCompare(a[1].d))) {
    const t = DATA.byKey.get(k), nx = t && upNext(t, e); if (nx && t.s.some(id => c.owned.has(id) || DATA.svc[id]?.free)) return {t, nx}; } return null; })();
  const paint = () => {
    TONIGHT.at = i;
    const x = picks[i], t = x?.t, c = C.c;
    const svc = t && DATA.svc[t.s.find(id => c.owned.has(id)) || t.s.find(id => DATA.svc[id]?.free)];
    const why = t ? [x.listed.length ? `On ${x.listed.map(p => p === me() ? "your" : esc(p.name) + "'s").join(" and ")} list` : null,
      t.g.slice(0, 2).map(g => DATA.genres[g]).join(" · "), runtime(t)].filter(Boolean) : [];
    openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button>
      <div class="sbody plain tonight">
        <div><span class="eyebrow gold">Tonight${c.together ? `, for ${esc(groupName())}` : ""}</span><h2>${c.together ? "What should we watch?" : "What should I watch?"}</h2></div>
        ${carry ? `<button class="tn-carry" type="button" data-carry="${key(carry.t)}"><span class="poster">${carry.t.p ? img(POSTER_SM + carry.t.p, "", true) : ""}</span><span><small>Or carry on</small><b>${esc(carry.t.n)}</b><span>S${carry.nx.se} E${carry.nx.ep} is next</span></span>${icon("chev")}</button>` : ""}
        <div class="seg wide" role="group" aria-label="Time">${[["any", "Anything"], ["short", "Quick one"], ["film", "A film"], ["series", "Start a series"]].map(([v, l]) =>
          `<button type="button" data-time="${v}" aria-pressed="${TONIGHT.time === v}">${l}</button>`).join("")}</div>
        <div class="chips moods">${MOODS.map(([l], j) => TONIGHT.time === "series" && l === "Scare me" ? "" : `<button class="chip sm" type="button" data-mood="${j}" aria-pressed="${TONIGHT.mood === j}">${l}</button>`).join("")}</div>
        ${t ? `<div class="tn-pick" style="--c:${svc?.color || "var(--gold)"}">
            <div class="tn-art">${t.b ? backdrop(t.b) : img(POSTER + t.p, "blur", true)}<span class="tn-count">${i + 1} of ${picks.length}</span></div>
            <div class="tn-body"><span class="poster">${img(POSTER + t.p, "", true)}</span>
              <div><b>${esc(t.n)}</b><span class="meta">${[t.c ? `<span class="cert">${esc(t.c)}</span>` : "", t.t === "m" ? "Film" : "Series", t.y, t.r ? `<span class="star">★ ${t.r.toFixed(1)}</span>` : ""].filter(Boolean).join('<span class="dotsep"></span>')}</span>
                <span class="tn-why">${why.join(" · ")}</span>
                ${svc ? `<span class="on1" style="--c:${svc.color}">${esc(svc.name)}${svc.free ? " · free" : ""}</span>` : ""}</div></div>
          </div>
          <button class="textlink tg-link" type="button" id="tntg">${icon("users")}Pick together: swipe and match${icon("chev")}</button>
          <div class="tn-btns"><button class="btn" type="button" id="tnno">${icon("x")}Show another</button><button class="btn" type="button" id="tnmore">More about it</button><button class="btn primary" type="button" id="tnyes">${icon("play")}Watch this</button></div>`
        : `<div class="emptystate">${icon("tv", "big")}<b>Nothing fits</b><p>Try another mood or time, or add services you pay for in Spend.</p></div>`}
      </div>`);
    $(".seg", sheet).onclick = e => { const b = e.target.closest("[data-time]"); if (b) { TONIGHT.time = b.dataset.time; reshuffle(); paint(); } };
    $(".moods", sheet).onclick = e => { const b = e.target.closest("[data-mood]"); if (b) { const m = Number(b.dataset.mood); TONIGHT.mood = TONIGHT.mood === m ? null : m; reshuffle(); paint(); } };
    $("#tnno")?.addEventListener("click", () => { i = (i + 1) % picks.length; paint(); });
    $("#tntg")?.addEventListener("click", togetherSheet);
    $("[data-carry]", sheet)?.addEventListener("click", e => { returnTo = {f: () => tonightSheet(true), label: "Tonight"}; history.pushState({sheet: 1}, ""); openDetail(e.currentTarget.dataset.carry); });
    $("#tnmore")?.addEventListener("click", () => { returnTo = {f: () => tonightSheet(true), label: "Tonight"}; history.pushState({sheet: 1}, ""); openDetail(key(t)); });
    $("#tnyes")?.addEventListener("click", () => { watchTonight(t); sheet.close(); });
  };
  refreshers = [];
  paint();
}

/* ============================== Decide together ============================== */
// Pass-the-phone: each person swipes the same 12 picks; the ones you both say yes to are your matches.
function togetherSheet() {
  const names = S.profiles.length > 1 ? [me().name, others()[0].name] : [me().name, "Your partner"];
  const wasTogether = S.together;
  if (S.profiles.length > 1 && !wasTogether) { S.together = true; C = compute(); }
  const deck = tonightPool(0).slice(0, 8).map(x => x.t);
  if (S.profiles.length > 1 && !wasTogether) { S.together = false; C = compute(); }
  const filt = [TONIGHT.time !== "any" ? {short: "Quick one", film: "A film", series: "Start a series"}[TONIGHT.time] : "", TONIGHT.mood !== null ? MOODS[TONIGHT.mood][0] : ""].filter(Boolean).join(" · ");
  const votes = [[], []];
  let who = 0, i = 0, phase = deck.length ? "intro" : "empty";
  const paint = () => {
    let body = "";
    if (phase === "empty") body = `<div class="emptystate">${icon("tv", "big")}<b>Nothing to pick from</b><p>Try another mood or time in Tonight first.</p></div>`;
    else if (phase === "intro" || phase === "pass") body = `<div class="tg-pass">${icon("users", "big")}<b>${phase === "intro" ? `${esc(names[0])} first` : `Pass to ${esc(names[1])}`}</b>
        <p>${phase === "intro" ? `Swipe through ${deck.length} picks${filt ? ` (${esc(filt)})` : ""}, none either of you has seen. Yes or nope, no peeking at the other person's answers.` : `${esc(names[0])} is done. ${esc(names[1])}, it's your turn on the same ${deck.length}.`}</p>
        <button class="btn primary big" type="button" id="tggo">I'm ${esc(names[who])}, start</button>${phase === "intro" ? pickEntry(names[1]) : ""}</div>`;
    else if (phase === "swipe") { const t = deck[i], sv = DATA.svc[t.s.find(id => C.c.owned.has(id)) || t.s.find(id => DATA.svc[id]?.free) || t.s[0]];
      body = `<div class="tg-top"><b>${esc(names[who])}</b><span>${i + 1} of ${deck.length}</span></div>
        <div class="tg-card" id="tgc">${img(POSTER + t.p, "in", true)}<span class="dlabel left" aria-hidden="true">Nope</span><span class="dlabel right" aria-hidden="true">Yes</span>
          <div class="dinfo"><b>${esc(t.n)}</b><span>${[t.t === "m" ? "Film" : "Series", t.y, runtime(t), sv?.name].filter(Boolean).join(" · ")}</span></div></div>
        <div class="tg-btns"><button class="btn big" type="button" data-v="0">${icon("x")}Nope</button><button class="btn primary big" type="button" data-v="1">${icon("heart")}Yes</button></div>`; }
    else { const both = deck.filter((t, j) => votes[0][j] && votes[1][j]), one = deck.filter((t, j) => votes[0][j] !== votes[1][j] && (votes[0][j] || votes[1][j]));
      body = both.length ? `<div class="tg-win"><span class="eyebrow gold">It's a match${both.length > 1 ? ` · ${both.length} of them` : ""}</span>
          <button class="tg-match" type="button" data-open="${key(both[0])}">${both[0].b ? backdrop(both[0].b) : img(POSTER + both[0].p, "", true)}<b>${esc(both[0].n)}</b></button>
          ${both.length > 1 ? `<div class="rail">${both.slice(1).map(t => card(t)).join("")}</div>` : ""}
          <button class="btn primary big" type="button" id="tgwatch">${icon("play")}Watch ${esc(both[0].n)}</button></div>`
        : `<div class="tg-pass">${icon("x", "big")}<b>No matches</b><p>${one.length ? `${plural(one.length, "title")} got one yes. Try again with a different mood, or go with one of these.` : "Nobody said yes to anything. Shuffle and go again."}</p></div>
          ${one.length ? `<div class="rail">${one.map(t => card(t)).join("")}</div>` : ""}`;
      body += `<button class="btn" type="button" id="tgagain">${icon("undo")}New picks, go again</button>`; }
    openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button><div class="sbody plain together"><div><span class="eyebrow gold">Pick together</span><h2 class="sh2">Swipe and match</h2></div>${body}</div>`, "qr");
    $("#tggo")?.addEventListener("click", () => { phase = "swipe"; i = 0; paint(); });
    $("#tgagain")?.addEventListener("click", () => { TONIGHT.seed++; sheet.close(); setTimeout(togetherSheet, 50); });
    $("#tgwatch")?.addEventListener("click", () => { const t = deck.find((x, j) => votes[0][j] && votes[1][j]); watchTonight(t, true); sheet.close(); });
    const vote = v => { votes[who][i] = v; i++; if (i >= deck.length) { if (who === 0) { who = 1; phase = "pass"; } else phase = "done"; } paint(); };
    $(".tg-btns", sheet)?.addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (b) vote(b.dataset.v === "1"); });
    const card_ = $("#tgc");
    if (card_) {
      let x0 = null;
      card_.onpointerdown = e => { x0 = e.clientX; card_.setPointerCapture(e.pointerId); };
      card_.onpointermove = e => { if (x0 === null) return; const dx = e.clientX - x0; card_.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; card_.classList.toggle("yes", dx > 60); card_.classList.toggle("no", dx < -60); };
      card_.onpointerup = e => { const dx = e.clientX - (x0 ?? e.clientX); x0 = null; if (Math.abs(dx) > 90) vote(dx > 0); else { card_.style.transform = ""; card_.classList.remove("yes", "no"); } };
    }
  };
  refreshers = [];
  paint();
}

/* ============================== title extras ============================== */
// Full overview, cast, trailer: one small file per hundredth of TMDB ids, loaded when a title is opened.
const EXTRA = {};
function extra(t) {
  const n = t.i % 100;
  EXTRA[n] ||= fetch(dataUrl(`data/t/${n}.json`, "t"), {cache: dataCache("t")}).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { delete EXTRA[n]; return {}; });
  return EXTRA[n].then(x => x[key(t)] || null);
}
let MANIFEST = null;
const dataUrl = (u, k) => MANIFEST?.[k] ? `${u}?h=${MANIFEST[k]}` : u;
const dataCache = k => MANIFEST?.[k] ? "default" : "no-cache";
const listJoin = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const shortDate = d => new Date(d + "T12:00").toLocaleDateString("en-AU", {weekday: daysTo(d) < 7 ? "short" : undefined, day: "numeric", month: "short"});
const daysTo = d => Math.round((new Date(d + "T12:00") - new Date(GAME.today() + "T12:00")) / 864e5);
// What's next for a series: a season premiere or the next episode, if TMDB knows the date.
let AIR = new Map(), airDay = "";
function airing(t) {
  if (t.t !== "s" || !t.nx) return null;
  const today = GAME.today(); if (today !== airDay) { AIR = new Map(); airDay = today; }
  if (AIR.has(t) && AIR.get(t).nx === t.nx) return AIR.get(t).a;
  const a = airing0(t); AIR.set(t, {nx: t.nx, a}); return a;
}
function airing0(t) {
  const n = daysTo(t.nx);
  if (n < -6) return null;
  const premiere = t.nxe === 1;
  const when = n < 0 ? "out now" : n === 0 ? "today" : n === 1 ? "tomorrow" : shortDate(t.nx);
  return {n, premiere, short: premiere ? `S${t.nxs} · ${n < 0 ? "out now" : when}` : `New episode ${when}`,
    long: premiere ? `Season ${t.nxs} ${n < 0 ? "is out now" : "starts " + (n <= 1 ? when : shortDate(t.nx))}` : `New episode ${n < 0 ? "out now" : (n <= 1 ? when : shortDate(t.nx))} (S${t.nxs} E${t.nxe})`};
}
// Arrivals and departures come from the weekly full-index comparison (data/changes.json).
const addedTo = t => DATA.changes?.added?.[key(t)] || t.a || null;
const leftFrom = t => DATA.changes?.left?.[key(t)] || null;
const isNew = (t, ids) => { const a = addedTo(t); return !!a && Object.entries(a).some(([id, d]) => (!ids || ids.includes(id)) && GAME.daysSince(d) <= 21); };
const recentlyLeft = (t, days = 30) => Object.entries(leftFrom(t) || {}).filter(([id, d]) => DATA.svc[id] && !t.s.includes(id) && GAME.daysSince(d) <= days);

// Send one title: the share sheet on phones, else copy the link.
async function shareTitle(t) {
  const url = `${location.origin}${location.pathname}#t=${key(t)}`, w = whereLine(t);
  const text = `${t.n}${t.y ? ` (${t.y})` : ""}: ${w.yes ? `on ${w.on.map(s => s.name).join(", ")}` : "not streaming in Australia right now"}. Watch this?`;
  try { if (navigator.share) { await navigator.share({title: t.n, text, url}); return; } } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(`${text} ${url}`); note("Link copied", "Paste it into a message"); } catch (e) { prompt("Copy this link", url); }
}

/* ============================== Quick rate ============================== */
function quickRate(intro) {
  const p = me();
  const c = context(), score = scorer(c);
  const seen = new Set([...Object.keys(p.log), ...p.hidden, ...p.list, ...p.skip]);
  // Famous titles first (you're most likely to have seen them), nudged towards your taste.
  const picked = new Set(group().flatMap(q => q.genres));
  const pool = DATA.byVotes.slice(0, 1500).filter(t => t.p && !seen.has(key(t)) && okForGroup(t))
    .map(t => [Math.log10(t.v + 10) * 2 + (score(t) !== null ? 1.2 : 0) + (t.g.some(g => picked.has(g)) ? 4 : 0) + Math.random() * 0.8, t]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  let i = 0, done = 0, xpRun = 0;
  const history = [];
  refreshers = [];
  session = {xp: 0, level: null, badges: []};
  sheet.addEventListener("close", () => {
    const s = session; session = null;
    if (s && done) note(`${plural(done, "rating")} saved`, "Your suggestions are sharper now");

  }, {once: true});
  const paint = () => {
    const t = pool[i], nxt = pool.slice(i + 1, i + 3);
    if (!t) { openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button><div class="sbody plain center"><h2>That's the lot</h2><p class="muted">You've been through every famous title. Impressive.</p></div>`, "qr"); return; }
    openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button>
      <div class="qr-top"><span class="eyebrow gold">Rate what you've seen</span><b>${intro && !done ? "Seen any of these?" : `${plural(done, "rated", "rated")}`}</b>
        <button class="btn sm quiet" type="button" id="qundo" ${history.length ? "" : "disabled"}>${icon("undo")}Undo</button></div>
      <div class="deck">
        ${nxt.map((n, j) => `<div class="dcard behind b${j + 1}">${img(POSTER + n.p, "in", true)}</div>`).reverse().join("")}
        <div class="dcard" id="dcard">${img(POSTER + t.p, "in", true)}
          <span class="dlabel left" aria-hidden="true">Haven't seen</span><span class="dlabel right" aria-hidden="true">Want to watch</span>
          <div class="dinfo"><b>${esc(t.n)}</b><span>${t.t === "m" ? "Film" : "Series"}${t.y ? ` · ${t.y}` : ""}${t.r ? ` · ★ ${t.r.toFixed(1)}` : ""}</span></div></div>
      </div>
      <p class="qr-q">Seen it? Tap the stars.</p>
      <div class="rate-s big" role="group" aria-label="Rate it">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-r="${n}" aria-label="${n} star${n > 1 ? "s" : ""}: ${RATE_WORDS[n]}">${icon("star")}</button>`).join("")}</div>
      <div class="qr-btns"><button class="btn" type="button" data-q="skip">${icon("back")}Haven't seen</button><button class="btn" type="button" data-q="want">${icon("bookmark")}Want to watch</button></div>
      ${done ? `<button class="btn quiet qr-done" type="button" id="qdone">${icon("check")}Done for now</button>` : `<p class="muted small center">Swipe left to skip, right to add to your list.</p>`}`, "qr");
    $("#qdone")?.addEventListener("click", () => sheet.close());
    const card = $("#dcard");
    let busy = false;
    const go = (kind, n) => {
      if (busy) return; busy = true;
      const k = key(t), snap = JSON.stringify(me());
      card.classList.add(kind === "skip" ? "fly-left" : kind === "want" ? "fly-right" : "fly-up");
      setTimeout(() => {
        const gained = act(p2 => {
          if (kind === "skip") p2.skip = [...p2.skip.slice(-600), k];
          if (kind === "want" && !p2.list.includes(k)) p2.list.push(k);
          if (kind === "rate") { p2.log[k] = {s: "w", r: n, d: GAME.today(), q: 1}; p2.list = p2.list.filter(x => x !== k); }
        }, t.n);
        history.push({snap, gained, rated: kind === "rate"});
        if (kind === "rate") done++;
        xpRun += Math.max(0, gained);
        i++; if (sheet.open) paint();          // closed mid-animation: don't reopen it
      }, 230);
    };
    $$(".rate-s button", sheet).forEach(b => b.onclick = () => { $$(".rate-s button", sheet).forEach((x, j) => x.classList.toggle("on", j < Number(b.dataset.r))); go("rate", Number(b.dataset.r)); });
    $$("[data-q]", sheet).forEach(b => b.onclick = () => go(b.dataset.q));
    $("#qundo").onclick = () => {
      const h = history.pop(); if (!h) return;
      const restored = migrate(JSON.parse(h.snap));
      S.profiles = S.profiles.map(x => x.id === restored.id ? restored : x);
      save(); i--; if (h.rated) done--; xpRun -= Math.max(0, h.gained); refresh(); paint();
    };
    let x0 = null, dx = 0;
    card.onpointerdown = e => { x0 = e.clientX; card.setPointerCapture(e.pointerId); card.classList.add("drag"); };
    card.onpointermove = e => { if (x0 === null) return; dx = e.clientX - x0; card.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; card.dataset.dir = dx > 40 ? "right" : dx < -40 ? "left" : ""; };
    card.onpointerup = card.onpointercancel = () => {
      if (x0 === null) return; x0 = null; card.classList.remove("drag");
      if (dx > 90) go("want"); else if (dx < -90) go("skip"); else { card.style.transform = ""; card.dataset.dir = ""; }
      dx = 0;
    };
  };
  paint();
}

/* ============================== profile ============================== */
function profileSheet() {
  const p = me(), g = GAME.summary(p, DATA, {others: others()});
  openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button>
    <div class="sbody plain">
      <div class="shead mid">${avatar(p, "lg")}<div><h2>${esc(p.name)}</h2><div class="meta">${plural(Object.values(p.log).filter(e => e.r).length, "rating")} · ${plural(p.list.length, "title")} on the watchlist</div>
        <div class="meta">${p.genres.length ? esc(p.genres.map(x => DATA.genres[x]).join(" · ")) : "No genres picked"}</div></div></div>
      ${others().filter(o => o.shared).length ? `<div class="panel"><span class="eyebrow gold">Shared with you</span>${others().filter(o => o.shared).map(o => `<div class="partner-row">${avatar(o, "sm")}<span><b>${esc(o.name)}</b><small>Last update ${new Date((o.updatedOn || o.sharedOn) + "T12:00").toLocaleDateString("en-AU", {day: "numeric", month: "short"})}</small></span><button class="btn sm quiet" type="button" data-rmpartner="${esc(o.id)}">Remove</button></div>`).join("")}</div>` : ""}
      <div class="panel"><span class="eyebrow gold">Share with your partner</span>
        <p>Send your watchlist and ratings. When they open the link and add you, the guide plans for you both. Send it again whenever you've watched more.</p>
        <div class="row-btns"><button class="btn primary" type="button" id="share">${icon("share")}Send my watchlist and ratings</button></div>
        <div id="shared" aria-live="polite"></div>
        <form class="paste" id="pasteform"><label for="pastelink"><b>Got a link from your partner?</b><small>On iPhone, links open in Safari, not the Home Screen app. Copy the link and paste it here instead.</small></label>
          <div class="addrow"><input class="field" id="pastelink" placeholder="Paste the link" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn" type="submit">Add</button></div>
          <div id="pastenote" aria-live="polite"></div></form></div>
      <div class="row-btns">
        <button class="btn" type="button" id="edit">Change genres and services</button>
        <button class="btn" type="button" id="switch">Switch person</button>
      </div>
      ${sportProfilePanel()}
      <div class="panel import"><span class="eyebrow">Bring your history</span>
        <p>Watched a lot on Netflix, or rate films on Letterboxd or IMDb? Bring it in so the picks fit you from the start.</p>
        <div class="row-btns"><button class="btn" type="button" data-act="imports" data-arg="profile">${icon("upload")}Bring in what you've watched</button></div></div>
      <div class="panel backup"><span class="eyebrow">Keep it safe</span>
        <p>Your ratings, lists and bills live on this ${/iPhone|iPad/.test(navigator.userAgent) ? "iPhone" : "device"} only. ${/iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone ? "Safari can clear them if you don't open the site for a week, unless it's on your Home Screen. " : ""}A backup file brings everything back, here or on a new phone.</p>
        <div class="row-btns"><button class="btn" type="button" id="bk">${icon("download")}Save a backup</button>
          <button class="btn" type="button" onclick="document.getElementById('rs').click()">${icon("upload")}Restore</button><input type="file" id="rs" accept=".json,application/json" hidden></div>
        <div id="bknote" aria-live="polite">${S.backedUp ? `<p class="muted small">Last backup ${new Date(S.backedUp + "T12:00").toLocaleDateString("en-AU", {day: "numeric", month: "long"})}.</p>` : ""}</div></div>
      <div class="panel reset"><span class="eyebrow">Reset</span>
        <div class="resetrow"><div><b>Bring back hidden titles</b><p class="muted small">Everything you marked Not for me shows up again.</p></div>
          <button class="btn" type="button" data-reset="hidden"${p.hidden.length ? "" : " disabled"}>Bring back</button></div>
        <div class="resetrow"><div><b>Reset genres and services</b><p class="muted small">Pick your genres and services again. Your ratings and history stay.</p></div>
          <button class="btn" type="button" data-reset="prefs">Reset</button></div>
        <div class="resetrow"><div><b>Clear watch history</b><p class="muted small">Deletes your ratings, watch log and watchlist. XP, streak and badges go back to zero.</p></div>
          <button class="btn danger" type="button" data-reset="log"${Object.keys(p.log).length || p.list.length ? "" : " disabled"}>Clear</button></div>
        <div class="resetrow"><div><b>Start over on this device</b><p class="muted small">Removes every profile here, including any shared with you.</p></div>
          <button class="btn danger" type="button" data-reset="all">Start over</button></div>
      </div>
    </div>`);
  $("#edit").onclick = () => { sheet.close(); p.setup = false; save(); route(); };
  $("#bk").onclick = () => {
    S.backedUp = GAME.today(); save();
    const blob = new Blob([JSON.stringify({app: "which-one", v: 1, saved: new Date().toISOString(), data: S})], {type: "application/json"});
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `which-one-backup-${GAME.today()}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    $("#bknote").innerHTML = `<p class="muted small">Saved to your downloads. Keep it in Files or iCloud Drive.</p>`;
  };
  $("#rs").onchange = async e => {
    const f = e.target.files[0], out = $("#bknote"); if (!f) return;
    let x; try { x = JSON.parse(await f.text()); } catch (err) {}
    const d = x?.app === "which-one" ? x.data : null;
    if (!d || !Array.isArray(d.profiles) || !d.profiles.every(q => q && typeof q.name === "string" && q.id)) { out.innerHTML = `<p class="muted small">That file isn't a backup from this app.</p>`; return; }
    out.innerHTML = `<p class="small">Replace everything on this ${/iPhone|iPad/.test(navigator.userAgent) ? "phone" : "device"} with the backup from ${new Date(x.saved).toLocaleDateString("en-AU", {day: "numeric", month: "long"})} (${plural(d.profiles.length, "profile")})?</p>
      <div class="row-btns"><button class="btn primary" type="button" id="rsyes">Restore it</button><button class="btn quiet" type="button" id="rsno">Cancel</button></div>`;
    $("#rsno").onclick = () => { out.innerHTML = ""; e.target.value = ""; };
    $("#rsyes").onclick = () => {
      S = {profiles: d.profiles, current: d.profiles.some(q => q.id === d.current) ? d.current : d.profiles[0]?.id || null, together: !!d.together, backedUp: d.backedUp, noInstall: d.noInstall};
      S.profiles.forEach(migrate); save(); sheet.close(); route(); note("Backup restored", plural(S.profiles.length, "profile"));
    };
  };
  $("#switch").onclick = () => { sheet.close(); S.current = null; save(); route(); };
  $(".reset", sheet).onclick = e => {
    const b = e.target.closest("[data-reset]"); if (!b || b.disabled) return;
    if (!b.dataset.armed) {
      $$("[data-armed]", sheet).forEach(x => { delete x.dataset.armed; x.textContent = x.dataset.label; });
      b.dataset.label = b.textContent; b.dataset.armed = 1; b.textContent = "Tap again"; return;
    }
    const what = b.dataset.reset;
    if (what === "hidden") { p.hidden = []; save(); sheet.close(); refresh(); }
    if (what === "prefs") { p.genres = []; [...p.owned].forEach(id => setOwned(p, id, false)); p.setup = false; save(); sheet.close(); route(); }
    if (what === "log") { p.log = {}; p.list = []; p.skip = []; save(); sheet.close(); refresh(); }
    if (what === "all") { S = {profiles: [], current: null, together: false}; save(); sheet.close(); route(); }
  };
  $$("[data-rmpartner]", sheet).forEach(b => b.onclick = () => {
    if (!b.dataset.armed) { b.dataset.armed = 1; b.textContent = "Tap again"; return; }
    S.profiles = S.profiles.filter(o => o.id !== b.dataset.rmpartner); if (S.profiles.length < 2) S.together = false;
    save(); sheet.close(); refresh(); note("Removed", "Their picks are gone from this device");
  });
  $("#pasteform").onsubmit = e => {
    e.preventDefault();
    const pk = $("#pastelink").value.match(/#pick=([A-Za-z0-9._~%-]+)/);      // a Pick together link works here too
    if (pk && PICK.decode(pk[1])) { pendingPick = pk[1]; sheet.close(); setTimeout(openPickLink, 50); return; }
    const m = $("#pastelink").value.match(/#share=([A-Za-z0-9_-]+)/);
    let x = null; try { x = m && dec(m[1]); } catch (err) {}
    if (!x) { $("#pastenote").innerHTML = `<p class="small">That doesn't look like a link from this guide. Ask them to send it again.</p>`; return; }
    pendingShare = x; sheet.close(); setTimeout(route, 50);
  };
  $("#share").onclick = async () => {
    const url = shareLink(p), note = $("#shared");
    try {
      if (navigator.share) { await navigator.share({title: "Which one this month?", text: `${p.name}'s streaming picks`, url}); p.sentOn = GAME.today(); save(); note.innerHTML = `<p class="muted small">Sent.</p>`; return; }
    } catch (e) { if (e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); p.sentOn = GAME.today(); save(); note.innerHTML = `<p class="muted small">Link copied. Paste it into a message to your partner.</p>`; }
    catch (e) { note.innerHTML = `<div class="copyline"><input readonly value="${esc(url)}" aria-label="Share link"></div>`; $("input", note).select(); p.sentOn = GAME.today(); save(); }
  };
}

/* ============================== rewards ============================== */
// One XP toast at a time: quick successive gains add up in the same pill.
let toastEl = null, toastXp = 0, toastTimer = null;
// "Removed from your list · Undo": puts the profile back exactly as it was.
let undoEl = null;
function undoToast(text, saved) {
  undoEl?.remove();
  const pid = S.current;
  const el = undoEl = document.createElement("div");
  el.className = "toast plain undo";
  el.setAttribute("role", "status");
  el.innerHTML = `<b>${esc(text)}</b><button type="button">Undo</button>`;
  el.querySelector("button").onclick = () => {
    S.profiles = JSON.parse(saved); S.profiles.forEach(migrate);
    if (!S.profiles.some(x => x.id === S.current)) S.current = pid;
    save(); el.remove(); undoEl = null; refresh(); note("Undone", "");
  };
  document.getElementById("toasts").prepend(el);
  let t = setTimeout(() => go(), 10000);
  const go = () => { el.classList.add("out"); setTimeout(() => el.remove(), 450); if (undoEl === el) undoEl = null; };
  el.addEventListener("focusin", () => clearTimeout(t));
  el.addEventListener("focusout", () => { t = setTimeout(go, 4000); });
}
// Plain message pill, for things that aren't XP.
function note(big, small) {
  const el = document.createElement("div");
  el.className = "toast plain";
  el.innerHTML = `${icon("check")}<b>${esc(big)}</b>${small ? `<span>${esc(small)}</span>` : ""}`;
  document.getElementById("toasts").appendChild(el);
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 450); }, 2200);
}
function toast(big, small) {
  const box = document.getElementById("toasts");
  const n = Number(String(big).replace(/[^0-9]/g, "")) || 0;
  if (toastEl && !toastEl.classList.contains("out")) { toastXp += n; toastEl.classList.remove("bump"); void toastEl.offsetWidth; toastEl.classList.add("bump"); }
  else {
    toastXp = n;
    toastEl = document.createElement("div");
    toastEl.className = "toast";
    box.appendChild(toastEl);
  }
  toastEl.innerHTML = `${icon("bolt")}<b>+${fmt(toastXp)} XP</b>${small ? `<span>${esc(small)}</span>` : ""}`;
  clearTimeout(toastTimer);
  const el = toastEl;
  toastTimer = setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 450); if (toastEl === el) toastEl = null; }, 1900);
}
const queue = [];
function celebrate(item) { queue.push(item); if (queue.length === 1) showReward(); }
function showReward() {
  const item = queue[0]; if (!item) return;
  const {level, badges = [], xp, title} = item;
  const one = !level && badges.length === 1 ? badges[0] : null;
  const medals = badges.length ? `<div class="rw-medals">${badges.map(b => `<span class="rw-m">${medal(b, level || badges.length > 1 ? 64 : 150)}<b>${esc(b.name)}</b><small style="color:${TIER_COL[b.tier]}">${GAME.TIER[b.tier]}</small></span>`).join("")}</div>` : "";
  let html;
  if (one) html = `${medal(one, 150)}<span class="eyebrow" style="color:${TIER_COL[one.tier]}">${GAME.TIER[one.tier]} badge unlocked</span><h2>${esc(one.name)}</h2>
       <p>${esc(one.desc)}: ${fmt(one.have)}.${one.tier < 3 && !one.single ? ` ${GAME.TIER[one.tier + 1]} at ${fmt(one.next)}.` : ""}</p>`;
  else if (level) html = `<div class="rw-ring">${ring(1, 168, 10)}<span><small>Level</small><b>${level.level}</b></span></div>
       <span class="eyebrow gold">${title || "Level up"}${xp ? ` · +${fmt(xp)} XP` : ""}</span><h2>${esc(level.name)}</h2>
       ${badges.length ? `<p>Plus ${plural(badges.length, "badge")} unlocked</p>${medals}` : `<p>On to level ${level.level + 1}.</p>`}`;
  else html = `<span class="eyebrow gold">${title || "Badges unlocked"}${xp ? ` · +${fmt(xp)} XP` : ""}</span><h2>${plural(badges.length, "new badge")}</h2>${medals}`;
  reward.innerHTML = `<div class="rw" tabindex="-1" autofocus>${html}<button class="btn primary big" type="button" id="rwok">Nice</button></div>`;
  if (!reward.open) reward.showModal();
  confetti(level ? 220 : 150, one ? TIER_COL[one.tier] : null);
  $("#rwok").onclick = () => reward.close();
}
reward.addEventListener("close", () => { queue.shift(); if (queue.length) setTimeout(showReward, 200); });
reward.addEventListener("click", e => { if (e.target === reward) reward.close(); });

function confetti(n, accent) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = document.getElementById("confetti"), ctx = cv.getContext("2d");
  const dpr = devicePixelRatio || 1;
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = [accent || "#ffd84a", "#ff4d4d", "#5b8cff", "#2fd6c5", "#b48cff", "#ff9a3d", "#ffffff"];
  const ps = Array.from({length: n}, () => ({x: innerWidth / 2 + (Math.random() - .5) * 80, y: innerHeight * .42, vx: (Math.random() - .5) * 14, vy: -Math.random() * 15 - 5,
    r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - .5) * .4, c: cols[Math.floor(Math.random() * cols.length)], w: Math.random() > .5}));
  const t0 = performance.now();
  let last = t0;
  (function frame(t) {
    const dt = Math.min(2, (t - last) / 16.7); last = t;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const q of ps) {
      q.vy += .42 * dt; q.vx *= .985; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt;
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.fillStyle = q.c;
      if (q.w) ctx.fillRect(-q.r / 2, -q.r / 4, q.r, q.r / 2); else { ctx.beginPath(); ctx.arc(0, 0, q.r / 2.4, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    if (t - t0 < 2600) requestAnimationFrame(frame); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  })(t0);
}

/* ============================== Pick together on two phones ============================== */
// One person swipes about 20 picks and sends a link; the other swipes the same deck on their own phone,
// with or without a profile here, and sees each match the moment it happens. "Send our matches back"
// closes the loop. The link format and the deck are in pick.js (tested). Picks in progress are kept under
// their own key, not in a profile: nothing here changes anyone's watchlist or log until "Watch it tonight".
var pendingPick;              // the #pick= part of the address, set by init() (no initial value: init() runs before this line)
const PK_STORE = "sg-pick";
let PK = null;                // the pick on screen: {x, role, deck, i, missing, phase, sent, flash}
const pkRecs = () => { try { const a = JSON.parse(localStorage.getItem(PK_STORE)); return Array.isArray(a) ? a.filter(r => r && typeof r.s === "string" && /^[ab]$/.test(r.role) && PICK.decode(r.s)) : []; } catch (e) { return []; } };
const pkFind = (seed, role) => { const r = pkRecs().find(r => PICK.decode(r.s).seed === seed && (!role || r.role === role)); return r ? {...r, x: PICK.decode(r.s)} : null; };
function pkKeep(x, role, extra = {}) {
  const s = PICK.encode(x); if (!s) return;
  const old = pkFind(x.seed, role), recs = pkRecs().filter(r => !(PICK.decode(r.s).seed === x.seed && r.role === role));
  recs.unshift({s, role, at: Date.now(), sent: old?.sent || 0, ...extra});
  try { localStorage.setItem(PK_STORE, JSON.stringify(recs.slice(0, 8))); } catch (e) {}
}
const pkUrl = x => `${location.origin}${location.pathname}#pick=${PICK.encode(x)}`;
const pkPartner = () => (me() && others().find(o => !o.kids)?.name) || "";
// The other person, as this phone should name them.
const pkThem = () => PK.role === "a" ? (PK.x.bn || pkPartner() || "your partner") : (PK.x.an || "your partner");
const pkT = pos => DATA.byKey.get(PK.x.keys[pos]);
const pkSvc = t => { const owned = new Set(S.profiles.flatMap(p => p.owned)); return DATA.svc[t.s.find(id => owned.has(id)) || t.s.find(id => DATA.svc[id]?.free) || t.s[0]]; };
const pkMeta = t => [t.t === "m" ? "Film" : "Series", t.y, runtime(t), (t.ir || t.r) ? `★ ${(t.ir || t.r).toFixed(1)}` : ""].filter(Boolean).join(" · ");
const pkMine = () => PK.role === "a" ? PK.x.a : (PK.x.b ||= []);
const pkFilt = () => [TONIGHT.time !== "any" ? {short: "Quick one", film: "A film", series: "Start a series"}[TONIGHT.time] : "", TONIGHT.mood !== null ? MOODS[TONIGHT.mood][0] : ""].filter(Boolean).join(" · ");

// "Pick together" on this phone: carry on an unsent pick, show one waiting for an answer, or start a new one.
function pickStart() {
  if (!me()) return;
  const r = pkRecs().filter(r => r.role === "a" && Date.now() - r.at < 2 * 864e5)[0];
  const x = r && PICK.decode(r.s);
  if (x && !x.b && !r.sent && x.a.length && Date.now() - r.at < 12 * 36e5 && x.keys.every(k => DATA.byKey.has(k))) return pkOpen({x, role: "a", sent: 0, phase: x.a.length < x.keys.length ? "swipe" : "done", resumed: 1});
  if (x && !x.b && r.sent) return pkOpen({x, role: "a", sent: 1, phase: "waiting", at: r.at});
  pickNew();
}
function pickNew() {
  const seed = 1 + Math.floor(Math.random() * 36 ** 4);
  const was = S.together, flip = S.profiles.length > 1 && !was;
  if (flip) { S.together = true; C = compute(); }                    // a pick together uses both people's tastes
  const pool = tonightPool(0, {...TONIGHT, seed});
  if (flip) { S.together = false; C = compute(); }
  const keys = PICK.buildDeck(pool.map(y => ({k: key(y.t), w: y.w, g: y.t.g[0] ?? -1, t: y.t.t})), 20, seed);
  const x = {seed, keys, a: [], an: me().name};
  if (keys.length >= 4) pkKeep(x, "a");
  pkOpen({x, role: "a", sent: 0, phase: keys.length >= 4 ? "swipe" : "empty"});
}
// Opening a #pick= link.
function openPickLink() {
  const raw = pendingPick; pendingPick = undefined;
  const x = PICK.decode(raw);
  if (!x) return note("That pick link looks cut off", "Ask them to send it again");
  const mineA = pkFind(x.seed, "a"), mineB = pkFind(x.seed, "b");
  const go = () => {
    if (!x.b) {
      if (mineA) return pkOpen({x: mineA.x, role: "a", sent: mineA.sent, phase: "own"});          // your own link
      const y = mineB && mineB.x.keys.join() === x.keys.join() ? {...x, b: mineB.x.b, bn: mineB.x.bn} : {...x, b: [], bn: me()?.name || ""};
      return pkOpen({x: y, role: "b", phase: y.b.length >= y.a.length ? "result" : "intro"});
    }
    // Matches sent back are for the person who started the pick, even on a phone (or in Safari) that has no record of it.
    if (mineA || (!mineB && (me() ? me().name !== x.bn || me().name === x.an : true))) { pkKeep(x, "a", {sent: 1}); return pkOpen({x, role: "a", sent: 1, phase: "result", fresh: 1}); }
    pkOpen({x, role: "b", phase: "result"});
  };
  if (x.keys.some(k => !DATA.byKey.has(k)) && !ALL) {                  // an older link: the full index may still know them
    openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button><div class="sbody plain together"><div><span class="eyebrow gold">Pick together</span><h2 class="sh2">Getting the picks</h2></div><p class="muted">One moment.</p></div>`, "qr pk");
    loadAll().then(() => { if (sheet.open) go(); });
  } else go();
}
function pkOpen(state) {
  PK = {i: 0, ...state};
  const n = PK.role === "a" ? PK.x.keys.length : PK.x.a.length;
  PK.deck = Array.from({length: n}, (_, j) => j).filter(j => pkT(j));
  PK.missing = n - PK.deck.length;
  const done = pkMine().length;
  PK.i = PK.deck.filter(j => j < done).length;
  pkPaint();
}

function pkPaint() {
  const x = PK.x, them = pkThem(), Them = capFirst(them), n = PK.deck.length;
  let head = "Pick together", body = "";
  if (PK.phase === "empty") {
    body = `<div class="emptystate">${icon("tv", "big")}<b>Not enough to pick from</b><p>Try another mood or time in Tonight, or add the services you pay for in Spend.</p></div>`;
  } else if (PK.phase === "intro") {
    const started = PK.i > 0;
    head = "Swipe and match";
    body = `<div class="tg-pass">${icon("users", "big")}<b>${esc(x.an || "Your partner")} picked ${n}</b>
      <p>Swipe yes or no on each one. When you both say yes, it's a match. ${esc(x.an || "Their")}${x.an ? "'s" : ""} answers stay hidden until you've given yours.</p>
      ${PK.missing ? `<p class="pk-note">${PK.missing} of the picks ${PK.missing === 1 ? "isn't" : "aren't"} in this guide any more, so you'll see ${n}.</p>` : ""}
      ${n ? `<button class="btn primary big" type="button" id="pkgo">${started ? `Carry on (${PK.i} of ${n} done)` : "Start swiping"}</button>` : `<p>None of them are in this guide any more. Ask ${esc(x.an || "them")} to start a new pick.</p>`}
      ${me() ? "" : `<p class="muted small">No sign-up needed.</p>`}</div>`;
  } else if (PK.phase === "swipe") {
    head = PK.role === "a" ? "Swipe your picks" : "Your turn";
    const f = PK.role === "a" ? pkFilt() : "";
    body = `${PK.role === "a" ? `<p class="tg-filt">${PK.resumed ? `Carrying on where you left off. <button class="textlink" type="button" id="pknew">Start again with new picks</button>` : `${f ? `${esc(f)}. ` : ""}Then send them to ${esc(them)} to swipe on their phone.`}</p>` : ""}
      <div class="tg-top"><b id="pkn"></b>${PK.role === "b" ? `<span class="pk-count" id="pkm"></span>` : ""}</div>
      <div class="pk-wrap"><div id="pkstage"></div><div class="pk-hit" id="pkhit" role="status"></div></div>
      <p class="pk-ov" id="pkov"></p>
      <div class="tg-btns"><button class="btn big" type="button" data-pv="0">${icon("x")}<span>Nope</span></button><button class="btn primary big" type="button" data-pv="1">${icon("heart")}<span>Yes</span></button></div>
      <div class="pk-foot"><button class="textlink" type="button" id="pkback">${icon("undo")}Back one</button><button class="textlink" type="button" id="pkstop"></button></div>
      <p class="sr" id="pklive" aria-live="polite"></p>`;
  } else if (PK.phase === "done") {
    const yes = PK.deck.filter(j => x.a[j]).map(pkT);
    head = `Now send it to ${esc(them)}`;
    body = `<p class="pk-lede">You said yes to <b>${yes.length} of ${x.a.length}</b>. ${esc(Them)} swipes the same ${x.a.length} on their own phone, no app or sign-up needed. Then you'll both see your matches.</p>
      ${yes.length ? `<div class="pk-strip" aria-label="Your yeses">${yes.slice(0, 12).map(t => `<span class="poster" title="${esc(t.n)}">${t.p ? img(POSTER_SM + t.p, "", true) : `<span class="ph">${esc(t.n)}</span>`}</span>`).join("")}</div>` : ""}
      <button class="btn primary big" type="button" id="pksend">${icon("share")}${PK.sent ? `Send it to ${esc(them)} again` : `Send to ${esc(them)}`}</button>
      <div id="pkshared" aria-live="polite">${PK.sent ? `<p class="muted small">Sent. When ${esc(them)} sends the matches back, open their link and they'll show here.</p>` : ""}</div>
      <button class="textlink" type="button" id="pkredo">${icon("undo")}Change my answers</button>`;
  } else if (PK.phase === "own") {
    head = "That's your pick";
    body = `<p class="pk-lede">Send it to ${esc(them)} instead. When they open it, they swipe the same ${x.a.length} on their phone.</p>
      <button class="btn primary big" type="button" id="pksend">${icon("share")}Send to ${esc(them)}</button><div id="pkshared" aria-live="polite"></div>`;
  } else if (PK.phase === "waiting") {
    const yes = PK.deck.filter(j => x.a[j]).map(pkT);
    head = `Waiting for ${esc(them)}`;
    body = `<p class="pk-lede">You sent ${esc(them)} ${x.a.length} picks${PK.at ? (new Date(PK.at).toDateString() === new Date().toDateString() ? " today" : ` on ${new Date(PK.at).toLocaleDateString("en-AU", {weekday: "long"})}`) : ""}. When they send the matches back, open their link and they'll show here.</p>
      ${yes.length ? `<p class="muted small">Your yeses: ${esc(listJoin(yes.map(t => t.n)))}.</p>` : ""}
      <button class="btn big" type="button" id="pksend">${icon("share")}Send the link again</button><div id="pkshared" aria-live="polite"></div>
      <button class="btn primary big" type="button" id="pknew">Start a new pick</button>`;
  } else if (PK.phase === "result") ({head, body} = pkResult());
  openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button><div class="sbody plain together pk"><div><span class="eyebrow gold">Pick together</span><h2 class="sh2">${head}</h2></div>${body}</div>`, "qr pk");
  refreshers = [];
  const on = (id, f) => $("#" + id, sheet)?.addEventListener("click", f);
  on("pkgo", () => { PK.phase = "swipe"; pkPaint(); $("[data-pv='1']", sheet)?.focus(); });
  on("pknew", () => pickNew());
  on("pkredo", () => { x.a.length = 0; PK.i = 0; PK.sent = 0; pkKeep(x, "a", {sent: 0}); PK.phase = "swipe"; pkPaint(); });
  on("pksend", e => pkSend(e.currentTarget));
  on("pkback2", () => pkBackSend());
  on("pkagain", () => pickNew());
  $$("[data-pkwatch]", sheet).forEach(b => b.addEventListener("click", () => { const t = pkT(Number(b.dataset.pkwatch)); if (t && me()) { watchTonight(t, true); sheet.close(); } }));
  $$("[data-pkopen]", sheet).forEach(b => b.addEventListener("click", () => { returnTo = {f: pkPaint, label: "Pick together"}; history.pushState({sheet: 1}, ""); openDetail(b.dataset.pkopen); }));
  if (PK.phase === "swipe") pkBindSwipe();
}

// The swipe screen: painted once, then only the card and the counters change, so focus and the
// screen reader's place stay put.
function pkCard() {
  const pos = PK.deck[PK.i], t = pkT(pos), n = PK.deck.length, sv = t && pkSvc(t);
  const seen = me() && S.profiles.some(p => p.log[key(t)]?.s === "w");
  $("#pkn", sheet).textContent = `${PK.i + 1} of ${n}`;
  const m = $("#pkm", sheet); if (m) { const k = PICK.matches(PK.x.a, PK.x.b).length; m.innerHTML = k ? `${icon("heart")}${plural(k, "match", "matches")}` : ""; }
  $("#pkstage", sheet).innerHTML = `<div class="tg-card pk-card" id="pkc" style="--c:${sv?.color || "var(--gold)"}">${t.p ? img(POSTER + t.p, "in", true) : `<span class="ph">${esc(t.n)}</span>`}
    <span class="dlabel left" aria-hidden="true">Nope</span><span class="dlabel right" aria-hidden="true">Yes</span>
    <div class="dinfo"><b>${esc(t.n)}</b><span>${esc(pkMeta(t))}</span>${sv ? `<span class="on1" style="--c:${sv.color}">${esc(sv.name)}${sv.free ? " · free" : ""}</span>` : ""}${seen ? `<span class="pk-seen">${icon("check")}Seen here</span>` : ""}</div></div>`;
  $("[data-pv='0'] span", sheet).textContent = "Nope"; $("[data-pv='0']", sheet).setAttribute("aria-label", `Nope to ${t.n}`);
  $("[data-pv='1'] span", sheet).textContent = "Yes"; $("[data-pv='1']", sheet).setAttribute("aria-label", `Yes to ${t.n}`);
  $("#pkback", sheet).hidden = PK.i === 0;
  const stop = $("#pkstop", sheet);
  stop.hidden = PK.i < 5; stop.textContent = PK.role === "a" ? "Stop here and send" : "Stop here and see matches";
  const ov = $("#pkov", sheet); ov.textContent = t.g.slice(0, 3).map(g => DATA.genres[g]).filter(Boolean).join(" · ");
  extra(t).then(e => { if (e?.ov && sheet.open && PK?.phase === "swipe" && PK.deck[PK.i] === pos) ov.textContent = e.ov; });
  $("#pklive", sheet).textContent = `${PK.i + 1} of ${n}: ${t.n}. ${pkMeta(t)}${sv ? `. On ${sv.name}` : ""}.`;
  const c = $("#pkc", sheet);
  let x0 = null;
  c.onpointerdown = e => { x0 = e.clientX; c.setPointerCapture(e.pointerId); c.style.transition = "none"; };
  c.onpointermove = e => { if (x0 === null) return; const dx = e.clientX - x0; c.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; c.classList.toggle("yes", dx > 60); c.classList.toggle("no", dx < -60); };
  c.onpointerup = c.onpointercancel = e => { const dx = x0 === null ? 0 : e.clientX - x0; x0 = null; c.style.transition = ""; if (e.type === "pointerup" && Math.abs(dx) > 90) pkVote(dx > 0); else { c.style.transform = ""; c.classList.remove("yes", "no"); } };
}
function pkBindSwipe() {
  if (PK.i >= PK.deck.length) return pkFinish();
  pkCard();
  $(".tg-btns", sheet).addEventListener("click", e => { const b = e.target.closest("[data-pv]"); if (b) pkVote(b.dataset.pv === "1"); });
  $("#pkback", sheet).addEventListener("click", pkUndo);
  $("#pkstop", sheet).addEventListener("click", () => pkFinish(true));
}
// Arrow keys swipe; Backspace goes back one. On the sheet itself, so it works wherever focus is inside it.
sheet.addEventListener("keydown", e => {
  if (!PK || PK.phase !== "swipe" || !$(".pk", sheet) || PK.busy || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.key === "ArrowRight") { e.preventDefault(); pkVote(true); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); pkVote(false); }
  else if (e.key === "Backspace" && PK.i > 0) { e.preventDefault(); pkUndo(); }
});
function pkVote(yes) {
  if (PK.busy || PK.i >= PK.deck.length) return;
  const pos = PK.deck[PK.i], v = pkMine(), t = pkT(pos);
  while (v.length < pos) v.push(false);                                  // cards missing from this guide count as no
  v.length = pos; v.push(!!yes);
  pkKeep(PK.x, PK.role);
  const hit = PK.role === "b" && yes && PK.x.a[pos];
  PK.i++;
  const c = $("#pkc", sheet), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const next = () => {
    PK.busy = false;
    if (!sheet.open || !$("#pkstage", sheet)) return;
    if (PK.i >= PK.deck.length) return pkFinish();
    pkCard();
    if (hit) pkHit(t);
  };
  if (c && !calm) { PK.busy = true; c.style.transition = "transform .22s ease-in, opacity .22s"; c.style.transform = `translateX(${yes ? 130 : -130}%) rotate(${yes ? 14 : -14}deg)`; c.style.opacity = "0"; setTimeout(next, 200); }
  else next();
}
function pkHit(t) {
  const el = $("#pkhit", sheet); if (!el) return;
  el.innerHTML = `${icon("heart")}<span>You both said yes to <b>${esc(t.n)}</b></span>`;
  el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
  if (navigator.userActivation?.isActive) navigator.vibrate?.(30);
  clearTimeout(pkHit.t); pkHit.t = setTimeout(() => el.classList.remove("on"), 2600);
}
function pkUndo() {
  if (PK.busy || PK.i === 0) return;
  PK.i--;
  pkMine().length = PK.deck[PK.i];
  pkKeep(PK.x, PK.role);
  pkCard();
  $("#pklive", sheet).textContent = "Back one. " + $("#pklive", sheet).textContent;
}
function pkFinish(early) {
  const x = PK.x;
  if (PK.role === "a") {
    if (early || x.a.length < x.keys.length) { x.keys = x.keys.slice(0, Math.max(1, x.a.length)); PK.deck = PK.deck.filter(j => j < x.keys.length); }   // send only what was answered
    pkKeep(x, "a"); PK.phase = "done";
  } else {
    if (!early) while (x.b.length < x.a.length) x.b.push(false);
    pkKeep(x, "b"); PK.phase = "result";
  }
  pkPaint();
  for (const q of ["#pksend", "#pkback2", "[data-pkwatch]", ".pk-acts a"]) { const el = $(q, sheet); if (el) { el.focus(); break; } }
}

function pkResult() {
  const x = PK.x, them = pkThem(), Them = capFirst(them), b = x.b || [];
  const score = pos => { const t = pkT(pos); if (!t) return null; const base = t.ir || t.r || 6; return me() && C?.score ? (C.score(t) ?? 0) + base * .3 : base; };
  const ok = pos => PK.deck.includes(pos);
  const hits = PICK.rank(PICK.matches(x.a, b).filter(ok), score), half = PICK.halfYes(x.a, b).filter(ok);
  const whoSaid = pos => x.a[pos] ? (PK.role === "a" ? "You" : esc(x.an || "They")) : (PK.role === "a" ? esc(Them) : "You");
  const item = (pos, big) => {
    const t = pkT(pos), sv = pkSvc(t), url = sv?.open ? sv.open.replace("{q}", encodeURIComponent(t.n)) : null;
    const pic = big && t.b ? backdrop(t.b) : t.p ? img((big ? POSTER : POSTER_SM) + t.p, "", true) : `<span class="ph">${esc(t.n)}</span>`;
    const info = `<b>${esc(t.n)}</b><span>${esc(pkMeta(t))}</span>${sv ? `<span class="on1" style="--c:${sv.color}">${esc(sv.name)}${sv.free ? " · free" : ""}</span>` : ""}`;
    const open = me() ? `<button class="pk-pic" type="button" data-pkopen="${key(t)}" aria-label="More about ${esc(t.n)}">${pic}</button>` : `<span class="pk-pic">${pic}</span>`;
    const lead = big && PK.role === "a";
    const acts = `${me() ? `<button class="btn${lead ? " primary" : ""}" type="button" data-pkwatch="${pos}">${icon("play")}Watch it tonight</button>` : ""}${url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Open in ${esc(sv.name)}</a>` : ""}`;
    return `<li class="pk-item${big ? " big" : ""}">${open}<div class="pk-info">${info}${!hits.includes(pos) ? `<span class="pk-who">${whoSaid(pos)} said yes</span>` : ""}</div>${acts ? `<div class="pk-acts">${acts}</div>` : ""}</li>`;
  };
  const answered = PK.deck.filter(j => j < b.length).length;          // of the cards this guide still has, so never "20 of your 19"
  const lede = PK.role === "a"
    ? `${esc(Them)} swiped ${answered} of your ${PK.deck.length}. ${hits.length ? `You both said yes to ${hits.length === 1 ? "one" : hits.length}.` : "No matches this time."}`
    : `You swiped ${answered} of ${esc(x.an || "your partner")}'s ${PK.deck.length}. ${hits.length ? `You both said yes to ${hits.length === 1 ? "one" : hits.length}.` : "No matches this time."}`;
  const send = PK.role === "b" ? `<button class="btn primary big" type="button" id="pkback2">${icon("share")}Send our matches back</button><div id="pkshared" aria-live="polite"></div>` : "";
  const again = me() ? `<button class="btn" type="button" id="pkagain">${icon("undo")}Start a new pick</button>` : `<p class="muted small pk-own">Want picks for your own taste, and to know which one service to pay for each month? Close this to start. No sign-up.</p>`;
  return {head: hits.length ? (hits.length > 1 ? "Your matches" : "It's a match") : "No matches", body: `<p class="pk-lede">${lede}</p>${send}
    ${PK.missing ? `<p class="pk-note">${PK.missing} of the picks ${PK.missing === 1 ? "isn't" : "aren't"} in this guide any more, so ${PK.missing === 1 ? "it's" : "they're"} left out.</p>` : ""}
    ${hits.length ? `<span class="eyebrow gold">${hits.length > 1 ? `${hits.length} matches, best first` : "You both said yes"}</span><ul class="pk-list">${hits.map((pos, j) => item(pos, j === 0)).join("")}</ul>`
      : half.length ? `<span class="eyebrow">One of you said yes</span><ul class="pk-list">${half.map(pos => item(pos)).join("")}</ul>`
      : `<p class="muted">Neither of you said yes to anything. Try a new pick with another mood.</p>`}
    ${again}`};
}

async function pkSend(btn) {
  const x = PK.x, them = pkThem(), out = $("#pkshared", sheet);
  const sendX = {...x, keys: x.keys.slice(0, x.a.length), b: undefined, bn: undefined};
  const url = pkUrl(sendX);
  const text = `${x.an || "I"} picked ${x.a.length} things we could watch. Swipe yes or no on each, and we'll see what we both like.`;
  const ok = await pkShare(url, text, out, `Sent. When ${them} sends the matches back, open their link and they'll show here.`);
  if (ok) { PK.sent = 1; pkKeep(x, "a", {sent: 1}); if (btn?.isConnected) btn.innerHTML = `${icon("share")}Send it to ${esc(them)} again`; }
}
async function pkBackSend() {
  const x = PK.x, b = x.b || [];
  const hits = PICK.matches(x.a, b).filter(pos => PK.deck.includes(pos)).map(pkT);
  const url = pkUrl({...x, keys: x.keys.slice(0, x.a.length), b: b.slice(0, x.a.length), bn: x.bn || me()?.name || ""});
  const text = hits.length ? `We both said yes to ${listJoin(hits.slice(0, 3).map(t => t.n))}${hits.length > 3 ? ` and ${hits.length - 3} more` : ""}. Open to see them.` : "No matches this time. Open to see what each of us liked.";
  await pkShare(url, text, $("#pkshared", sheet), "Sent.");
}
// The share sheet where there is one (iPhone), else copy the link, else show it to copy by hand.
async function pkShare(url, text, out, sentMsg) {
  const say = h => { if (out?.isConnected) out.innerHTML = h; };
  try { if (navigator.share) { await navigator.share({title: "Which one this month?", text, url}); say(`<p class="muted small">${esc(sentMsg)}</p>`); return true; } }
  catch (e) { if (e.name === "AbortError") return false; }
  try { await navigator.clipboard.writeText(`${text} ${url}`); say(`<p class="muted small">Link copied. Paste it into a message.</p>`); return true; }
  catch (e) { say(`<p class="muted small">Copy this link and paste it into a message.</p><div class="copyline"><input readonly value="${esc(url)}" aria-label="Pick link"></div>`); $("input", out)?.select(); return true; }
}
// The way in, under "Pass the phone" in Decide together (Tonight → Pick together).
const pickEntry = name => `<div class="pk-entry"><span>Not on the same couch?</span><button class="btn" type="button" data-pickstart>${icon("link")}Send ${esc(name === "Your partner" ? "your partner" : name)} a link instead</button></div>`;
document.addEventListener("click", e => { if (e.target.closest("[data-pickstart]")) pickStart(); });

/* ============================== Title page ============================== */
// The title page answers, at a glance: is it for us, where is it and what does it cost us, how far through
// are we, and who's in it. openDetail() lays the page out from these pieces.

// Other features add a line to the title page after Where to watch by registering a function here:
//   TITLE_LINES.push((t, ex) => html or "")
// t is the title, ex its extras (overview, cast, trailer, similar titles; undefined while they load).
// Return escaped HTML. A line that throws is left out rather than breaking the page.
const TITLE_LINES = [];
const titleLines = (t, ex) => TITLE_LINES.map(f => { try { return f(t, ex) || ""; } catch (err) { console.error(err); return ""; } }).join("");

// One person's answer to "is it for me?": what they've done with it if anything, else how it fits their taste.
function tpWho(q, t, ex) {
  const k = key(t), e = q.log[k], you = q === me(), who = you ? "You" : q.name;
  if (e?.r) return {lv: e.r >= 4 ? 3 : e.r === 3 ? 1 : 0, label: RATE_WORDS[e.r], why: `${who} rated it ${e.r} star${e.r > 1 ? "s" : ""}`, r: e.r, seen: e.s === "w"};
  if (e?.s === "p") return {lv: 2, label: "Watching", why: e.ep ? `Up to season ${e.se || 1}, episode ${e.ep}` : "Just started"};
  if (e?.s === "w") return {lv: 2, label: "Seen it", why: "Not rated yet", seen: true};
  if (q.hidden.includes(k)) return {lv: 0, label: "Not interested", why: `${who} hid it from ${you ? "your" : "their"} picks`};
  if (q.kids && !kidSafe(t)) return {lv: 0, label: "Not for kids", why: t.c ? `It's rated ${t.c}` : `Only G and PG titles for ${you ? "your" : "this"} profile`};
  const tp = GAME.tasteProfile(q, DATA), w = i => tp[i]?.w || 0;
  // Anime and cartoon series, kids' TV and reality count only for people who like them, as in the picks (niche()).
  const liked = new Set(t.g.filter(i => w(i) >= 2)), nich = niche(t, {liked}) ? t.g.filter(i => ["Animation", "Kids", "Reality"].includes(DATA.genres[i]) && !liked.has(i)) : [];
  const likes = [...liked].sort((a, b) => w(b) - w(a)).map(i => DATA.genres[i]);
  const dislikes = [...nich, ...t.g.filter(i => w(i) <= -3 && !nich.includes(i)).sort((a, b) => w(a) - w(b))].map(i => DATA.genres[i]);
  const recs = (ex?.rec || []).map(r => ({r: q.log[r]?.r || 0, t: DATA.byKey.get(r)})).filter(x => x.r >= 4 && x.t)
    .sort((a, b) => b.r - a.r).slice(0, 2).map(x => ({n: x.t.n, r: x.r}));
  const f = tasteFit({name: q.name, you, likes, dislikes, recs, q: t.ir || t.r || null, known: !t.lite && t.g.length > 0,
    taste: !!(q.genres?.length || Object.values(q.log).some(x => x.r))});
  return q.list.includes(k) ? {...f, lv: Math.max(f.lv, 2), label: `On ${you ? "your" : "their"} watchlist`} : f;
}
function tpFit(t, ex) {
  const rows = [me(), ...others()].slice(0, 4).map(q => ({q, f: tpWho(q, t, ex)})), two = rows.length > 1;
  const head = two ? householdFit(rows.map(x => x.f.lv), rows.map(x => x.q === me() ? "you" : x.q.name), rows.every(x => x.f.seen)) : null;
  const kids = kidsMode() && !kidSafe(t) && !rows.some(x => x.q.kids && x.f.label === "Not for kids");   // else that row already says it
  return `<section class="tfit${two ? "" : " solo"}" aria-labelledby="tfit-h">
    <div class="tfit-h"><span class="eyebrow" id="tfit-h">${two ? "Is it for us?" : "Is it for you?"}</span>${head ? `<b>${esc(head)}</b>` : ""}</div>
    ${two && rows.every(x => x.f.lv < 0 && x.f.why === rows[0].f.why) ? `<p class="tf-one">${esc(rows[0].f.why)}</p>` : `<ul>${rows.map(({q, f}) => `<li class="lv${f.lv < 0 ? "q" : f.lv}">${two ? avatar(q, "sm") : ""}<span class="tf-t">
      <span class="tf-l">${two ? `<b>${esc(q === me() ? "You" : q.name)}</b>` : ""}<em>${esc(f.label)}</em>${f.r ? stars(f.r, "sm") : ""}</span>
      <small>${esc(f.why)}</small></span></li>`).join("")}</ul>`}
    ${kids ? `<p class="tf-kids">${icon("x")}<span>Not for kids' profiles${t.c ? `: it's rated ${esc(t.c)}` : ""}</span></p>` : ""}
  </section>`;
}

// The one line on what it costs this household: included in something you have, free, this month's pick, or not.
function tpCost(t) {
  if (!t.s.length) return "";
  const picks = new Map();
  if (C?.done) picks.set(C.done.id, 0);
  for (const m of C?.months || []) if (m.s && !picks.has(m.s.id)) picks.set(m.s.id, m.mo);
  const on = t.s.map(id => DATA.svc[id]).filter(Boolean).sort((a, b) => svcRank(a) - svcRank(b)).map(s => ({name: s.name, free: !!s.free, from: s.from || 0,
    who: me().owned.includes(s.id) ? "you" : S.profiles.find(o => o.owned.includes(s.id))?.name || null, pick: picks.has(s.id) ? (picks.get(s.id) === 0 ? "this month" : monthName(picks.get(s.id))) : null, at: picks.get(s.id)}));
  if (!on.length) return "";
  const c = costLine(on);
  return `<p class="tcost ${c.kind}">${icon(c.kind === "have" || c.kind === "free" ? "check" : c.kind === "pick" ? "calendar" : "coin")}<span>${esc(c.text)}</span></p>`;
}

// Seasons: each with its episodes and year, what you've seen, and the next one's start date. Tap one to set
// where you're up to. Long-running shows fold to the seasons around where you are.
let tpAllSeasons = null;
const capFirst = s => s.charAt(0).toUpperCase() + s.slice(1);
function tpSeasons(t, ex, e) {
  if (t.t !== "s") return "";
  const rows = seasonRows(t, e, Array.isArray(ex?.sy) ? ex.sy : null); if (!rows.length) return "";
  const k = key(t), aired = rows.filter(r => r.out), eps = aired.reduce((a, r) => a + r.out, 0);
  const left = minutesLeftIn(t, e), nx = e?.s === "p" ? upNext(t, e) : null;
  const sum = [plural(aired.length, "season"), plural(eps, "episode"), t.er ? `${t.er} min each` : "", t.ss ? (t.en ? "Ended" : "Ongoing") : ""].filter(Boolean).join(" · ");
  const status = e?.s === "w" ? "You've seen it all" : e?.s === "p" ? (left ? `${capFirst(aboutTime(left))} left${nx ? `. Next up: S${nx.se} E${nx.ep}` : ""}` : "You're up to date")
    : left ? `${capFirst(aboutTime(left))} to watch it all` : "";
  const fold = rows.length > 6 && tpAllSeasons !== k, cur = rows.findIndex(r => r.state === "now" || r.state === "todo");
  const a = fold ? Math.max(0, Math.min((cur < 0 ? rows.length : cur) - 1, rows.length - 5)) : 0, shown = fold ? rows.slice(a, a + 5) : rows;
  const sub = r => [r.year, r.count ? (r.out && r.out < r.count ? `${r.out} of ${r.count} episodes out` : plural(r.count, "episode")) : ""].filter(Boolean).join(" · ");
  const st = r => r.state === "soon" ? (r.date ? `Starts ${shortDate(r.date)}` : "Coming") : r.state === "done" ? (r.out < r.count ? "Up to date" : "Seen")
    : r.state === "now" ? `${r.seen} of ${r.out}` : "";
  const row = r => {
    const inner = `<span class="ts-n" aria-hidden="true">${r.state === "done" ? icon("check") : r.se}</span>
      <span class="ts-m"><b>Season ${r.se}</b>${sub(r) ? `<small>${sub(r)}</small>` : ""}${r.state === "now" ? `<i class="ts-bar"><b style="width:${Math.round(r.seen / r.out * 100)}%"></b></i>` : ""}</span>
      <span class="ts-s">${st(r)}</span>`;
    return `<li>${r.out ? `<button type="button" class="ts-row ${r.state}" data-tse="${r.se}" aria-label="Season ${r.se}${sub(r) ? `, ${sub(r)}` : ""}${st(r) ? `. ${st(r)}` : ""}. Choose the episode you're up to">${inner}${icon("chev", "ts-c")}</button>`
      : `<div class="ts-row soon">${inner}</div>`}</li>`;
  };
  return `<section class="tseasons" aria-labelledby="ts-h">
    <div class="ts-h"><span class="eyebrow" id="ts-h">Seasons</span><span class="muted small">${esc(sum)}</span></div>
    ${status ? `<p class="ts-left">${icon("clock")}<span>${esc(status)}</span></p>` : ""}
    <ol class="ts-list">${shown.map(row).join("")}</ol>
    ${rows.length > 6 ? `<button class="textlink ts-all" type="button" data-tsall aria-expanded="${!fold}">${fold ? `Show all ${rows.length} seasons` : "Show fewer seasons"}</button>` : ""}
  </section>`;
}

// Cast and crew with photos when the data has them (TMDB profile paths), else initials. Each opens their titles.
const PROFILE_IMG = "https://image.tmdb.org/t/p/w185";
const okPath = s => typeof s === "string" && /^\/[A-Za-z0-9_-]+\.(jpg|jpeg|png)$/.test(s);
const initials = n => { const w = String(n).trim().split(/\s+/); return ((w[0]?.[0] || "") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase(); };
const nameHue = n => { let h = 0; for (const ch of String(n)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
function tpCast(t, ex) {
  if (!ex) return "";
  const cast = (ex.cast || []).slice(0, 10).map((n, i) => ({n, ph: ex.cp?.[i]}));
  const crew = (ex.by || []).filter(n => !cast.some(x => x.n === n)).map((n, i) => ({n, role: t.t === "m" ? "Director" : "Creator", ph: ex.bp?.[i]}));
  const all = [...cast, ...crew].filter(x => x.n);
  if (!all.length) return "";
  return `<section class="tcast" aria-labelledby="tc-h"><span class="eyebrow" id="tc-h">Cast and crew</span>
    <div class="rail tc-row">${all.map(x => `<button type="button" class="tc" data-person="${esc(x.n)}" aria-label="${esc(x.n)}${x.role ? `, ${x.role.toLowerCase()}` : ""}. Show their titles">
      <span class="tc-ph" style="--h:${nameHue(x.n)}"><span aria-hidden="true">${esc(initials(x.n))}</span>${okPath(x.ph) ? `<img loading="lazy" decoding="async" src="${PROFILE_IMG + x.ph}" alt="" onerror="this.remove()">` : ""}</span>
      <b>${esc(x.n)}</b>${x.role ? `<small>${x.role}</small>` : ""}</button>`).join("")}</div>
  </section>`;
}
// A person's titles in Search. Someone in only this title isn't in people.json, so add them for this search.
function tpPerson(name, k, btn) {
  const go = () => { if (PEOPLE && !PEOPLE.some(x => x.name === name)) PEOPLE.push({name, keys: [k], n: norm(name)}); showPerson(name); };
  if (PEOPLE) return go();
  btn?.setAttribute("aria-busy", "true");
  loadPeople().then(go);
}

// The thumb bar at the bottom: the one thing to do next, and Send to someone.
function tpBar(t, k) {
  const p = me(), e = p.log[k], c = C.c, listed = p.list.includes(k);
  const can = t.s.map(id => DATA.svc[id]).filter(s => s && (s.free || c.owned.has(s.id))).sort((a, b) => svcRank(a) - svcRank(b));
  const best = can[0], url = best?.open ? best.open.replace("{q}", encodeURIComponent(t.n)) : null;
  const ext = `target="_blank" rel="noopener"`;
  let main = "";
  if (best && !e) main = url ? `<a class="btn primary" href="${esc(url)}" ${ext} data-tw>${icon("play")}Watch tonight on ${esc(best.name)}</a>`
    : `<button class="btn primary" type="button" data-tw>${icon("play")}Watch it tonight</button>`;
  else if (best && url) main = `<a class="btn primary" href="${esc(url)}" ${ext}>${icon("play")}Open in ${esc(best.name)}</a>`;
  else if (!best && !e) main = `<button class="btn${listed ? "" : " primary"}" type="button" data-st="want" data-tb aria-pressed="${listed}">${icon(listed ? "check" : "bookmark")}${listed ? "On my watchlist" : "Add to my watchlist"}</button>`;
  return `<div class="tbar">${main}<button class="btn tb-share${main ? "" : " wide"}" type="button" id="tshare"${main ? ` aria-label="Send to someone"` : ""}>${icon("share")}${main ? "" : "Send to someone"}</button></div>`;
}
// Watch tonight from the title page: a series goes to Continue watching, a film gets a "How was it?" next time.
// For everyone planning together. Through act() so it can be undone.
function tpTonight(t, k) {
  const ps = group(), two = ps.length > 1;
  act(() => { for (const q of ps) { if (t.t === "s") { if (q.log[k]?.s !== "p") setStatus(q, k, "watching"); } else q.tonight = {k, d: GAME.today(), at: Date.now()}; } },
    t.n, t.t === "s" ? `Added to Continue watching${two ? " for you both" : ""}` : "We'll ask how it was next time");
  $(".tbar .btn", sheet)?.focus({preventScroll: true});
}
// Clicks on the title page's own controls; true when handled.
function tpClick(ev, t, k) {
  const se = ev.target.closest("[data-tse]"), all = ev.target.closest("[data-tsall]"), tw = ev.target.closest("[data-tw]"), pn = ev.target.closest("[data-person]");
  if (se) { episodePicker(k, Number(se.dataset.tse)); return true; }
  if (all) { tpAllSeasons = tpAllSeasons === k ? null : k; refreshers.forEach(f => f()); $("[data-tsall]", sheet)?.focus(); return true; }
  if (tw) { setTimeout(() => tpTonight(t, k), 0); return true; }    // after the link has opened the app
  if (pn) { tpPerson(pn.dataset.person, k, pn); return true; }
  return false;
}

/* ===== Imports: bring in what you've watched (Netflix, Letterboxd, IMDb) ===== */
// One sheet, four steps: pick where from -> how to get the file -> review what was found -> added.
// The reading and matching live in import.js (tested); nothing here changes a profile until "Add them",
// which goes through act() so the whole import is one Undo.
const IMPORT_ACCEPT = ".csv,.zip,text/csv,text/comma-separated-values,application/zip,application/x-zip-compressed";
const IMPORT_SRC = {netflix: {ic: "tv", sub: "Every show and episode you've watched"}, letterboxd: {ic: "film", sub: "Films, star ratings and your watchlist"}, imdb: {ic: "star", sub: "Your ratings and watchlist"}};
let IMPS = null;                          // the import in progress: {src, from, files, items, res, picks, off, notes}
sheet.addEventListener("close", () => { if (!sheet.open) IMPS = null; });   // a big history file's rows and matches aren't kept once the sheet is shut
const impSrcOf = kind => kind === "netflix" ? "netflix" : kind.startsWith("lb-") ? "letterboxd" : "imdb";
const impHead = (eyebrow, h, back) => `<button class="x" type="button" aria-label="Close">${icon("x")}</button>
  ${back ? `<button class="sback" type="button" data-impback="${back}">${icon("back")}Back</button>` : ""}
  <div class="sbody plain imp"><div><span class="eyebrow gold">${eyebrow}</span><h2 class="sh2" tabindex="-1">${h}</h2></div>`;
const impFocus = () => requestAnimationFrame(() => $(".imp h2", sheet)?.focus({preventScroll: true}));
const impFile = () => `<input type="file" id="impf" accept="${IMPORT_ACCEPT}" multiple hidden>`;

// Step 1: where from.
function importSheet(fromProfile) {
  const p = me(); IMPS = {from: fromProfile ? "profile" : null};
  openSheet(`${impHead(`For ${esc(p.name)}`, "Bring in what you've watched", fromProfile ? "profile" : "")}
      <p class="imp-lead">Shows and films you've watched and rated somewhere else make the picks fit you from day one. You'll see the list before anything is added.</p>
      <ul class="upd imp-src">${Object.entries(IMPORT_SRC).map(([id, x]) => `<li><button type="button" data-impsrc="${id}"><span class="ui">${icon(x.ic)}</span>
        <span class="ut"><b>${esc(IMP.HELP[id].name)}</b><em>${x.sub}</em></span>${icon("chev")}</button></li>`).join("")}</ul>
      <div class="imp-have"><p class="muted small">Already have the file?</p><button class="btn" type="button" data-impchoose>${icon("upload")}Choose the file</button>${impFile()}</div>
      <p class="muted small">Your files stay on this ${/iPhone|iPad/.test(navigator.userAgent) ? "iPhone" : "device"}. Nothing is sent anywhere.</p>
    </div>`, "imps");
  impWire(); impFocus();
}
// Step 2: how to get the file, for someone on an iPhone.
function importHow(id) {
  const h = IMP.HELP[id]; IMPS = {...IMPS, src: id};
  openSheet(`${impHead(esc(h.name), `Get your ${esc(h.name)} file`, "start")}
      <p class="imp-lead">${esc(h.what)} It takes about two minutes.</p>
      <ol class="imp-steps">${h.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
      <div class="imp-go"><button class="btn primary big" type="button" data-impchoose>${icon("upload")}Choose the file</button>${impFile()}</div>
      <div id="impmsg" role="status" aria-live="polite"></div>
      <details class="imp-src-note"><summary>Where these steps come from</summary>
        <ul>${h.sources.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(new URL(s.url).hostname.replace(/^www\./, ""))}</a>, checked ${checkedOn(s.checked)}: ${esc(s.says)}</li>`).join("")}</ul>
        <p class="muted small">If a button has moved, the service has changed its site. The file is the same.</p></details>
    </div>`, "imps");
  impWire(); impFocus();
}
function impWire() {
  const f = $("#impf", sheet);
  $$("[data-impchoose]", sheet).forEach(b => b.onclick = () => f.click());
  if (f) f.onchange = () => { const files = [...f.files]; f.value = ""; if (files.length) importRead(files); };
  $$("[data-impsrc]", sheet).forEach(b => b.onclick = () => importHow(b.dataset.impsrc));
  $$("[data-impback]", sheet).forEach(b => b.onclick = () => b.dataset.impback === "profile" ? profileSheet() : b.dataset.impback === "how" && IMPS?.src ? importHow(IMPS.src) : importSheet(IMPS?.from === "profile"));
}
function impMsg(html) {
  const el = $("#impmsg", sheet);
  if (el) el.innerHTML = html;
  else { $(".imp-have, .imp-go", sheet)?.insertAdjacentHTML("afterend", `<div id="impmsg" role="status" aria-live="polite">${html}</div>`); }
}
// Read the files (CSVs, or Letterboxd's zip), then match every title against the full index.
async function importRead(files) {
  const busy = $$("[data-impchoose]", sheet); busy.forEach(b => b.disabled = true);
  impMsg(`<p class="imp-busy"><span class="spin" aria-hidden="true"></span>Reading ${esc(files.length === 1 ? files[0].name : plural(files.length, "file"))}…</p>`);
  const items = [], kinds = new Set(), bad = [];
  let skipped = 0;
  for (const file of files) {
    let parts;
    try {
      if (/\.zip$/i.test(file.name) || /zip/.test(file.type)) {
        if (typeof DecompressionStream === "undefined") { bad.push([file.name, "nozip"]); continue; }
        parts = IMP.zipPick(await IMP.unzip(await file.arrayBuffer()));
        if (!parts.length) { bad.push([file.name, "unknown"]); continue; }
      } else parts = [{name: file.name, text: await file.text()}];
    } catch (e) { bad.push([file.name, "unknown"]); continue; }
    for (const x of parts) {
      const r = IMP.readFile(x.text, x.name);
      if (r.error) { bad.push([x.name, r.error]); continue; }
      kinds.add(r.kind); items.push(...r.items); skipped += r.skipped;
    }
  }
  busy.forEach(b => b.disabled = false);
  if (!sheet.open || !$(".sheet.imps", sheet)) return;
  if (!items.length) {
    const why = bad.some(b => b[1] === "nozip") ? "This browser can't open zip files. In Files, tap the zip once to open it, then choose watched.csv, ratings.csv and watchlist.csv from the folder it makes."
      : bad.some(b => b[1] === "empty") && bad.length === 1 ? "That file is empty."
      : "That isn't a file we know. Choose NetflixViewingHistory.csv from Netflix, the zip from Letterboxd, or the .csv from IMDb.";
    impMsg(`<p class="imp-err">${esc(why)}</p>`); return;
  }
  impMsg(`<p class="imp-busy"><span class="spin" aria-hidden="true"></span>Matching ${plural(items.length, "title")} with what's streaming…</p>`);
  await new Promise(r => setTimeout(r, 30));
  try { await loadAll(); } catch (e) {}
  if (!sheet.open || !$(".sheet.imps", sheet)) return;            // closed while reading: don't pop back up
  const index = IMP.makeIndex(DATA.byKey.values());
  const res = IMP.matchAll(index, items);
  const srcs = [...new Set([...kinds].map(impSrcOf))];
  IMPS = {...IMPS, src: srcs.length === 1 ? srcs[0] : IMPS?.src, srcs, items, res, picks: new Map(), off: new Set(), skipped, bad: bad.filter(b => b[1] !== "empty").map(b => b[0])};
  importReview();
}
// The name a not-found or ambiguous item goes by, so one pick covers the same film in several files.
const impId = it => `${IMP.norm(it.name)}|${it.year || ""}|${it.kind === "show" ? "s" : it.type || ""}`;
function impState() {
  const R = IMPS, resolved = [], ask = new Map(), missing = new Map();
  for (const x of R.res) {
    if (x.m?.t) resolved.push({item: x.item, t: x.m.t});
    else if (x.m?.options) { const id = impId(x.item), pk = R.picks.get(id);
      if (pk) resolved.push({item: x.item, t: pk}); else if (pk === null) missing.set(id, x.item); else if (!ask.has(id)) ask.set(id, x); }
    else { const id = impId(x.item); if (!missing.has(id)) missing.set(id, x.item); }
  }
  const asked = new Map([...R.res.filter(x => x.m?.options).map(x => [impId(x.item), x])]);
  const ops = IMP.plan(me(), resolved, {epsOf, key});
  return {ops, ask, asked, missing, matched: ops.length, found: ops.length + ask.size + missing.size};
}
const IMP_GROUPS = [["going", "Shows you're part-way through"], ["finished", "Shows you've finished"], ["watched", "Films watched"], ["rating", "Star ratings"], ["want", "Watchlist"]];
const impStars = r => `<span class="imp-stars" role="img" aria-label="${r} star${r > 1 ? "s" : ""}">${"★".repeat(r)}<i aria-hidden="true">${"★".repeat(5 - r)}</i></span>`;
function impLine(op) {
  const t = op.t, yr = t.y ? ` · ${t.y}` : "", kind = t.t === "s" ? "Show" : "Film";
  const sub = op.kind === "going" || (op.kind === "rating" && op.show) ? `Up to S${op.show.se} E${op.show.ep}${op.show.caught ? ", up to date" : ""}`
    : op.kind === "rating" && op.keep ? "Adds your rating" : `${kind}${yr}`;
  return `<li><label class="imp-it"><input type="checkbox" data-k="${esc(op.k)}"${IMPS.off.has(op.k) ? "" : " checked"}><span><b>${esc(t.n)}</b><small>${sub}</small></span>${op.r ? impStars(op.r) : ""}</label></li>`;
}
// Step 3: what was found. Nothing changes until "Add them".
function importReview(repaint) {
  const R = IMPS, p = me(), st = impState();
  const groups = IMP_GROUPS.map(([g, label]) => [g, label, st.ops.filter(o => o.kind === g)]).filter(x => x[2].length);
  const had = st.ops.filter(o => o.kind === "had");
  const found = st.found;
  const from = R.srcs.map(s => IMP.HELP[s].name).join(" and ");
  const cap = 300;
  openSheet(`${impHead(`From ${esc(from)}`, `Found ${fmt(found)}`, R.src ? "how" : "start")}
      <p class="imp-sum"><b>${fmt(st.matched)} matched</b>${st.missing.size ? `, ${fmt(st.missing.size)} not found` : ""}${st.ask.size ? `, ${fmt(st.ask.size)} ${st.ask.size === 1 ? "needs" : "need"} a quick pick` : ""}.
        ${R.skipped ? `<span class="muted">${plural(R.skipped, "single episode or game", "single episodes and games")} left out.</span>` : ""}
        <span class="muted">Adding to ${esc(p.name)}'s profile. Untick anything that isn't yours.</span></p>
      ${R.bad.length ? `<p class="muted small">Not used: ${esc(R.bad.join(", "))}.</p>` : ""}
      ${st.asked.size ? `<section class="panel imp-ask"><span class="eyebrow gold">Which one did you mean?</span>
        ${[...st.asked].map(([id, x]) => { const pk = R.picks.get(id); return `<div class="imp-q" role="group" aria-label="${esc(x.item.name)}"><b>${esc(x.item.name)}${x.item.year ? ` (${x.item.year})` : ""}</b>
          <div class="imp-opts">${x.m.options.map(t => `<button class="chip sm" type="button" data-pick="${esc(id)}" data-pk="${esc(key(t))}" aria-pressed="${pk === t}">${t.p ? `<img src="${POSTER_SM + esc(t.p)}" alt="" loading="lazy">` : ""}${esc(t.n)} · ${t.t === "s" ? "show" : "film"}${t.y ? ", " + t.y : ""}</button>`).join("")}
          <button class="chip sm" type="button" data-pick="${esc(id)}" data-pk="" aria-pressed="${pk === null}">Neither</button></div></div>`; }).join("")}</section>` : ""}
      ${groups.map(([g, label, ops]) => `<section class="imp-g" data-g="${g}">
        <label class="imp-gh"><input type="checkbox" data-gall="${g}"${ops.every(o => R.off.has(o.k)) ? "" : " checked"}><span><b>${label}</b><small data-gn="${g}"></small></span></label>
        <details><summary>See them</summary><ul>${ops.slice(0, cap).map(impLine).join("")}</ul>${ops.length > cap ? `<p class="muted small">And ${fmt(ops.length - cap)} more.</p>` : ""}</details></section>`).join("")}
      ${had.length ? `<p class="muted small imp-had">${plural(had.length, "title")} you'd already marked or rated here ${had.length === 1 ? "stays" : "stay"} as ${had.length === 1 ? "it is" : "they are"}.</p>` : ""}
      ${st.missing.size ? `<details class="imp-miss"><summary>${plural(st.missing.size, "title")} not found</summary>
        <p class="muted small">Not on any service in Australia that we know of, or called something different here. You can still find them in Search.</p>
        <ul>${[...st.missing.values()].slice(0, cap).map(it => `<li>${esc(it.name)}${it.year ? ` (${it.year})` : ""}</li>`).join("")}</ul></details>` : ""}
      <button class="textlink" type="button" data-impback="how">Choose a different file</button>
      <div class="imp-foot"><button class="btn primary big" type="button" id="impadd"></button></div>
    </div>`, "imps");
  impWire(); impCounts(st);
  $$("[data-pick]", sheet).forEach(b => b.onclick = () => {
    const id = b.dataset.pick, opt = st.asked.get(id)?.m.options.find(t => key(t) === b.dataset.pk) || null;
    R.picks.set(id, R.picks.get(id) === opt && opt ? undefined : opt);
    if (R.picks.get(id) === undefined) R.picks.delete(id);
    importReview(true);
  });
  $$(".imp-g input", sheet).forEach(c => c.onchange = () => {
    if (c.dataset.gall) { const g = c.dataset.gall;
      $$(`.imp-g[data-g="${g}"] [data-k]`, sheet).forEach(x => { x.checked = c.checked; c.checked ? R.off.delete(x.dataset.k) : R.off.add(x.dataset.k); });
      st.ops.filter(o => o.kind === g).forEach(o => c.checked ? R.off.delete(o.k) : R.off.add(o.k)); }
    else c.checked ? R.off.delete(c.dataset.k) : R.off.add(c.dataset.k);
    impCounts(st);
  });
  $("#impadd").onclick = () => importAdd(st);
  if (!repaint) impFocus();
}
function impCounts(st) {
  const R = IMPS, on = st.ops.filter(o => o.kind !== "had" && !R.off.has(o.k));
  for (const [g] of IMP_GROUPS) {
    const all = st.ops.filter(o => o.kind === g), n = all.filter(o => !R.off.has(o.k)).length, el = $(`[data-gn="${g}"]`, sheet);
    if (el) el.textContent = n === all.length ? fmt(n) : `${fmt(n)} of ${fmt(all.length)}`;
    const box = $(`[data-gall="${g}"]`, sheet); if (box) { box.checked = n > 0; box.indeterminate = n > 0 && n < all.length; }
  }
  const b = $("#impadd", sheet);
  b.disabled = !on.length;
  b.textContent = on.length ? `Add ${on.length === 1 ? "it" : on.length === 2 ? "both" : "all " + fmt(on.length)} to my profile` : "Nothing to add";
}
// Step 4: add them, in one go, with one Undo.
function importAdd(st) {
  const R = IMPS, ops = st.ops.filter(o => o.kind !== "had" && !R.off.has(o.k));
  if (!ops.length) return;
  const from = R.srcs.map(s => IMP.HELP[s].name).join(" and "), before = JSON.stringify(S.profiles), pid = S.current;
  let n = 0;
  act(p => { n = IMP.apply(p, ops, GAME.today()); p.imported = GAME.today(); }, "Imported", `Added ${plural(ops.length, "title")} from ${from}`);
  const count = f => ops.filter(f).length, going = count(o => o.kind === "going" || (o.kind === "rating" && o.show)), seen = count(o => o.kind === "watched" || o.kind === "finished");
  const parts = [seen && `${fmt(seen)} marked as watched`, going && `${plural(going, "show")} in Watching`, count(o => o.r) && plural(count(o => o.r), "rating"), count(o => o.kind === "want") && `${fmt(count(o => o.kind === "want"))} on your watchlist`].filter(Boolean);
  openSheet(`${impHead(`From ${esc(from)}`, `Added ${fmt(n)}`)}
      <div class="imp-done">${icon("check", "big")}
        <p>${parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1] : parts[0] || "Your history is in"}. The picks and the monthly plan now use them.</p></div>
      <div class="row-btns imp-foot"><button class="btn primary big" type="button" id="impshelf">See them in My shows</button><button class="btn" type="button" id="impundo">${icon("undo")}Undo this import</button></div>
      <button class="textlink" type="button" data-impback="start">Bring in another file</button>
    </div>`, "imps");
  impWire(); impFocus();
  $("#impshelf").onclick = () => { V.shelf = going ? "watching" : seen || count(o => o.r) ? "watched" : "list"; sheet.close(); V.jumpTop = true; if (location.hash === "#shelf") renderView(true); else location.hash = "#shelf"; };
  $("#impundo").onclick = () => {
    S.profiles = JSON.parse(before); S.profiles.forEach(migrate); if (!S.profiles.some(x => x.id === S.current)) S.current = pid;
    save(); if (undoEl) { undoEl.remove(); undoEl = null; } refresh(); note("Undone", "Nothing was added"); importSheet(R.from === "profile");
  };
}
// A gentle line under Start here, until something has been brought in.
const importNudge = () => me().imported ? "" : `<button class="textlink start-imp" type="button" data-act="imports">Used Netflix, Letterboxd or IMDb? Bring in what you've watched${icon("chev")}</button>`;

/* ============================== Lists: new on your services, award winners, computed lists ============================== */
// Search's browse area has a Lists row; each list opens as a page inside Search (V.list), with the Films/Series,
// where-to-watch and seen filters. Discover's "New on your services" row and page come from the weekly changes
// (data/changes.json). Hand-made lists live in data/lists.json, each with its sources and the date they were checked.
// The logic with no screen is in lists.js (LISTS), tested in tests/lists.test.mjs.
const LV = {shown: 60, where: {}, seen: {}, fromY: 0, more: {}};
let LISTDATA = null, listsLoading = null, listsFailedAt = 0;
function loadLists() {
  if (!listsLoading && Date.now() - listsFailedAt < 30000) return Promise.resolve();      // failed just now: say so, try again later
  const redraw = () => { if (app.dataset.mode === "shell" && V.tab === "search") { if (V.list) renderView(true); else redrawListsRow(); } };
  listsLoading ||= fetch(dataUrl("data/lists.json", "lists"), {cache: dataCache("lists")}).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(x => { LISTDATA = {lists: Array.isArray(x?.lists) ? x.lists.filter(l => l && typeof l.id === "string" && Array.isArray(l.items)) : []}; listsFailedAt = 0; redraw(); })
    .catch(() => { listsLoading = null; listsFailedAt = Date.now(); redraw(); });
  return listsLoading;
}
const freeIds = () => new Set(DATA.services.filter(s => s.free).map(s => s.id));
const ourIds = () => new Set([...C.c.owned, ...freeIds()]);
const weWord = () => S.profiles.length > 1 ? "we" : "I";
const checkedOn = d => /^\d{4}-\d{2}-\d{2}$/.test(d || "") ? new Date(d + "T12:00").toLocaleDateString("en-AU", {day: "numeric", month: "long", year: "numeric"}) : "";
const safeUrl = u => /^https:\/\/[^\s"<>]+$/.test(u || "") ? u : null;
// Titles for computed lists: never anime, cartoons, kids' TV or reality for a household that doesn't watch them.
let poolOf = null, poolV = null;
const listPool = () => poolOf === C ? poolV : (poolOf = C, poolV = DATA.titles.filter(t => okForGroup(t) && (kidsMode() || !niche(t, C.c))));
// The two years "Best of" covers: this year and last, or last two while this year is too young to have a list.
function bestYears() {
  const pool = listPool(), n = LISTS.COMPUTED.year(pool, {year: THIS_YEAR, thisYear: THIS_YEAR}).length;
  return n >= 12 ? [THIS_YEAR, THIS_YEAR - 1] : [THIS_YEAR - 1, THIS_YEAR - 2];
}
// Every list: id, words, default filters and a function giving its items ({t, note} or, for an unknown title, {t: null, n, note}).
function listDefs() {
  const c = C.c, ours = c.owned.size ? "your services" : "streaming services";
  const yrs = bestYears();
  const cur = id => LISTDATA?.lists.find(l => l.id === id);
  const curated = id => ({curated: true, where: "any", seen: false, src: () => cur(id)?.sources || [], rule: cur(id)?.rule,
    items: () => { const l = cur(id); if (!l) return null; listPlaceholders(l); return LISTS.resolve(l, DATA.byKey); }});
  const comp = (fn, note) => () => fn(listPool()).map(t => ({t, note: note ? note(t) : ""}));
  const imdb = t => `IMDb ${t.ir.toFixed(1)}`;
  return [
    {id: "new", eyebrow: "Every week", name: `New on ${ours}`, where: c.owned.size ? "ours" : "any", seen: true, isNew: true,
      blurb: `What arrived on ${ours}${c.owned.size ? " and the free ones" : ""} in the last few weeks, best for ${c.together ? groupName() : "you"} first, and what has gone.`},
    {id: "oscars", single: true, eyebrow: "Academy Awards", name: cur("oscars")?.name || "Best Picture winners", blurb: cur("oscars")?.blurb, ...curated("oscars")},
    {id: "aacta", single: true, eyebrow: "Australian Academy", name: cur("aacta")?.name || "AACTA Best Film winners", blurb: cur("aacta")?.blurb, ...curated("aacta")},
    {id: "aus", eyebrow: "Made here", name: cur("aus")?.name || "Australian essentials", blurb: cur("aus")?.blurb, ...curated("aus")},
    ...yrs.map((y, i) => ({id: "y" + i, eyebrow: "Top rated on IMDb", name: `Best of ${y}`, where: "any", seen: true,
      blurb: `Released in ${y}, highest IMDb rating first. Only titles rated by ${y >= THIS_YEAR ? "5,000" : "10,000"} people or more, so the rating means something.`,
      items: comp(ts => LISTS.COMPUTED.year(ts, {year: y, thisYear: THIS_YEAR}), imdb)})),
    {id: "weekend", single: true, eyebrow: "Short series", name: "Finish in a weekend", where: "any", seen: true,
      blurb: "Series rated 7.8 or more on IMDb that you can watch from start to finish in 8 hours or less.",
      items: comp(LISTS.COMPUTED.weekend, t => `${plural(t.ep, "episode")} · ${LISTS.hours(t.ep * t.er)}`)},
    {id: "gems", eyebrow: "Under the radar", name: `Hidden gems${c.owned.size ? " on your services" : ""}`, where: c.owned.size ? "ours" : "any", seen: true,
      blurb: "Rated 7.5 or more on IMDb, but by fewer than 20,000 people.", items: comp(LISTS.COMPUTED.gems, imdb)},
    {id: "short", single: true, eyebrow: "Under 100 minutes", name: "Short films, highly rated", where: "any", seen: true,
      blurb: "Films from an hour to under 100 minutes, rated 7.5 or more on IMDb by 10,000 people or more.",
      items: comp(LISTS.COMPUTED.short, t => `${t.rt} min · ${imdb(t)}`)},
  ];
}
// Titles on a hand-made list that aren't streaming and aren't in the index get a light entry, so they open like any
// other title ("Not streaming"). Only once the full index has loaded, so a streaming title is never marked as not.
function listPlaceholders(l) {
  if (!ALL) return;
  for (const it of l.items) { const k = it?.k;
    if (typeof k === "string" && /^[ms]\d+$/.test(k) && !DATA.byKey.has(k) && typeof it.n === "string")
      DATA.byKey.set(k, {i: Number(k.slice(1)), t: k[0], n: it.n, y: Number.isInteger(it.y) ? it.y : null, g: [], r: null, v: 0, pop: 0, p: null, b: null, l: null, s: [], lite: 1}); }
}

// What's new and gone, for the services that count under `where`.
function newWeeks(where, days = 42) {
  const svcs = where === "ours" ? ourIds() : where === "free" ? freeIds() : null;
  return LISTS.weeks(DATA.changes, DATA.byKey, {svcs, today: GAME.today(), days});
}
const onWord = (ids) => listJoin(ids.map(id => DATA.svc[id]?.name).filter(Boolean));
const watchlisted = t => group().some(p => p.list.includes(key(t)) || p.log[key(t)]?.s === "p");
// Discover's row: the best new arrivals of the last three weeks for this household, and a line when something
// on a watchlist has gone. Hidden until there are a few worth showing.
function newRow() {
  const c = C.c, where = c.owned.size ? "ours" : "any";
  const wk = newWeeks(where, 21), seen = new Set();
  const added = wk.flatMap(w => w.added).filter(x => !seen.has(x.t) && seen.add(x.t) && C.typed(x.t) && okForGroup(x.t) && !c.gone.has(key(x.t)) && (!c.liked.size || C.score(x.t) !== null));
  const items = LISTS.rank(added, C.score).slice(0, 24);
  const gone = wk.flatMap(w => w.left).filter(x => watchlisted(x.t));
  if (items.length < 4 && !gone.length) return "";
  const note = new Map(items.map(x => [x.t, `New on ${DATA.svc[x.ids[0]]?.name || "?"}`]));
  return `<section class="row" id="newrow">
    <div class="rh"><div><span class="eyebrow gold">${c.owned.size ? "On your services and the free ones" : "Across Australia"}</span><h2>Just added</h2></div>
      <button class="textlink" type="button" data-list="new">See all${icon("chev")}</button></div>
    ${gone.length ? `<p class="rsub lgone">${icon("x")}<span>${esc(gone[0].t.n)} left ${esc(onWord(gone[0].ids))}${gone.length > 1 ? `, and ${plural(gone.length - 1, "other title")} from your list${gone.length > 2 ? "s" : ""}` : ""}.</span></p>` : ""}
    ${items.length >= 4 ? `<div class="rail">${items.map(x => card(x.t, {note: note.get(x.t)})).join("")}</div>` : ""}
  </section>`;
}

// The Lists row in Search's browse area.
function listsBrowse() {
  if (!LISTDATA) loadLists();
  return `<section class="row" id="lists"><div class="rh"><div><span class="eyebrow">Worth a look</span><h2>Lists</h2></div></div>
    <div class="ltiles">${listDefs().sort((a, b) => !!(a.isNew && !hasChanges()) - !!(b.isNew && !hasChanges())).map(d => listTile(d)).join("")}</div></section>`;
}
const hasChanges = () => Object.keys(DATA.changes?.added || {}).length + Object.keys(DATA.changes?.left || {}).length > 0;
function redrawListsRow() { const el = $("#lists"); if (el) el.outerHTML = listsBrowse(); }
function listTile(d) {
  let items, sub;
  if (d.isNew) { const wk = newWeeks(d.where), n = new Set(wk.flatMap(w => w.added.map(x => x.t))).size;
    items = LISTS.rank(wk.flatMap(w => w.added), C.score); sub = n ? `${plural(n, "title")} in ${wk.length === 1 ? "a week" : "the last few weeks"}` : hasChanges() ? "Nothing new lately" : "Starts after the next weekly update"; }
  else { items = d.items(); if (items) items = items.filter(x => !x.t || okForGroup(x.t)); if (items) { const tot = items.length, on = items.filter(x => x.t?.s?.length).length;
    sub = d.curated ? `${fmt(tot)} titles${ALL ? ` · ${fmt(on)} streaming` : ""}` : plural(LISTS.filter(items, listFilterOpts(d)).length, "title"); } }
  const art = (items || []).map(x => x.t).filter(t => t?.p).slice(0, 3);
  return `<button class="ltile" type="button" data-list="${d.id}">
    <span class="lt-fan" aria-hidden="true">${art.map(t => img(POSTER_SM + t.p)).join("") || `<span class="lt-ph"></span>`}</span>
    <span class="lt-txt"><span class="eyebrow">${esc(d.eyebrow)}</span><b>${esc(d.name)}</b><small>${items === null ? (listsFailedAt && !listsLoading ? "Couldn't load" : "Loading…") : esc(sub || "")}</small></span></button>`;
}
function listFilterOpts(d) {
  const p = me(), where = LV.where[d.id] || d.where, hideSeen = LV.seen[d.id] ?? d.seen;
  return {type: d.single ? "all" : V.type, where, hideSeen, owned: C.c.owned, free: freeIds(), seen: t => !!(p.log[key(t)] || p.hidden.includes(key(t))), ok: okForGroup};
}

function openList(id) {
  if (!listDefs().some(d => d.id === id)) return;
  LV.shown = 60; LV.more = {};
  if (sheet.open) sheet.close();
  if (V.tab !== "search") {                 // from Discover: Search shows the list; Back returns to Discover
    V.list = id; LV.fromY = 0; V.jumpTop = true;
    addEventListener("hashchange", () => { history.replaceState({list: id}, ""); setTimeout(() => $("#lhead")?.focus({preventScroll: true}), 30); }, {once: true});
    location.hash = "#search"; return;
  }
  LV.fromY = scrollY; V.list = id;
  history.pushState({list: id}, "");
  renderView(); scrollTo(0, 0);
  $("#lhead")?.focus({preventScroll: true});
}
function closeList() {
  const id = V.list; V.list = null; renderView(); scrollTo(0, LV.fromY);
  requestAnimationFrame(() => { scrollTo(0, LV.fromY); $(`[data-list="${id}"]`)?.focus({preventScroll: true}); });
}

// The page for one list.
function vList() {
  const d = listDefs().find(x => x.id === V.list);
  if (!d) { V.list = null; return vSearch(); }
  const o = listFilterOpts(d), many = S.profiles.length > 1;
  const wheres = [["any", "Any service"], ["ours", `What ${weWord()} can watch`], ["free", "Free only"]];
  const head = `<section class="row lpage">
    <div class="backrow"><button class="btn" type="button" data-lback>${icon("back")}Back</button></div>
    <div class="rh"><div><span class="eyebrow gold">${esc(d.eyebrow)}</span><h2 class="xl" id="lhead" tabindex="-1">${esc(d.name)}</h2></div></div>
    ${d.blurb ? `<p class="rsub">${esc(d.blurb)}</p>` : ""}
    <div class="lfilters">${d.single ? "" : typeSeg()}
      <div class="seg" role="group" aria-label="Where to watch">${wheres.map(([v, l]) => `<button type="button" data-lwhere="${v}" aria-pressed="${o.where === v}">${l}</button>`).join("")}</div>
      <button class="chip sm" type="button" data-lseen aria-pressed="${o.hideSeen}">${o.hideSeen ? icon("check") : ""}Hide what I've seen</button></div>
  </section>`;
  if (d.isNew) return head + vNewBody(o);
  const all = d.items();
  if (!all) return head + `<p class="none">${listsLoading || (!LISTDATA && !listsFailedAt) ? "Loading the list…" : "Couldn't load this list. Check your connection and try again."}</p>`;
  if (d.curated && !ALL && !allFailed) { loadAll().then(() => { if (V.list === d.id && V.tab === "search") renderView(true); }); return head + `<p class="none">Checking where each one streams…</p>`; }
  const items = LISTS.filter(all, o), shown = LISTS.filter(all, {...o, where: "any", hideSeen: false});
  const on = shown.filter(x => x.t?.s?.length).length, now = shown.filter(x => x.t?.s?.some(id => C.c.owned.has(id) || DATA.svc[id]?.free)).length;
  const count = d.curated ? `${fmt(on)} of ${fmt(shown.length)}${o.type === "s" ? " series" : o.type === "m" && !d.single ? " films" : ""} are streaming in Australia${C.c.owned.size || now ? `, and ${fmt(now)} ${now === 1 ? "is" : "are"} on ${C.c.owned.size ? "your services or free" : "free services"}` : ""}.${allFailed ? " Some couldn't be checked just now." : ""}`
    : `${plural(items.length, "title")}${o.where !== "any" ? (o.where === "free" ? ", free to watch" : ` ${weWord()} can watch now`) : ""}.`;
  const src = d.curated ? d.src().filter(s => s && typeof s.name === "string") : [];
  return head + `<section class="row">
    <p class="lcount" role="status">${esc(count)}</p>
    ${items.length ? `<div class="grid">${items.slice(0, LV.shown).map(listCard).join("")}</div>
      ${items.length > LV.shown ? `<div class="center"><button class="btn" type="button" data-lmore>Show more · ${fmt(items.length - LV.shown)} left</button></div>` : ""}`
      : `<p class="none">Nothing here with these filters. Try “Any service”${o.hideSeen ? " or show what you've seen" : ""}.</p>`}
    ${src.length ? `<div class="lsrc">${typeof d.rule === "string" ? `<p class="small muted">${esc(d.rule)}</p>` : ""}<span class="eyebrow">Sources</span><ul>${src.map(s => { const u = safeUrl(s.url);
      return `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(s.name)}</a>` : esc(s.name)}${checkedOn(s.checked) ? `<small>Checked ${esc(checkedOn(s.checked))}</small>` : ""}</li>`; }).join("")}</ul></div>` : ""}
  </section>`;
}
function listCard(x) {
  if (x.t) return card(x.t, {note: x.note || null});
  return `<div class="card off" role="group" aria-label="${esc(x.n)}${x.y ? `, ${x.y}` : ""}: not streaming in Australia">
    <span class="poster"><span class="ph">${esc(x.n)}</span></span><span class="cn">${esc(x.n)}</span>
    ${x.note ? `<span class="cm note">${esc(x.note)}</span>` : `<span class="cm">${x.y || ""}</span>`}<span class="on1 off">Not streaming</span></div>`;
}
// The "New" page: a section a week, best for the household first, then what has gone.
function vNewBody(o) {
  const all = newWeeks(o.where), any = Object.keys(DATA.changes?.added || {}).length + Object.keys(DATA.changes?.left || {}).length;
  const base = DATA.changes?.base;
  if (!any) return `<section class="row"><p class="none">Nothing yet. The guide started keeping track of what arrives and leaves on ${esc(checkedOn(base) || "its last update")}. New titles show here after the next weekly update, early on Monday.</p></section>`;
  const keep = x => LISTS.filter([x], o).length > 0 && !C.c.gone.has(key(x.t));
  const label = d => LISTS.weekLabel(d, GAME.today());
  const sections = all.map(w => ({w, items: LISTS.rank(w.added.filter(keep), C.score)})).filter(s => s.items.length);
  const left = LISTS.rank(all.flatMap(w => w.left.map(x => ({...x, d: w.d}))).filter(x => LISTS.filter([x], {...o, where: "any", hideSeen: false}).length), C.score)
    .sort((a, b) => watchlisted(b.t) - watchlisted(a.t));
  const grid = (id, xs, note) => { const n = LV.more[id] ? xs.length : 24;
    return `<div class="grid">${xs.slice(0, n).map(x => card(x.t, {note: note(x)})).join("")}</div>
      ${xs.length > n ? `<div class="center"><button class="btn" type="button" data-lmore="${id}">Show all ${fmt(xs.length)}</button></div>` : ""}`; };
  return (sections.length ? sections.map(s => `<section class="row">
      <div class="rh"><div><span class="eyebrow">${esc(label(s.w.d))} · found ${esc(shortDate(s.w.d))}</span><h2>${plural(s.items.length, "new title")}</h2></div></div>
      ${grid(s.w.d, s.items, x => `New on ${onWord(x.ids)}`)}</section>`).join("")
    : `<section class="row"><p class="none">Nothing new ${o.where === "ours" ? `on what ${weWord()} can watch` : "here"} in the last six weeks with these filters.</p></section>`)
    + (left.length ? `<section class="row">
      <div class="rh"><div><span class="eyebrow">Gone in the last six weeks</span><h2>Left</h2></div></div>
      <p class="rsub">The guide only knows a title has gone after it leaves, and waits for two weekly checks in a row to be sure. Anything on a watchlist comes first.</p>
      ${grid("left", left, x => `Left ${onWord(x.ids)} ${shortDate(x.d)}`)}</section>` : "");
}
function bindList() {
  const v = $("#view");
  v.querySelector("[data-lback]")?.addEventListener("click", () => { if (history.state?.list) history.back(); else closeList(); });
  v.querySelectorAll("[data-lwhere]").forEach(b => b.addEventListener("click", () => { LV.where[V.list] = b.dataset.lwhere; LV.shown = 60; renderView(true); }));
  v.querySelector("[data-lseen]")?.addEventListener("click", () => { const d = listDefs().find(x => x.id === V.list); LV.seen[V.list] = !(LV.seen[V.list] ?? d?.seen); renderView(true); });
  v.querySelectorAll("[data-lmore]").forEach(b => b.addEventListener("click", () => { if (b.dataset.lmore) LV.more[b.dataset.lmore] = 1; else LV.shown += 60; renderView(true); }));
}
// Tiles in Search, and Discover's See all, open a list.
document.addEventListener("click", e => { const b = e.target.closest("[data-list]"); if (b && app.contains(b)) { e.preventDefault(); openList(b.dataset.list); } });
// Leaving Search closes the list; Back (or a back swipe) from a list returns to the browse page.
addEventListener("hashchange", () => { if (V.list && location.hash !== "#search") { V.list = null; V.scrolls.search = LV.fromY; V.saved = true; } });
addEventListener("popstate", () => {
  // V.tab is still the old tab while a hash change is under way (a popstate comes first): only act inside Search.
  if (V.list && app.dataset.mode === "shell" && V.tab === "search" && !history.state?.list && location.hash === "#search" && !sheet.open) closeList();
});
// Tapping the Search tab while on a list goes back to the browse page.
document.addEventListener("click", e => {
  const a = e.target.closest('#tabs a[href="#search"]');
  if (!a || !V.list || V.tab !== "search") return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (history.state?.list) history.back(); else closeList();
}, true);

/* ============================== Film series (franchises) ============================== */
// Films in a series in the order they came out, and where each part streams: data/collections.json, built by the
// weekly refresh from TMDB collections (shared logic and tests: collections.js). Until that file exists, none of this shows.
//   Title page: "Part 2 of 8 in the Harry Potter collection" opens the series sheet.
//   Series sheet: every part with where it streams (your services first), seen or rated, "Add the other five to my
//   list", and the one service with the most parts ("6 of 8 are on HBO Max").
//   Marking a film watched: a small "Next in Dune" card under the Undo toast, when there's a next part.
//   Search: typing a series' name ("harry potter", "mad max") shows it as an answer card.
let COLS = null, colsLoading = null, colsFailedAt = 0, colNextEl = null;
function loadCols() {
  if (COLS) return Promise.resolve(COLS);
  if (!DATA?.byKey || (MANIFEST && !MANIFEST.collections) || Date.now() - colsFailedAt < 60000) return Promise.resolve(null);
  colsLoading ||= fetch(dataUrl("data/collections.json", "collections"), {cache: dataCache("collections")})
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(x => {
      const list = COL.clean(x, id => !!DATA.svc[id]);
      const unknown = new Set(S.profiles.flatMap(p => [...p.list, ...Object.keys(p.log)]).filter(k => !DATA.byKey.has(k)));
      let found = false;
      // Parts beyond the catalogue open as plain title pages (like the search index's titles), and show on lists.
      for (const c of list) for (const p of c.parts) if (!DATA.byKey.has(p.k)) {
        DATA.byKey.set(p.k, {i: Number(p.k.slice(1)), t: "m", n: p.n, y: p.y, g: [], r: null, v: p.v, pop: 0, p: p.p, b: null, l: null, s: p.s, rb: p.rb, lite: 1});
        if (unknown.has(p.k)) found = true;
      }
      COLS = {list, byKey: COL.index(list), byId: new Map(list.map(c => [c.id, c]))};
      if (found && app.dataset.mode === "shell") { if (sheet.open) behindDirty = true; else renderView(true); }
      return COLS;
    }).catch(() => { colsLoading = null; colsFailedAt = Date.now(); return null; });
  return colsLoading;
}
addEventListener("load", () => setTimeout(() => { if (DATA?.byKey) loadCols(); }, 2500));   // ready before the first title page, off the critical path
const colView = c => COL.view(c, k => DATA.byKey.get(k) || null, GAME.today());
const colName = c => COL.shortName(c.n);
const colIn = c => `the ${colName(c).replace(/^the /i, "")} collection`;
const NUM_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const numWord = n => NUM_WORDS[n] || fmt(n);
const colSvcs = x => x.s.map(id => DATA.svc[id]).filter(Boolean).sort((a, b) => svcRank(a) - svcRank(b));
const colSvcLabel = s => s.free ? "Free" : hasLabel(s.id) || (s.from ? `from ${money(s.from)}/month` : "");
// "6 of 8 are on HBO Max": the one service with the most parts that are out, if it has two or more.
function colBest(parts) {
  const b = COL.best(parts, id => svcRank(DATA.svc[id]));
  if (!b || b.n < 2) return null;
  const s = DATA.svc[b.id];
  return {...b, s, text: `${b.n === b.of ? (b.of === 2 ? "Both" : `All ${numWord(b.of)}`) : `${b.n} of ${b.of}`} ${b.n === 1 ? "is" : "are"} on ${s.name}`};
}
const colHave = parts => parts.filter(x => !x.up && x.s.some(id => DATA.svc[id]?.free || hhHas(id))).length;

// The title page's line (the title page calls this; one line there).
TITLE_LINES.push(t => colLine(t));   // the "Part 2 of 8 in the … collection" line under Where to watch
function colLine(t) {
  if (t.t !== "m") return "";
  if (!COLS) {
    const k = key(t);
    loadCols().then(c => { if (c?.byKey.has(k) && sheet.open && $(`.sbody[data-k="${k}"]`, sheet)) refreshers.forEach(f => f()); });
    return "";
  }
  const c = COLS.byKey.get(key(t)); if (!c) return "";
  const pos = COL.position(colView(c), key(t));
  return `<button class="col-line" type="button" data-colopen="${c.id}">${icon("film")}<span>${pos ? `Part ${pos.i} of ${pos.of} in ` : "In "}<b>${esc(colIn(c))}</b></span>${icon("chev")}</button>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-colopen]"); if (!b) return;
  e.preventDefault();
  const id = Number(b.dataset.colopen), from = sheet.open && b.closest(".sbody[data-k]")?.dataset.k;
  if (from) { colPush(DATA.byKey.get(from)?.n || "Back", () => { openDetail(from, true); $(".col-line", sheet)?.focus(); }); }
  colSheet(id);
});
// Back from the series sheet, or from a film opened in it, returns where you were. The chain lives in returnTo;
// `depth` is how many history entries it stands for, so closing the sheet unwinds them all at once.
function colPush(label, f) {
  const prev = {stack: detailStack, ret: returnTo};
  const depth = detailStack.length + (returnTo ? returnTo.depth || 1 : 0) + 1;
  detailStack = [];
  returnTo = {label, depth, f: () => { detailStack = prev.stack; returnTo = prev.ret; f(); }};
  history.pushState({sheet: 1}, "");
}

// The series sheet. `from`: the film you came back from, to put focus back on its row.
function colSheet(id, from) {
  const c = COLS?.byId.get(id); if (!c) return;
  let fresh = true;                                    // opening: from the top; repainting after a change: stay put
  const paint = () => {
    const p = me(), v = colView(c), out = v.filter(x => !x.up), soon = v.filter(x => x.up);
    const seen = k => p.log[k]?.s === "w", nSeen = out.filter(x => seen(x.k)).length;
    const nx = COL.upNext(v, seen), best = colBest(out), have = colHave(out);
    const add = out.filter(x => !p.log[x.k] && !p.list.includes(x.k) && !p.hidden.includes(x.k));
    const yrs = [out[0]?.y, out[out.length - 1]?.y].filter(Boolean);
    const art = c.b || out.find(x => x.t?.b)?.t.b;
    const st = fresh ? 0 : $(".sheet", sheet)?.scrollTop || 0; fresh = false;
    const addLabel = add.length === 1 ? `Add ${add[0].n} to my list` : add.length === out.length ? `Add all ${numWord(add.length)} to my list` : `Add the other ${numWord(add.length)} to my list`;
    const row = (x, i) => {
      const e = p.log[x.k], on = p.list.includes(x.k), svcs = colSvcs(x);
      const state = x.up ? "" : e?.r ? stars(e.r, "sm") : e?.s === "w" ? `<span class="cp-seen">${icon("check")}Seen</span>` : on ? `<span class="cp-on">${icon("bookmark")}On your list</span>` : "";
      const where = x.up ? `<span class="cp-due">Due ${esc(monthLabel(x.d.slice(0, 7)))}</span>`
        : svcs.length ? svcs.slice(0, 3).map(s => `<span class="on1" style="--c:${s.color}">${esc(s.name)}</span>`).join("") + (svcs.length > 3 ? `<span class="cp-more">+${svcs.length - 3}</span>` : "")
        : `<span class="on1 off">${x.rb ? "Rent or buy only" : GAME.daysSince(x.d) < 180 ? "Not streaming yet" : "Not streaming"}</span>`;
      const inner = `<span class="cp-i" aria-hidden="true">${x.up ? "" : i + 1}</span>
        <span class="poster">${x.p ? img(POSTER_SM + x.p) : `<span class="ph" aria-hidden="true">${esc(x.n)}</span>`}</span>
        <span class="cp-t">${nx?.k === x.k ? `<span class="cp-tag">Up next for you</span>` : ""}<b>${x.up ? "" : `<span class="sr">Part ${i + 1}: </span>`}${esc(x.n)}</b>
          <span class="cp-m">${[x.up ? "" : x.y, x.t && !x.t.lite ? runtime(x.t) : ""].filter(Boolean).join(" · ")}</span><span class="cp-s">${where}</span></span>
        <span class="cp-st">${state}</span>`;
      return `<li class="cp${x.up ? " is-up" : ""}${e?.s === "w" ? " is-seen" : ""}${nx?.k === x.k ? " is-next" : ""}">${x.up ? `<div class="cp-b">${inner}</div>` : `<button class="cp-b" type="button" data-colpart="${x.k}">${inner}${icon("chev")}</button>`}</li>`;
    };
    openSheet(`<div class="art">${art ? backdrop(art) : c.p ? img(POSTER + c.p, "blur", true) : ""}</div>
      <button class="x" type="button" aria-label="Close">${icon("x")}</button>
      ${returnTo ? `<button class="sback" type="button" data-sback>${icon("back")}${esc(returnTo.label)}</button>` : ""}
      <div class="sbody col-sheet" data-col="${c.id}">
        <div class="shead">${c.p ? `<span class="poster">${img(POSTER + c.p, "", true)}</span>` : ""}
          <div><span class="eyebrow gold">Film series</span><h2>${esc(colName(c))}</h2>
            <div class="meta">${esc([plural(out.length, "film"), yrs.length ? (yrs[0] === yrs[1] ? yrs[0] : `${yrs[0]}–${yrs[1]}`) : "", soon.length ? `${numWord(soon.length)} more coming` : ""].filter(Boolean).join(" · "))}</div></div></div>
        <div class="col-sum">
          ${best ? `<p class="col-best" style="--c:${best.s.color}"><span class="sw"></span><span><b>${esc(best.text)}</b><small>${esc(colSvcLabel(best.s))}</small></span></p>` : ""}
          ${have && !(best && best.n === best.of && (best.s.free || hhHas(best.s.id))) ? `<p>${icon("check")}<span>You can watch ${have === out.length ? `all ${numWord(have)}` : `${have} of ${out.length}`} with what you have now</span></p>` : ""}
          ${nSeen ? `<p>${icon("film")}<span>You've seen ${nSeen === out.length ? (out.length === 2 ? "both" : `all ${numWord(nSeen)}`) : `${nSeen} of ${out.length}`}${nx ? `. Next: <b>${esc(nx.n)}</b>` : ""}</span></p>` : ""}
        </div>
        ${add.length ? `<div class="row-btns"><button class="btn primary" type="button" data-coladd>${icon("bookmark")}${esc(addLabel)}</button></div>`
          : `<p class="muted small col-done" tabindex="-1">${nSeen === out.length ? "You've seen every film that's out." : "Every film you haven't seen is on your list."}</p>`}
        <ol class="cp-list" aria-label="Films in the order they came out">${v.map((x, i) => row(x, i)).join("")}</ol>
        <p class="muted small">In the order they came out. Where each one streams changes often: check before you subscribe.</p>
        <a class="textlink" href="https://www.themoviedb.org/collection/${c.id}?language=en-AU" target="_blank" rel="noopener">The series on TMDB${icon("chev")}</a>
      </div>`);
    $(".sheet", sheet).scrollTop = st;
    $(".col-sheet", sheet).onclick = ev => {
      const b = ev.target.closest("[data-colpart]");
      if (b) { const k = b.dataset.colpart; colPush(colName(c), () => colSheet(c.id, k)); openDetail(k); return ($(".sheet > .sback", sheet) || $(".sheet", sheet))?.focus({preventScroll: true}); }
      if (ev.target.closest("[data-coladd]")) {
        const ks = add.map(x => x.k);
        act(p2 => { for (const k of ks) if (!p2.list.includes(k) && !p2.log[k] && !p2.hidden.includes(k)) p2.list.push(k); }, colName(c), `${plural(ks.length, "film")} added to your list`);
        if (!$("[data-coladd]", sheet)) $(".col-done", sheet)?.focus();
      }
    };
  };
  refreshers = [paint];
  paint();
  const f = (from && $(`[data-colpart="${from}"]`, sheet)) || $(".sheet > .sback", sheet) || $(".sheet", sheet);
  f?.focus({preventScroll: !from});
}

// After a film is marked watched (setStatus calls this; one line there): a small card offering the next part.
function colWatched(p, k) {
  if (p !== me() || k[0] !== "m" || p.log[k]?.s !== "w") return;
  setTimeout(() => loadCols().then(cols => cols && colNextCard(k)), 0);     // after act() has shown its Undo toast
}
function colNextCard(k) {
  const c = COLS.byKey.get(k), p = me(); if (!c || p.log[k]?.s !== "w") return;
  const nx = COL.nextAfter(colView(c), k, x => !!p.log[x]); if (!nx) return;
  colNextEl?.remove();
  const svcs = colSvcs(nx), s = svcs[0];
  const where = nx.up ? `Due ${monthLabel(nx.d.slice(0, 7))}` : s ? `On ${s.name}${svcs.length > 1 ? ` +${svcs.length - 1}` : ""}` : nx.rb ? "Rent or buy only" : GAME.daysSince(nx.d) < 180 ? "Not streaming yet" : "Not streaming";
  const el = colNextEl = document.createElement("div");
  el.className = "toast plain colnext"; el.setAttribute("role", "status");
  const body = `${icon("film")}<span class="cn-t"><small>Next in ${esc(colName(c))}</small><b>${esc(nx.n)}</b><small class="cn-w">${esc(where)}</small></span>`;
  el.innerHTML = nx.up ? `<div class="cn-b">${body}</div>` : `<button class="cn-b" type="button" data-open="${nx.k}" aria-label="Next in ${esc(colName(c))}: ${esc(nx.n)}, ${esc(where.replace(/ \+(\d+)$/, " and $1 more"))}. Open it">${body}${icon("chev")}</button>`;
  const box = document.getElementById("toasts"), undo = box.querySelector(".toast.undo");
  if (undo) undo.after(el); else box.prepend(el);
  const go = () => { el.classList.add("out"); setTimeout(() => el.remove(), 450); if (colNextEl === el) colNextEl = null; };
  let tm = setTimeout(go, 10000);
  el.addEventListener("focusin", () => clearTimeout(tm));
  el.addEventListener("focusout", () => { tm = setTimeout(go, 4000); });
  el.addEventListener("click", () => setTimeout(go, 0));
}
document.getElementById("toasts")?.addEventListener("click", e => { if (e.target.closest(".toast.undo button")) { colNextEl?.remove(); colNextEl = null; } });

// Search: a series named in the search box, as an answer card. drawResults passes its own answer (`ans`, for `top`):
// the series goes first unless the search is exactly a film's name ("dune", "toy story").
function colAnswer(ql, ans, top) {
  if (!ql || V.person || V.type === "s") return ans;
  if (!COLS) { loadCols().then(c => { if (c && V.tab === "search") drawResults(); }); return ans; }
  const Y = yearsIn(ql), q0 = Y ? Y.text : ql; if (!q0) return ans;
  const q = Object.hasOwn(ALIAS, q0) ? ALIAS[q0] : q0;
  const c = COL.match(COLS.list, q, norm); if (!c) return ans;
  const out = colView(c).filter(x => !x.up); if (out.length < 2) return ans;
  const best = colBest(out), have = colHave(out);
  const card = `<button class="answer col-ans" type="button" data-colopen="${c.id}">
      <span class="poster">${c.p ? img(POSTER_SM + c.p, "", true) : out[0].p ? img(POSTER_SM + out[0].p, "", true) : `<span class="ph">${esc(colName(c))}</span>`}</span>
      <span class="an-txt"><span class="eyebrow">Film series · ${plural(out.length, "film")} · ${out[0].y}–${out[out.length - 1].y}</span><b>${esc(colName(c))}</b>
        ${have === out.length ? `<span class="an-where">${icon("check")}You can watch all ${numWord(have)} with what you have</span>
          <span class="col-ans-sub">${best ? esc(best.text) : "In order, with where each one streams"}</span>`   // lead with what you can do now, not a service you'd pay for
        : `<span class="an-where">${icon("film")}${best ? esc(best.text) : "On different services"}</span>
        <span class="col-ans-sub">${have ? `You can watch ${have} of ${out.length} with what you have` : "In order, with where each one streams"}</span>`}</span>
      ${icon("chev")}</button>`;
  return top && nm(top) === q ? ans + card : card + ans;
}

/* ============================== Rotation ============================== */
// The plan's inputs from the household (rotation.js does the working and is tested), the Spend timeline, the
// calendar file, the Discover hero for staying on a service you already have, and two choices that steer the plan:
// "Always keep" a service (p.stay) and "I watch it weekly" for a show's new season (p.weekly). Both are per person;
// the plan reads everyone's.
const rotStay = () => new Set(S.profiles.flatMap(p => Object.keys(p.stay || {})));
const rotWeekly = (c, k) => c.ps.some(p => p.weekly?.[k]);
const rotOwner = id => S.profiles.find(o => o.owned.includes(id) && o.subs.some(y => y.id === id && !y.b)) || S.profiles.find(o => o.owned.includes(id));
const rotPaid = id => !!DATA.svc[id] && !DATA.svc[id].free;
const rotDate = d => new Date(d + "T12:00").toLocaleDateString("en-AU", {day: "numeric", month: "long"});
const rotMonth = i => { const t = new Date(GAME.today() + "T12:00"); return new Date(t.getFullYear(), t.getMonth() + i, 1); };
const rotMonthName = i => rotMonth(i).toLocaleString("en-AU", {month: "long"});
const rotWhose = id => { const o = rotOwner(id); return o && o !== me() && S.profiles.length > 1 ? `${esc(o.name)}'s ` : ""; };

// Fixed monthly needs from outside the rotation, such as sport: if a sportNeeds(date) function exists it is asked
// for each month and may answer with service ids or {id, why}. Those services are paid that month on top of the
// rotation, and what's on them counts as covered.
function rotationFixed(i) {
  if (typeof sportNeeds !== "function") return [];
  let r; try { r = sportNeeds(rotMonth(i)); } catch (e) { return []; }
  if (r && Array.isArray(r.needs)) r = r.needs.map(n => ({id: n.id, why: n.why ? `For ${n.why}` : "Sport"}));   // sport: the services that month's followed sport needs
  const xs = (Array.isArray(r) ? r : []).map(x => typeof x === "string" ? {id: x, why: ""} : x && {id: x.id || x.svc || x.s?.id, why: String(x.why || x.reason || x.label || "")})
    .filter(x => x && rotPaid(x.id));
  // An add-on (Stan Sport) needs its base service (Stan) that month too, unless the household already pays for it.
  const owned = new Set(S.profiles.flatMap(p => p.owned));
  for (const x of [...xs]) { const base = DATA.svc[x.id]?.addonTo; if (base && rotPaid(base) && !owned.has(base) && !xs.some(y => y.id === base)) xs.push({id: base, why: x.why}); }
  return xs;
}

// Everything the plan needs, as plain data (see ROT.plan in rotation.js for what each part means).
function rotationInput(c, n, k, from) {
  const today = GAME.today(), sc = scorer(c), stay = rotStay();
  const pinned = [...c.owned].filter(id => rotPaid(id) && stay.has(id)), pinS = new Set(pinned);
  const covered = t => t.s.some(id => DATA.svc[id]?.free || pinS.has(id));
  // Shows anyone in the household is part-way through (the services are shared), with the hours left: the most anyone has.
  const going = new Map();
  for (const p of S.profiles) for (const [kk, e] of Object.entries(p.log)) { const t = e.s === "p" && DATA.byKey.get(kk); if (t) going.set(kk, Math.max(going.get(kk) || 0, leftOf(t, e, GAME.minutes) / 60)); }
  const pool = [];
  for (const t of DATA.titles) {
    const kk = key(t);
    if (covered(t) || !okForGroup(t)) continue;
    const q = t.ir || t.r || 0, s = t.s.filter(rotPaid);
    if (!s.length) continue;
    if (going.has(kk)) { if (going.get(kk) > 0) pool.push({k: kk, s, kind: "going", q, h: going.get(kk)}); }
    else if (c.gone.has(kk)) continue;
    else if (c.list.has(kk)) pool.push({k: kk, s, kind: "listed", q});
    else if (sc(t) !== null && q >= 7) pool.push({k: kk, s, kind: "more", q});
  }
  // New seasons of shows you're watching, rated 4 or 5, or listed: timed to when they finish (or as they air,
  // for anyone who watches that show weekly).
  const followed = new Set(c.ps.flatMap(p => [...Object.entries(p.log).filter(([, e]) => e.s === "p" || e.r >= 4).map(([kk]) => kk), ...p.list]));
  const fan = t => c.ps.some(p => p.log[key(t)]?.s === "p" || p.log[key(t)]?.r === 5) ? 100 : 70;
  const back = [];
  for (const t of DATA.titles) {
    if (t.t !== "s" || !t.nx || !followed.has(key(t)) || covered(t) || !okForGroup(t)) continue;
    const weekly = rotWeekly(c, key(t)), w = ROT.window(t, today, weekly), s = t.s.filter(rotPaid);
    if (!w || !s.length) continue;
    if (weekly ? w.to < from || w.from - from >= n : Math.max(w.from, from) - from >= n) continue;
    const lo = weekly ? w.from : Math.max(w.from, from);       // bingeing a season that finished before the plan starts: its first month
    back.push({k: key(t), s, fan: fan(t), pop: t.pop, from: lo, to: weekly ? w.to : lo, weekly, info: w});
  }
  const price = {}, owned = [];
  for (const s of DATA.paid) price[s.id] = s.from || 12;
  for (const s of Object.values(typeof SPORT === "object" ? SPORT.svc : {})) price[s.id] ??= s.from || 12;   // sport months
  for (const id of c.owned) {
    if (!rotPaid(id)) continue;
    const o = rotOwner(id); if (!o) continue;
    price[id] = GAME.priceOf(o, DATA, id);
    if (pinS.has(id)) continue;
    const r = nextRenewal(o, id); if (!r) continue;
    owned.push({id, renew: r, trial: !!onTrial(o, id), yearly: !!o.yearly[id], keep: S.profiles.some(p => p.keep?.[id] === r)});   // "Keep it" on this renewal
  }
  return {today, from, n, k, rate: 2, price, owned, pinned, pool, back, held: Object.fromEntries(c.held || []),
    svcs: DATA.paid.filter(s => !pinS.has(s.id)).map(s => s.id), fixed: m => rotationFixed(m + from).map(x => x.id)};
}

// plan() answers with the months' picks (each with the service, its reasons and any new season it's timed to), and
// the whole plan alongside: .months (what's paid each month), .drops (when to cancel what you pay for now), .total.
function rotationPlan(c, n, k, from) {
  const I = rotationInput(c, n, k, from), res = ROT.plan(I);
  const info = new Map(I.back.map(b => [b.k, b]));
  const map = e => ({...e, s: DATA.svc[e.id], goingT: e.goingK.map(kk => DATA.byKey.get(kk)).filter(Boolean),
    back: e.back.map(b => DATA.byKey.get(b.k)).filter(Boolean),
    backInfo: e.back.map(b => ({...info.get(b.k).info, t: DATA.byKey.get(b.k), weekly: b.weekly})).filter(x => x.t)});
  const out = res.map(map);
  return Object.assign(out, {cands: res.cands.map(map), months: res.months, drops: res.drops, gapKeeps: res.gapKeeps || [], total: res.total, input: I, from});
}

// Keep or cancel asks this first: true when this month's plan keeps paying for it, false when it drops it.
function rotationKeepsNow(id) {
  const r = C?.months?.rot; if (!r || C.from || !r.months[0]) return null;
  if (r.months[0].keeps.includes(id)) return true;
  return r.drops.some(d => d.id === id && d.m === 0) ? false : null;
}

// One sentence on why a new season sits in the month it does. mo: the month it's in (months from now), if any.
function rotSeasonText(x, mo) {
  const t = x.t, S_ = `season ${x.season}`, name = `<b>${esc(t.n)}</b>`, airing = x.start <= GAME.today();
  if (x.weekly) return x.fin ? `You watch ${name} weekly: ${S_} ${airing ? "is on now and runs" : `runs from ${rotDate(x.start)}`} to ${x.how === "weekly" ? "about " : ""}${rotDate(x.fin)}.`
    : `You watch ${name} weekly: ${S_} starts ${rotDate(x.start)}.`;
  const tail = mo === undefined ? "." : mo === x.from ? `, so ${rotMonthName(mo)} is the month.` : ", so it's all out to binge.";
  if (x.how === "drop") return `All of ${name} ${S_} comes out on ${rotDate(x.fin)}${tail}`;
  if (x.how === "dated" || x.how === "last") return `${name} ${S_} ${airing ? "is on now and " : ""}finishes on ${rotDate(x.fin)}${tail}`;
  const begins = x.premiere ? "starts" : "is back on";                    // the next episode is mid-season
  if (x.how === "weekly") return `${name} ${S_} ${airing ? "is on now and " : `${begins} ${rotDate(x.start)} and `}should finish around ${rotDate(x.fin)} (${x.premiere ? `${x.count} episodes` : `episodes ${t.nxe || 1} to ${x.count}`}, one a week)${tail}`;
  return `${name} ${S_} ${begins} ${rotDate(x.start)}. How long it runs isn't known yet, so the plan allows a month for it to come out${mo === x.from ? `: ${rotMonthName(mo)}.` : "."}`;
}
// Why one pick sits in its month, in plain words (HTML).
function rotEntryWhy(e, mo) {
  if (e.backInfo?.length) return rotSeasonText(e.backInfo[0], mo) + (e.backInfo.length > 1 ? ` Plus ${plural(e.backInfo.length - 1, "more new season")}.` : "");
  const r = esc(reasons(e));
  return e.kept ? `Worth keeping: ${r}.` : `${capFirst(r)}.`;
}

// Discover: this month's best value is a service you already pay for. Say to stay on it.
function rotationHero(doneS) {
  const m0 = C.months?.[0];
  if (!m0?.kept || (doneS && doneS !== m0.s)) return "";
  const s = m0.s, c = C.c, o = rotOwner(s.id), price = C.months.rot?.input.price[s.id] || s.from || 0;
  const bd = C.per.find(x => x.s === s)?.match.find(t => t.b);
  const next = C.months.slice(1);
  return `<article class="rec" style="--c:${s.color}">
    <div class="rec-art">${bd ? backdrop(bd.b, "bd") + `<span class="rec-cap">${esc(bd.n)}</span>` : ""}</div>
    <div class="rec-body">
      <span class="eyebrow gold">${doneS ? `Sorted ${icon("check")} you're on` : `This month's service${c.together ? `, for ${groupName()}` : ""}`}</span>
      <h1 class="rec-name"><span class="sr">This month's service: </span>${esc(s.name)}</h1>
      <p class="rec-why">${doneS ? "Keep it another month." : `Stay on it: ${o && o !== me() ? `${esc(o.name)} already pays` : "you already pay"} for it, and it's still the best value.`} ${m0.backInfo?.length ? rotEntryWhy(m0, m0.mo) : rotFor(m0)} <button class="why" type="button" data-act="why">Why ${esc(s.name)}?</button></p>
      <p class="rot-note">${icon("check")}<span>Let it renew on ${shortDate(m0.renew)}.</span></p>
      ${rotationDropsNote()}
      <div class="rec-row"><span class="price">${money(price)}<small>/month · ${o && o !== me() ? `${esc(o.name)} has it` : "you have it"}</small></span><button class="btn primary" type="button" data-act="all" data-arg="${s.id}">See what's on${icon("chev")}</button></div>
      ${doneS ? "" : `<button class="rec-sub" type="button" data-rotkeep="${s.id}">${icon("check")}Keep ${esc(s.name)} as this month's service</button>`}
      ${next.length ? `<ol class="next">${next.map((m, i) => `<li style="--c:${m.s.color}"><span>${m.mo === m0.mo ? "Also this month" : `Then in ${rotMonthName(m.mo)}`}</span><b>${esc(m.s.name)}</b><span>${(i ? next[i - 1] : m0).s === m.s || (m.kept && m.mo === m0.mo) ? "Keep it: " : ""}${m.back?.length ? `${esc(m.back[0].n)} season ${m.back[0].nxs}` : esc(reasons(m))}</span></li>`).join("")}</ol>` : ""}
    </div></article>`;
}
// "For 4 on your watchlist, ..." or "Sam is part-way through ...": the reasons as a sentence.
const rotFor = m => { const r = esc(reasons(m)); return /^\d/.test(r) ? `For ${r}.` : `${r.charAt(0).toUpperCase() + r.slice(1)}.`; };
// Discover: the services you pay for now that this month's plan drops, and the date to cancel each.
function rotationDropsNote() {
  const r = C?.months?.rot; if (!r || C.from) return "";
  const ds = r.drops.filter(d => d.m === 0).sort((a, b) => a.on.localeCompare(b.on)); if (!ds.length) return "";
  const save = ds.reduce((a, d) => a + (d.trial ? 0 : r.input.price[d.id] || 0), 0);
  const items = ds.map(d => `${rotWhose(d.id)}<b>${esc(DATA.svc[d.id].name)}</b> before ${shortDate(d.on)}`);
  const one = (r.months[0]?.paid.length || 0) <= 1;           // two kept this month (one to finish a show): don't claim one at a time
  return `<p class="rot-note drop">${icon("pause")}<span>Cancel ${listJoin(items)}${one ? ", so you pay for one at a time" : ""}${save ? `${one ? ":" : ","} ${money(save)} a month less` : ""}. <a class="textlink" href="#spend">Your year</a></span></p>`;
}

// Why sheet: new seasons in the running, when they count, and the weekly switch for each.
function rotationWhy(m0) {
  if (!C.months.rot) return "";
  const r = plan(C.c, 12, 1, C.from), seen = new Set(), xs = [];               // a year ahead, so a season stays listed when its month moves
  for (const b of [...r.input.back].sort((a, b) => a.from - b.from)) if (!seen.has(b.k)) { seen.add(b.k); xs.push(b); }
  if (!xs.length) return "";
  return `<div class="rot-seasons"><h3 class="sh3">New seasons coming up</h3>${rotSeasonList(xs.slice(0, 6), r)}</div>`;
}
// Each new season: when it counts, where the plan has put it, and the weekly switch.
function rotSeasonList(xs, r) {
  return `<ul class="rot-sl">${xs.map(b => { const t = DATA.byKey.get(b.k), on = !!me().weekly?.[b.k], sv = DATA.svc[b.s[0]];
    const others_ = C.c.together ? C.c.ps.filter(p => p !== me() && p.weekly?.[b.k]).map(p => esc(p.name)) : [];
    const at = r.filter(e => e.back.some(x => key(x) === b.k)).map(e => rotMonthName(e.m + r.from));
    const hit = r.find(e => e.back.some(x => key(x) === b.k)), atM = hit?.m, mo = atM === undefined ? b.info.from : atM + r.from === b.info.from ? b.info.from : undefined;
    return `<li style="--c:${sv?.color || "var(--muted)"}"><span class="sw"></span><p>${rotSeasonText({...b.info, t, weekly: b.weekly}, b.weekly ? undefined : mo)}${at.length && mo === undefined ? ` <small>The plan has it in ${listJoin([...new Set(at)])}${hit ? `, on ${esc(hit.s.name)}` : ""}.</small>` : ""}${others_.length && !on ? ` <small>${listJoin(others_)} watches it weekly.</small>` : ""}</p>
      <button class="chip sm rot-wk" type="button" data-rotweekly="${esc(b.k)}" aria-pressed="${on}" aria-label="I watch ${esc(t.n)} weekly as it airs">${on ? icon("check") : ""}I watch it weekly</button></li>`; }).join("")}</ul>`;
}

// What the household pays a month now, at full price (a free trial counted as what it will cost).
const rotBillNow = () => [...C.c.owned].filter(rotPaid).reduce((a, id) => { const o = rotOwner(id); return a + (o ? GAME.priceOf(o, DATA, id) : 0); }, 0);

// The day to join each pick: when the service before it runs out (one at a time), else the 1st of its month.
// kept: renews on that day; cont: the same pick carried on into the next month.
function rotJoins(r, from, K) {
  const out = new Map(), today = GAME.today();
  let runs = C.done && from ? {d: C.done.until, id: C.done.id} : null;
  for (let m = 0; m < r.months.length; m++) {
    const mo = m + from, first = mo === 0 ? today : iso(rotMonth(mo));
    for (const e of r.filter(x => x.m === m)) {
      const cont = r.some(p => p.id === e.id && p.m === m - 1);
      let date, after = null;
      if (e.kept) date = e.renew;
      else if (cont && runs?.id === e.id) date = runs.d;
      else if (K === 1 && runs && runs.d > first) { date = runs.d; after = runs.id; }
      else date = first;
      const prem = !e.kept && !cont && e.backInfo?.find(x => x.weekly && x.start > first && rotMonth(mo).getMonth() === new Date(x.start + "T12:00").getMonth())?.start;
      if (prem) { date = prem; after = null; }                                        // weekly: join for the premiere
      if (date < today) date = today;
      out.set(e, {date, after, kept: e.kept, cont, until: ROT.addMonths(date, 1), stays: r.some(p => p.id === e.id && p.m === m + 1)});
      runs = {d: ROT.addMonths(date, 1), id: e.id};
    }
  }
  return out;
}
const rotJoinText = (e, j) => j.kept ? `Let ${rotWhose(e.id)}${esc(e.s.name)} renew on ${shortDate(j.date)}.`
  : j.cont ? `Keep ${esc(e.s.name)}: let it renew on ${shortDate(j.date)}${j.stays ? "" : `, then cancel straight away: you keep it to ${shortDate(j.until)}`}.`
  : `${e.rejoin ? "Rejoin" : "Join"} ${esc(e.s.name)} ${j.date === GAME.today() ? "now" : "on " + shortDate(j.date)}${j.after ? `, when ${esc(DATA.svc[j.after].name)} runs out` : ""}${j.stays ? ", and keep it next month" : `, then cancel straight away: you keep it to ${shortDate(j.until)}`}.`;

// Sport services the plan pays for on top of the rotation, as runs of months: the day to join (the season's first
// day when it starts mid-month), the last payment, and when it runs out. Ones the household already has are left out.
function rotSportRuns(N) {
  const out = [];
  for (let i = 0; i < N; i++) for (const x of rotationFixed(i)) {
    if (C.c.owned.has(x.id)) continue;
    const run = out.find(r => r.id === x.id && r.to === i - 1);
    if (run) { run.to = i; continue; }
    const ym = ymKey(rotMonth(i)), starts = sportFollowed().map(c => c.start).filter(d => d.length === 10 && d.slice(0, 7) === ym && d > GAME.today()).sort();
    out.push({id: x.id, why: x.why, from: i, to: i, join: starts[0] || (i === 0 ? GAME.today() : iso(rotMonth(i)))});
  }
  for (const r of out) { r.last = ROT.addMonths(r.join, r.to - r.from); r.until = ROT.addMonths(r.last, 1); r.name = DATA.svc[r.id].name; }
  // An add-on and the base it needs, over the same months, read as one: "Stan with Stan Sport".
  for (const r of out) { const b = out.find(x => x.id === DATA.svc[r.id].addonTo && x.from === r.from && x.to === r.to); if (b) { r.name = `${b.name} with ${r.name}`; b.skip = true; } }
  return out.filter(r => !r.skip);
}

// Spend: the next 6 or 12 months, month by month.
function rotationPlanner() {
  const N = V.planN || 12, K = V.planK || 1, from = Math.min(C.from || 0, N);
  const r = from < N ? plan(C.c, N - from, K, from) : Object.assign([], {months: [], drops: [], gapKeeps: [], input: {price: {}, back: [], owned: []}});
  const bill = rotBillNow(), doneS = C.done && DATA.svc[C.done.id];
  // A free trial costs nothing in its first month; a service dropped before it renews costs nothing in that month.
  const trialFree = [...C.c.owned].filter(id => rotPaid(id) && onTrial(rotOwner(id), id)).reduce((a, id) => a + GAME.priceOf(rotOwner(id), DATA, id), 0);
  const gapCost = i => Math.max(0, bill - (i === 0 ? trialFree : 0) - r.drops.filter(d => d.m + from === i && !d.trial).reduce((a, d) => a + (r.input.price[d.id] || 0), 0));
  const rows = [];
  for (let i = 0; i < from; i++) rows.push({mo: i, gap: true, cost: gapCost(i), picks: [], sunk: [], fixed: [], pinned: []});
  for (const x of r.months) rows.push({...x, mo: x.m + from});
  if (!r.length && !doneS && !r.drops.length) return "";
  // Keeping everything still means paying for sport in its months, so the comparison counts that too.
  const fixedExtra = rows.reduce((a, x) => a + (x.fixed || []).filter(id => !C.c.owned.has(id)).reduce((b, id) => b + (r.input.price[id] || 0), 0), 0);
  const total = rows.reduce((a, x) => a + x.cost, 0), keepAll = Math.round((ROT.keepAll(bill, N) - trialFree + fixedExtra) * 100) / 100, save = keepAll - total;
  const renewOf = Object.fromEntries(r.input.owned.map(o => [o.id, o.renew]));
  const fixedWhy = i => Object.fromEntries(rotationFixed(i).map(x => [x.id, x.why]));
  const chip = (id, tag, cls = "") => `<span class="rot-chip ${cls}" style="--c:${DATA.svc[id].color}"><span class="sw"></span><b>${esc(DATA.svc[id].name)}</b>${tag ? `<small>${tag}</small>` : ""}</span>`;
  const joins = rotJoins(r, from, K), sRuns = rotSportRuns(N);
  const row = x => {
    const i = x.mo, d = rotMonth(i), mon = d.toLocaleString("en-AU", {month: "short"}).slice(0, 3);
    const ents = r.filter(e => e.m + from === i), fw = x.fixed.length ? fixedWhy(i) : {};
    const chips = [], why = [], acts = [];
    if (x.gap) {
      if (doneS) chips.push(chip(doneS.id, `You're on it to ${shortDate(C.done.until)}`, "pick"));
      [...C.c.owned].filter(id => rotPaid(id) && id !== doneS?.id).forEach(id => chips.push(chip(id, "Paid", "quiet")));
      why.push(i === 0 ? "Sorted for now." : "Still on this month's pick.");
      for (const g of (r.gapKeeps || []).filter(g => g.m + from === i)) {
        const t = DATA.byKey.get(g.goingK[0]);
        acts.push(`Let ${rotWhose(g.id)}${esc(DATA.svc[g.id].name)} renew on ${shortDate(g.on)}${t ? `: ${esc(t.n)} isn't finished yet` : ""}.`);
      }
    }
    for (const e of ents) {
      const prev = r.find(p => p.id === e.id && p.m === e.m - 1);
      chips.push(chip(e.id, e.kept || prev ? "Keep" : e.rejoin ? "Back" : "Join", "pick"));
      why.push((ents.length > 1 ? `<b>${esc(e.s.name)}:</b> ` : "") + rotEntryWhy(e, i));
      acts.push(rotJoinText(e, joins.get(e)));
    }
    for (const id of x.sunk) chips.push(chip(id, renewOf[id] > ROT.addDays(GAME.today(), 300) ? "Paid yearly" : `Paid to ${shortDate(renewOf[id])}`, "quiet"));
    for (const id of x.fixed) if (!x.sunk.includes(id)) chips.push(chip(id, esc(fw[id] || "Sport"), "quiet"));
    for (const id of x.pinned) chips.push(chip(id, "Always kept", "quiet"));
    for (const sr of sRuns.filter(sr => sr.from === i || sr.to === i)) {
      const nm = esc(sr.name);
      if (sr.from === i) acts.push(`Join ${nm} ${sr.join === GAME.today() ? "now" : `on ${shortDate(sr.join)}`} (${esc(sr.why.replace(/^For /, "for "))})${sr.to === i ? "" : `, and keep it to ${rotMonthName(sr.to)}`}.`);
      if (sr.to === i) acts.push(`Cancel ${nm} once it renews on ${shortDate(sr.last)}: you keep it to ${shortDate(sr.until)}.`);
    }
    for (const dr of r.drops.filter(dd => dd.m + from === i)) {
      const t = dr.for && DATA.byKey.get(dr.for);
      acts.push(`Cancel ${rotWhose(dr.id)}${esc(DATA.svc[dr.id].name)} before ${shortDate(dr.on)}${dr.trial ? ", when the free trial ends" : ""}.${dr.left ? ` ${plural(dr.left, "title")} you want there can wait.` : ""}${dr.back != null ? ` Back in ${rotMonthName(dr.back + from)}${t ? ` for ${esc(t.n)} season ${t.nxs}` : ""}.` : ""}`);
    }
    const skip = !x.gap && !ents.length;
    if (skip) why.push(x.paid?.length ? "Nothing new stands out: stay on what's already paid." : "Nothing stands out enough to pay for. Skip the month and save.");
    const c0 = ents[0]?.s.color || (x.gap && doneS ? doneS.color : x.sunk[0] ? DATA.svc[x.sunk[0]].color : "var(--line)");
    return `<li class="rot-mo${skip ? " skip" : ""}${i === 0 ? " now" : ""}" style="--c:${c0}">
      <span class="mo"><b>${i === 0 ? "Now" : mon}</b><small>${i === 0 ? mon : d.getMonth() === 0 ? d.getFullYear() : ""}</small></span>
      <div class="rot-mi"><div class="rot-svcs">${chips.join("") || `<span class="rot-chip none"><b>Nothing</b></span>`}</div>
        ${why.length ? `<p class="rot-why">${why.join(" ")}</p>` : ""}
        ${acts.length ? `<ul class="rot-acts">${acts.map(a => `<li>${a}</li>`).join("")}</ul>` : ""}</div>
      <span class="mp">${money(x.cost)}</span></li>`;
  };
  // What you pay for now: what the plan does with each, and the "Always keep" switch.
  const stay = rotStay();
  const ownedIds = [...C.c.owned].filter(rotPaid);
  const status = id => {
    if (stay.has(id)) return "Kept every month, outside the rotation.";
    const dr = r.drops.find(d => d.id === id), t = dr?.for && DATA.byKey.get(dr.for);
    const y = rotOwner(id)?.yearly[id];
    if (dr) return `Drop it before ${shortDate(dr.on)}.${dr.back != null ? ` Back in ${rotMonthName(dr.back + from)}${t ? ` for ${esc(t.n)}` : ""}.` : ""}`;
    if (y) return `Paid yearly to ${shortDate(renewOf[id] || nextRenewal(rotOwner(id), id))}: the plan leaves it be.`;
    if (id === doneS?.id && from) return `This month's pick, to ${shortDate(C.done.until)}.`;
    return r.some(e => e.id === id && e.kept) ? "Worth keeping for now." : "Paid up for now.";
  };
  const kept = ownedIds.length ? `<div class="rot-box"><h3 class="sh3">What you pay for now</h3>
    <ul class="rot-kept">${ownedIds.map(id => `<li style="--c:${DATA.svc[id].color}"><span class="sw"></span><p><b>${rotWhose(id)}${esc(DATA.svc[id].name)}</b><small>${status(id)}</small></p>
      <button class="chip sm" type="button" data-rotstay="${id}" aria-pressed="${stay.has(id)}" aria-label="Always keep ${esc(DATA.svc[id].name)}">${stay.has(id) ? icon("check") : ""}Always keep</button></li>`).join("")}</ul>
    <p class="muted small">Always keep takes a service out of the rotation: it's paid every month and the plan works around it.</p></div>` : "";
  const seen = new Set(), seasons = r.input.back.filter(b => !seen.has(b.k) && seen.add(b.k)).sort((a, b) => a.from - b.from);
  const seasonBox = seasons.length ? `<div class="rot-box"><h3 class="sh3">New seasons it's timed to</h3>
    <p class="muted small">Bingers join once a season has finished. Watch one each week as it airs? Say so and the plan covers the weeks it's on.</p>
    ${rotSeasonList(seasons.slice(0, 8), r)}
    ${seasons.length > 8 ? `<details class="ymore"><summary>${plural(seasons.length - 8, "more new season")}</summary>${rotSeasonList(seasons.slice(8), r)}</details>` : ""}</div>` : "";
  return `<section class="row rotplan" id="rotplan"><div class="rh"><div><span class="eyebrow gold">${K === 1 ? "One service at a time" : "Two services at a time"}</span><h2>Your next ${N === 12 ? "twelve" : "six"} months</h2></div>
      <button class="textlink" type="button" id="plancal">${icon("calendar")}Add to calendar</button></div>
    <div class="plan-opts"><div class="seg sm" role="group" aria-label="How far ahead">${[[6, "6 months"], [12, "12 months"]].map(([v, l]) => `<button type="button" data-pn="${v}" aria-pressed="${N === v}">${l}</button>`).join("")}</div>
      <div class="seg sm" role="group" aria-label="Services at once">${[[1, "One at a time"], [2, "Two at a time"]].map(([v, l]) => `<button type="button" data-pk="${v}" aria-pressed="${K === v}">${l}</button>`).join("")}</div></div>
    <p class="rsub">What to pay for each month for ${C.c.together ? "you both" : "you"}, including what you have now: keep it while it's worth it, drop it when you've watched what you wanted, and come back for new seasons once they've finished.</p>
    <div class="vs"><div><span>This plan, ${N} months</span><b>${money(total)}</b></div>
      ${bill ? `<div class="worse"><span>Keeping everything you pay for now${fixedExtra ? ", plus sport" : ""}</span><b>${money(keepAll)}</b></div>
      <p>${save >= 1 ? `You save <b>${money(save)}</b> over ${N} months, about ${money(save / N)} a month.` : save <= -1 ? `It costs ${money(-save)} more than keeping what you have, for titles that aren't on what you have now.` : "The same money as keeping what you have, with a different service most months."}</p>` : ""}</div>
    <ol class="months rotm">${rows.map(row).join("")}</ol>
    ${kept}${seasonBox}</section>`;
}

// Calendar file: a reminder for every switch date in the plan, including when to cancel what you pay for now.
function rotationCalendar() {
  const N = V.planN || 12, K = V.planK || 1, from = Math.min(C.from || 0, N);
  const r = from < N ? plan(C.c, N - from, K, from) : [];
  const today = GAME.today(), url = location.origin + location.pathname, ev = [];
  const p = me(), cost = id => money(r.input?.price[id] ?? GAME.priceOf(p, DATA, id));
  const plain = h => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
  if (C.done?.live) ev.push({date: dayBefore(C.done.until) < today ? today : dayBefore(C.done.until), time: "090000", end: "091500", title: `Cancel ${DATA.svc[C.done.id].name} today`,
    desc: `It ${rotOwner(C.done.id)?.trials?.[C.done.id] ? "stops being free" : "renews"} tomorrow. Switch to the next service.\n${url}`});
  for (const d of r.drops || []) {
    const t = d.for && DATA.byKey.get(d.for), date = dayBefore(d.on) < today ? today : dayBefore(d.on);
    ev.push({date, time: "090000", end: "091500", title: `Cancel ${DATA.svc[d.id].name} today`,
      desc: `It ${d.trial ? "stops being free" : `renews tomorrow (${cost(d.id)})`}.${d.back != null ? ` The plan has it back in ${rotMonthName(d.back + from)}${t ? ` for ${t.n} season ${t.nxs}` : ""}.` : ""}\n${url}#spend`});
  }
  const joins = r.months ? rotJoins(r, from, K) : new Map();
  for (const e of r) {
    const j = joins.get(e); if (!j || j.kept) continue;
    if (j.cont) {                                         // the last month of a run: cancel once it has renewed
      if (!j.stays) ev.push({date: j.date, time: "090000", end: "091500", title: `Streaming: cancel ${e.s.name} once it renews today`,
        desc: `You keep it to ${rotDate(j.until)}. ${plain(rotEntryWhy(e, e.m + from))}\n${url}`});
      continue;
    }
    ev.push({date: j.date, time: "090000", end: "091500", title: `Streaming: ${e.rejoin ? "rejoin" : "switch to"} ${e.s.name} (${cost(e.id)})`,
      desc: `${plain(rotEntryWhy(e, e.m + from))} ${j.stays ? "Keep it next month too." : `Cancel straight after joining: you keep it to ${rotDate(j.until)}.`}\n${url}`});
  }
  for (const sr of rotSportRuns(N)) {
    const nm = sr.name, why = sr.why.replace(/^For /, "for ");
    ev.push({date: sr.join, time: "090000", end: "091500", title: `Sport: join ${nm} (${sportPrice(sr.id, sportHave()) != null ? money(sportPrice(sr.id, sportHave())) : cost(sr.id)})`, desc: `${nm} ${why}. Keep it to ${rotMonthName(sr.to)}.\n${url}#spend`});
    ev.push({date: sr.last, time: "090000", end: "091500", title: `Sport: cancel ${nm} once it renews today`, desc: `You keep it to ${rotDate(sr.until)}.\n${url}#spend`});
  }
  ev.sort((a, b) => a.date.localeCompare(b.date));
  icsFile("Streaming plan", ev);
}

// The two switches: watch a show weekly, and always keep a service. Both go through act(), so Undo works.
document.addEventListener("click", e => {
  const w = e.target.closest("[data-rotweekly]"), st = e.target.closest("[data-rotstay]");
  if (w) {
    const k = w.dataset.rotweekly, t = DATA.byKey.get(k); if (!t) return;
    const on = !me().weekly?.[k];
    act(p => { p.weekly ||= {}; if (on) p.weekly[k] = 1; else delete p.weekly[k]; }, null, on ? `${t.n}: planned week by week` : `${t.n}: planned for when it's all out`);
    if (sheet.open && $(".why-s", sheet)) whySheet();
  } else if (e.target.closest("[data-rotkeep]")) {
    // Staying on a service you have: it becomes this month's pick (Discover says "Sorted") and Keep or cancel stops asking.
    const id = e.target.closest("[data-rotkeep]").dataset.rotkeep, s = DATA.svc[id], o = rotOwner(id), r = o && nextRenewal(o, id);
    if (!s || !r) return;
    act(p => { p.keep[id] = r; p.monthPick = {id, m: GAME.month(GAME.today()), d: GAME.today()}; }, null, `Staying on ${s.name}`);   // on your own profile, so it travels in your link
    scrollTo(0, 0);
  } else if (st) {
    const id = st.dataset.rotstay, s = DATA.svc[id]; if (!s) return;
    const on = !rotStay().has(id);
    act(p => { if (on) (p.stay ||= {})[id] = 1; else S.profiles.forEach(o => { if (o.stay) delete o.stay[id]; }); }, null, on ? `Keeping ${s.name} every month` : `${s.name} is back in the rotation`);
  }
});

/* ============================== Sport ============================== */
// Which sport each person follows, where it streams, what's free, and when the household needs to pay.
// Data: data/sport.json (every competition carries its sources and the date it was checked) and the `sport: true`
// entries in services.json (Kayo, Stan Sport; the weekly refresh skips them). Both load only once someone in the
// household follows sport, so for everyone else the app is unchanged. A profile keeps
// p.sport = {f: [competition ids followed], h: [sport services already paid for: kayo, stansport, foxtel]}.
// The season and cost logic is in lib.js (sportOn, sportCover...); sportNeeds() below is the hook for the monthly plan.
const SPORT = {data: null, svc: {}, loading: null, failed: false, view: null};
const SPORT_HAS = ["kayo", "stansport", "foxtel"];
I.ball = '<ellipse cx="12" cy="12" rx="10" ry="6.2" transform="rotate(-40 12 12)"/><path d="M8.6 15.4l6.8-6.8M10.2 11.4l2.4 2.4M11.8 9.8l2.4 2.4"/>';
const sportIds = p => Array.isArray(p?.sport?.f) ? p.sport.f.filter(x => typeof x === "string") : [];
const sportHas = p => Array.isArray(p?.sport?.h) ? p.sport.h.filter(x => SPORT_HAS.includes(x)) : [];
const sportAnyone = () => S.profiles.some(p => sportIds(p).length);
// Share links and imports: keep only well-formed ids (unknown competitions are ignored when shown).
const sportClean = x => ({f: (Array.isArray(x?.f) ? x.f : []).filter(id => typeof id === "string" && /^[a-z0-9-]{1,24}$/.test(id)).slice(0, 60),
  h: (Array.isArray(x?.h) ? x.h : []).filter(id => SPORT_HAS.includes(id))});
function loadSport() {
  if (SPORT.data) return Promise.resolve(true);
  return SPORT.loading ||= Promise.all(["data/sport.json", "services.json"].map(u => fetch(u, {cache: "no-cache"}).then(r => r.ok ? r.json() : Promise.reject(new Error(u)))))
    .then(([d, svcs]) => {
      if (!d || !Array.isArray(d.comps) || !Array.isArray(svcs)) throw new Error("sport data");
      SPORT.svc = Object.fromEntries(svcs.filter(s => s && s.sport && typeof s.id === "string").map(s => [s.id, s]));
      // Let the plan and Spend name and price sport services (they stay out of DATA.services, so film and TV lists skip them).
      if (DATA?.svc) for (const s of Object.values(SPORT.svc)) DATA.svc[s.id] ||= s;
      d.byId = new Map(d.comps.map(c => [c.id, c]));
      SPORT.data = d; SPORT.failed = false; return true;
    }).catch(() => { SPORT.loading = null; SPORT.failed = true; return false; });
}
// Load in the background, then redraw the page behind (used when a partner's link brings sport in).
function sportEnsure() {
  if (SPORT.data || SPORT.loading || SPORT.failed) return;
  loadSport().then(ok => { if (ok && app.dataset.mode === "shell") { C = compute(); if (sheet.open) behindDirty = true; else renderView(true); } });   // recompute: the plan pays for sport months
}
const sportSvc = id => SPORT.svc[id] || DATA.svc[id] || (SPORT.data?.others?.[id] ? {id, ...SPORT.data.others[id], other: true} : null);
// Monthly price of a service for sport, given what's already held; null when we don't know it.
function sportPrice(id, have) {
  const s = SPORT.svc[id] || DATA.svc[id];
  if (!s) return null;
  if (s.free) return 0;
  if (id === "foxtel") return (s.plans || []).find(x => /sport/i.test(x.n))?.p ?? null;    // Foxtel needs its sport pack
  const base = s.addonTo ? (have?.has(s.addonTo) ? 0 : DATA.svc[s.addonTo]?.from) : 0;
  return base == null || !s.from ? null : Math.round((s.from + base) * 100) / 100;
}
// "Stan with Stan Sport" when the add-on needs a base service the household doesn't have.
const sportLabel = (id, have) => { const s = sportSvc(id); if (!s) return id; return s.addonTo && !have?.has(s.addonTo) && DATA.svc[s.addonTo] ? `${DATA.svc[s.addonTo].name} with ${s.name}` : s.name; };
function sportFollowed(people = S.profiles) {
  if (!SPORT.data) return [];
  const ids = new Set(people.flatMap(sportIds));
  return SPORT.data.comps.filter(c => ids.has(c.id));
}
// What the household already has: services anyone pays for (Foxtel only when someone says theirs has sport), plus extras.
function sportHave(extra) {
  const have = new Set(S.profiles.flatMap(p => p.owned).filter(id => id !== "foxtel"));
  for (const p of S.profiles) sportHas(p).forEach(id => have.add(id));
  for (const id of extra || []) have.add(id);
  return have;
}

/**
 * sportNeeds(monthDate, opts) — the paid services the household's followed sport needs in one calendar month, and why.
 *   monthDate: a Date in that month, or "YYYY-MM" / "YYYY-MM-DD".
 *   opts.have: optional array or Set of service ids the household will also have that month (such as the rotation's
 *     pick). They count as already paid for: Paramount+ as the pick covers the A-Leagues, and with Stan as the pick
 *     Stan Sport is just its $20 add-on.
 * Returns {month, ready, on, needs, have, free, none, total}:
 *   ready  false until the sport data has loaded (await loadSport() first; it resolves true when ready)
 *   on     [{id, name}] followed competitions with games that month
 *   needs  [{id, name, label, color, cost, comps: [{id, name, partial}], why}] the cheapest set of paid services that shows
 *          every game that month. partial: no service shows every game, so this one shows the most for the least.
 *          label reads "Stan with Stan Sport" when the add-on's cost includes Stan itself.
 *   have   [{id, name, comps: [{id, name, partial}]}] followed sport covered by something the household already has
 *   free   [{id, name, svc, svcName}] followed sport that's free in full that month
 *   none   [{id, name}] followed sport with no priced way to watch
 *   total  the month's cost of `needs`, in dollars
 * When nobody follows sport (or the data hasn't loaded), every list is empty and total is 0.
 */
function sportNeeds(monthDate, opts = {}) {
  const month = ymKey(monthDate instanceof Date ? monthDate : String(monthDate));
  const comps = sportFollowed();
  if (!comps.length) return {month, ready: !!SPORT.data, on: [], needs: [], have: [], free: [], none: [], total: 0};
  const have = sportHave(opts.have);
  const r = sportCover(comps, month, {have, price: sportPrice, today: GAME.today()});
  const cc = c => ({id: c.id, name: c.short});
  return {month, ready: true, total: r.total, on: r.on.map(cc),
    needs: r.needs.map(n => ({id: n.id, name: sportSvc(n.id)?.name || n.id, label: sportLabel(n.id, have), color: sportSvc(n.id)?.color, cost: n.cost,
      comps: n.comps.map(x => ({...cc(x.c), partial: x.partial})), why: listJoin(n.comps.map(x => x.c.short))})),
    have: r.have.map(h => ({id: h.id, name: sportSvc(h.id)?.name || h.id, comps: h.comps.map(x => ({...cc(x.c), partial: x.partial}))})),
    free: r.free.map(x => ({...cc(x.c), svc: x.w.svc, svcName: sportSvc(x.w.svc)?.name || x.w.svc})),
    none: r.none.map(cc)};
}

const sportMonth = (ym, style = "long") => new Date(ym + "-15T12:00").toLocaleString("en-AU", {month: style});
const sportSpan = r => r.from === r.to ? sportMonth(r.from) : `${sportMonth(r.from)} to ${sportMonth(r.to)}`;
const sportNext12 = () => { const now = ymKey(GAME.today()); return Array.from({length: 12}, (_, i) => ymAdd(now, i)); };
const sportDate = d => d.length === 10 ? new Date(d + "T12:00").toLocaleDateString("en-AU", {day: "numeric", month: "long"}) : sportMonth(d);

// Discover: one tile among the shortcuts, only when someone here follows sport.
function sportTile() {
  if (!sportAnyone()) return null;
  const t = {act: "sport", ic: "ball", c: "#2ee88a", t: "Your sport", s: "Where to watch"};
  if (!SPORT.data) { sportEnsure(); return t; }
  const n = sportNeeds(new Date());
  if (n.needs.length) t.s = n.needs.length === 1 ? `${n.needs[0].name} this month` : `${n.needs.length} services this month`;
  else if (n.on.length) t.s = "Free this month";
  else { const nx = sportFollowed().map(c => ({c, st: sportStatus(c, GAME.today())})).filter(x => x.st.ym).sort((a, b) => a.st.ym.localeCompare(b.st.ym))[0];
    if (nx) t.s = `${nx.c.short} from ${sportMonth(nx.st.ym, "short")}`; }
  return t;
}

// Profile sheet: the way in, for everyone.
function sportProfilePanel() {
  SPORT.view = {f: () => profileSheet(), label: "Profile"};
  const p = me(), mine = sportIds(p), names = SPORT.data ? sportFollowed([p]).map(c => c.short) : [];
  if (mine.length && !SPORT.data) sportEnsure();
  return `<div class="panel sp-panel"><span class="eyebrow gold">Sport</span>
    <p>${mine.length ? (names.length ? `You follow ${esc(listJoin(names))}.` : `You follow ${plural(mine.length, "competition")}.`) : "Follow the AFL, the cricket, F1 or other sport? See where each one streams, what's free, and when you'd need to pay."}</p>
    <div class="row-btns"><button class="btn" type="button" data-act="sportpick">${icon("ball")}${mine.length ? "Change my sport" : "Choose my sport"}</button>${sportAnyone() ? `<button class="btn" type="button" data-act="sport">See where to watch</button>` : ""}</div></div>`;
}

const sportBack = () => returnTo ? `<button class="sback" type="button" data-sback>${icon("back")}${esc(returnTo.label)}</button>` : "";
function sportWait(then) {
  openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button><div class="sbody plain"><h2>Sport</h2><p class="muted" role="status">Loading…</p></div>`, "sport");
  loadSport().then(ok => { if (!sheet.open) return; if (ok) then(); else openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button><div class="sbody plain"><h2>Sport</h2><p>Couldn't load the sport guide. Check your connection, then try again.</p></div>`, "sport"); });
}

// Choosing: one chip per competition, grouped by sport, plus what the household already pays for.
function sportPicker() {
  if (!SPORT.data) return sportWait(sportPicker);
  SPORT.view = {f: () => sportPicker(), label: "Choose sport"};
  const p = me(), mine = new Set(sportIds(p)), has = new Set(sportHas(p)), D = SPORT.data;
  const others_ = others().filter(o => sportFollowed([o]).length);
  openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button>${sportBack()}
    <div class="sbody plain sport">
      <div><span class="eyebrow gold">Optional · pick as many as you like</span><h2>What sport do you follow?</h2>
        <p class="muted">You'll see where each one streams, what's free, and the months you'd need to pay.${others_.length ? ` ${esc(listJoin(others_.map(o => `${o.name} follows ${listJoin(sportFollowed([o]).map(c => c.short))}`)))}.` : ""}</p></div>
      ${D.groups.map(g => { const cs = D.comps.filter(c => c.sport === g); return cs.length ? `<div class="sp-group"><p class="step">${esc(g)}</p>
        <div class="chips">${cs.map(c => `<button class="chip sm" type="button" data-spf="${esc(c.id)}" aria-pressed="${mine.has(c.id)}" title="${esc(c.name)}">${esc(c.short)}</button>`).join("")}</div></div>` : ""; }).join("")}
      <div class="sp-group"><p class="step">Already paying for any of these?</p>
        <div class="chips">${SPORT_HAS.map(id => `<button class="chip sm" type="button" data-sph="${id}" aria-pressed="${has.has(id)}">${esc(id === "foxtel" ? "Foxtel with sport" : sportSvc(id)?.name || id)}</button>`).join("")}</div>
        <p class="muted small">Then we won't suggest paying for it again.</p></div>
      <div class="row-btns"><button class="btn primary" type="button" id="spdone"></button></div>
    </div>`, "sport");
  const done = $("#spdone", sheet);
  const label = () => { const n = sportIds(me()).length; done.textContent = n ? `See where to watch ${n === 1 ? "it" : `these ${n}`}` : "Done"; };
  label();
  $(".sport", sheet).addEventListener("click", e => {
    const b = e.target.closest("[data-spf],[data-sph]"); if (!b) return;
    const [k, id] = b.dataset.spf ? ["f", b.dataset.spf] : ["h", b.dataset.sph];
    act(q => { const s = sportClean(q.sport); s[k] = s[k].includes(id) ? s[k].filter(x => x !== id) : [...s[k], id]; q.sport = s; });
    b.setAttribute("aria-pressed", sportClean(me().sport)[k].includes(id)); label();
  });
  done.onclick = () => {
    if (!sportAnyone()) { if (returnTo) history.back(); else sheet.close(); return; }
    if (returnTo && returnTo.label === "Your sport") history.back(); else sportSheet();
  };
}

// "Your sport": this month first, then one card per followed competition.
function sportSheet() {
  if (!SPORT.data) return sportWait(sportSheet);
  const comps = sportFollowed();
  if (!comps.length) return sportPicker();
  SPORT.view = {f: () => sportSheet(), label: "Your sport"};
  const today = GAME.today(), now = ymKey(today), n = sportNeeds(now), have = sportHave();
  const fans = S.profiles.filter(p => sportFollowed([p]).length);
  const order = {on: 0, soon: 1, next: 2, over: 3};
  const cards = comps.map(c => ({c, st: sportStatus(c, today)}))
    .sort((a, b) => order[a.st.state] - order[b.st.state] || String(a.st.ym).localeCompare(String(b.st.ym)) || a.c.short.localeCompare(b.c.short));
  const lines = [
    ...n.needs.map(x => `<li style="--c:${esc(x.color || "var(--gold)")}"><span class="sw"></span><span><b>${esc(x.label)}</b> for ${esc(x.why)}${x.comps.some(c => c.partial) ? " (the most games, but not all)" : ""}</span><b class="sp-pr">${money(x.cost)}<small>a month</small></b></li>`),
    ...n.have.map(x => `<li class="ok"><span class="sw" style="--c:var(--good)"></span><span><b>${esc(x.name)}</b>, which you have, covers ${esc(listJoin(x.comps.map(c => c.name)))}${x.comps.some(c => c.partial) ? " (the most games, but not all)" : ""}</span></li>`),
    ...n.free.map(x => `<li class="ok"><span class="sw" style="--c:var(--good)"></span><span>${esc(x.name)}: free on <b>${esc(x.svcName)}</b></span></li>`)];
  const nextUp = cards.find(x => x.st.state === "next");
  const summary = `<div class="panel sp-now"><span class="eyebrow gold">${esc(sportMonth(now))}</span>
    ${lines.length ? `<ul class="sp-lines">${lines.join("")}</ul>` : `<p>No games this month in what ${fans.length > 1 ? "you all follow" : "you follow"}.${nextUp ? ` ${esc(nextUp.c.short)} is back in ${esc(sportMonth(nextUp.st.ym))}.` : ""}</p>`}
    ${n.total ? `<p class="muted small">${money(n.total)} this month for sport, on top of any other streaming. Spend shows the next 12 months.</p>` : ""}</div>`;
  openSheet(`<button class="x" type="button" aria-label="Close">${icon("x")}</button>${sportBack()}
    <div class="sbody plain sport">
      <div><span class="eyebrow gold">${fans.length > 1 ? `For ${esc(listJoin(fans.map(p => p.name)))}` : "Sport you follow"}</span><h2>Your sport</h2></div>
      ${summary}
      <p class="sp-key" aria-hidden="true"><span><i class="paid"></i>Pay to see every game</span><span><i class="free"></i>Free</span><span><i></i>No games</span></p>
      ${cards.map(x => sportCard(x.c, x.st, have, today)).join("")}
      <p class="muted small">Rights and dates checked ${esc(sportDate(SPORT.data.checked))} ${esc(SPORT.data.checked.slice(0, 4))}, from each league's and broadcaster's own announcements and news reports (see Sources on each). Prices are the cheapest plan. Rights change: check before you pay.</p>
      <div class="row-btns"><button class="btn" type="button" data-act="sportpick">${icon("ball")}Change my sport</button><a class="btn" href="#spend" data-spgo>${icon("wallet")}See it in Spend</a></div>
    </div>`, "sport");
  $("[data-spgo]", sheet)?.addEventListener("click", () => sheet.close());
}

function sportCard(c, st, have, today) {
  const now = ymKey(today), next12 = sportNext12();
  const state = {on: "On now", soon: `Starts ${sportDate(c.start)}`, next: `From ${sportMonth(st.ym)}`, over: "Season over"}[st.state];
  const strip = `<ol class="sp-strip" aria-label="The next 12 months">${next12.map(ym => { const paid = sportPaidOn(c, ym, today), on = sportOn(c, ym, today);
    return `<li class="${paid ? "paid" : on ? "free" : ""}${ym === now ? " now" : ""}" title="${esc(sportMonth(ym))} ${ym.slice(0, 4)}"><span aria-hidden="true">${sportMonth(ym, "narrow")}</span><span class="sr">${esc(sportMonth(ym))}: ${paid ? "pay to see every game" : on ? "free" : "no games"}</span></li>`; }).join("")}</ol>`;
  // The cheapest way to see every game: free if there is one, else what you have, else the cheapest priced service.
  const priced = c.watch.filter(w => w.live && sportPrice(w.svc, have) !== null && !w.free);
  const all = priced.filter(w => w.cover === "all"), pool = all.length ? all : priced;
  const held = pool.find(w => have.has(w.svc));
  const cheap = [...pool].sort((a, b) => sportPrice(a.svc, have) - sportPrice(b.svc, have))[0];
  const paidRuns = sportRuns(next12.filter(ym => sportPaidOn(c, ym, today)));
  const when = paidRuns.length ? `, ${paidRuns.map(sportSpan).join(" and ")}` : "";
  const free = sportFreeAll(c), someFree = c.watch.find(w => w.free && w.live && w.cover === "some");
  const allOther = c.watch.find(w => w.cover === "all" && w.live && sportPrice(w.svc, have) === null && !w.free);
  const unit = c.sport === "Motor sport" ? "race" : c.sport === "Tennis" ? "match" : c.id === "golf-majors" ? "round" : c.id === "ufc" ? "event" : "game", units = unit === "match" ? "matches" : unit + "s";
  const best = free ? `<b>Every ${unit} is free</b> on ${esc(sportSvc(free.svc)?.name)}.`
    : held ? `<b>You have ${esc(sportSvc(held.svc)?.name)}</b>: it shows ${held.cover === "all" ? `every ${unit}` : `the most ${units}`}.`
    : cheap ? `<b>${all.length ? `Every ${unit}` : `Most ${units}`}:</b> ${esc(sportLabel(cheap.svc, have))}, ${money(sportPrice(cheap.svc, have))} a month${esc(when)}.${!all.length ? ` No one service shows every ${unit}.` : ""}${someFree ? ` Or some ${units} free on ${esc(sportSvc(someFree.svc)?.name)}.` : ""}`
    : "";
  const where = c.watch.map(w => { const s = sportSvc(w.svc) || {name: w.name || w.svc}, pr = w.free ? 0 : sportPrice(w.svc, have);
    const tag = w.free ? "Free" : have.has(w.svc) ? "You have it" : pr ? `${money(pr)}/mo` : "";
    return `<li style="--c:${esc(s.color || "var(--muted)")}"><span class="sw"></span><span class="sp-w"><b>${esc(w.name || s.name)}</b><small>${esc(w.note)}</small></span>
      <span class="sp-tags"><span class="sp-cov ${w.cover === "all" && w.live ? "all" : ""}">${!w.live ? "Replays" : w.cover === "all" ? `Every ${unit}` : `Some ${units}`}</span>${tag ? `<span class="sp-pr${w.free ? " free" : ""}">${esc(tag)}</span>` : ""}</span></li>`; }).join("");
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
  const src = (c.src || []).filter(safeUrl);
  return `<article class="spc">
    <header><div><span class="eyebrow">${esc(c.sport)}</span><h3>${esc(c.name)}</h3></div><span class="sp-state ${st.state}">${esc(state)}</span></header>
    <p class="sp-season">${esc(c.seasonNote)}</p>
    ${strip}
    ${best ? `<p class="sp-best">${best}</p>` : ""}
    ${allOther && !free ? `<p class="muted small">${esc(allOther.name || sportSvc(allOther.svc)?.name)} also shows every ${unit}; we haven't checked its price.</p>` : ""}
    <ul class="sp-where">${where}</ul>
    <details class="sp-src"><summary>Sources · checked ${esc(sportDate(c.checked))}</summary>
      ${c.est ? `<p class="small">These are last season's months: this season's dates aren't out yet.</p>` : ""}${c.caveats ? `<p class="small">${esc(c.caveats)}</p>` : ""}
      <ul>${src.map(u => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(host(u))}</a></li>`).join("")}</ul></details>
  </article>`;
}

// Spend: the months each followed sport needs a paid service, with the cost, next to the rotating pick.
function sportSpend() {
  if (!sportAnyone()) return "";
  if (!SPORT.data) { sportEnsure(); return ""; }
  const comps = sportFollowed(); if (!comps.length) return "";
  const months = sportNext12(), per = months.map(m => sportNeeds(m));
  const bySvc = new Map();
  per.forEach((r, i) => r.needs.forEach(x => {
    const k = x.id + "|" + x.comps.map(c => c.id).join(",");          // a new row when what it's for changes
    const s = bySvc.get(k) || {x, months: [], comps: x.comps.map(c => c.name), partial: x.comps.some(c => c.partial), max: 0};
    s.months.push(months[i]); s.max = Math.max(s.max, x.cost); bySvc.set(k, s);
  }));
  const rows = [...bySvc.values()].flatMap(s => sportRuns(s.months).map(r => ({s, r}))).sort((a, b) => a.r.from.localeCompare(b.r.from));
  const total = per.reduce((a, r) => a + r.total, 0);
  const haveAll = new Map(); per.forEach(r => r.have.forEach(h => { if (!haveAll.has(h.id)) haveAll.set(h.id, new Set()); h.comps.forEach(c => haveAll.get(h.id).add(c.name)); }));
  // Free in full whenever it's on, over the year.
  const freeAll = comps.filter(c => months.some(m => sportOn(c, m, GAME.today())) && months.every(m => !sportOn(c, m, GAME.today()) || per[months.indexOf(m)].free.some(f => f.id === c.id)));
  // A sport service someone pays for that the followed sport doesn't need every month: pause it in between.
  const pause = SPORT_HAS.filter(id => sportHave().has(id)).map(id => { const used = months.filter((m, i) => per[i].have.some(h => h.id === id));
    return {id, used, idle: 12 - used.length, off: months.filter(m => !used.includes(m)), price: SPORT.svc[id]?.addonTo ? SPORT.svc[id].from : sportPrice(id, new Set())}; }).filter(x => x.idle > 0 && x.price);
  const li = ({s, r}) => `<li style="--c:${esc(s.x.color || "var(--gold)")}"><span class="mo"><b>${esc(sportMonth(r.from, "short").slice(0, 3))}</b><small>${plural(r.n, "month")}</small></span>
    <span class="mi"><span class="sw"></span><span><b>${esc(s.x.label)}</b><small>${esc(sportSpan(r))}: for ${esc(listJoin(s.comps))}${s.partial ? " (the most games, not all)" : ""}</small></span></span><span class="mp">${money(s.max)}<small>/mo</small></span></li>`;
  return `<section class="row sp-spend" id="sportspend"><div class="rh"><div><span class="eyebrow gold">Sport you follow</span><h2>Sport, next 12 months</h2></div>
      <button class="textlink" type="button" data-act="sport">${icon("ball")}Where to watch</button></div>
    <p class="rsub">What ${esc(listJoin(comps.map(c => c.short)))} need${comps.length === 1 ? "s" : ""}, on top of the rotating pick above.${rows.length ? " Start a service the month its season starts and cancel after." : ""}</p>
    ${rows.length ? `<ol class="months">${rows.map(li).join("")}</ol>` : `<p class="panel">Nothing to pay for: ${per.some(r => r.have.length) ? "what you already have covers it" : "it's all free or out of season"} for the next 12 months.</p>`}
    ${haveAll.size ? `<p class="sp-freeline">${icon("check")}<span>Already covered by what you have: ${esc([...haveAll].map(([id, cs]) => `${sportSvc(id)?.name || id} for ${listJoin([...cs])}`).join("; "))}.</span></p>` : ""}
    ${freeAll.length ? `<p class="sp-freeline">${icon("check")}<span>Free whenever it's on: ${esc(listJoin(freeAll.map(c => `${c.short} (${sportSvc(sportFreeAll(c)?.svc || c.watch.find(w => w.free)?.svc)?.name || "free TV"})`)))}.</span></p>` : ""}
    ${pause.map(x => `<p class="sp-freeline">${icon("pause")}<span>You pay for ${esc(sportSvc(x.id)?.name)}, but your sport needs it ${x.used.length ? `only ${esc(sportRuns(x.used).map(sportSpan).join(" and "))}` : "in none of the next 12 months"}. Pausing it ${x.idle <= 3 ? `in ${esc(listJoin(x.off.map(m => sportMonth(m))))}` : `for the other ${x.idle} months`} saves about ${money(x.price * x.idle)}.</span></p>`).join("")}
    ${total ? `<div class="vs"><div><span>Sport over 12 months</span><b>${money(total)}</b></div><div><span>Months you'd pay for sport</span><b>${per.filter(r => r.total).length}</b></div></div>` : ""}
  </section>`;
}

// The ways in: Discover's tile, Spend's link, the profile sheet's buttons. From inside a sheet, Back returns to it.
document.addEventListener("click", e => {
  const b = e.target.closest('[data-act="sport"],[data-act="sportpick"]'); if (!b || !DATA) return;
  if (sheet.open && sheet.contains(b) && SPORT.view) { returnTo = SPORT.view; history.pushState({sheet: 1}, ""); }
  else if (!sheet.open) returnTo = null;
  (b.dataset.act === "sport" ? sportSheet : sportPicker)();
});

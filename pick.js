// Picking together on two phones: the deck, the link that carries it, and the matches.
// No screen of its own; the sheets are in app.js ("Pick together on two phones"). Tested in tests/pick.test.mjs.
//
// A link looks like  #pick=1.<seed>.<titles>.<first person's answers>.<first name>[.<second answers>[.<second name>]]
//   seed     base 36, names this pick so a reply finds its way back
//   titles   4 characters each (base64url, 24 bits: the TMDB id times 2, plus 1 for a series), in deck order
//   answers  one base-36 character for how many cards were answered, then a base-36 bit mask of the yeses
//   names    URI-encoded, dots escaped too; at most 20 characters
// Every part is checked on the way in; anything that doesn't fit makes the whole link invalid (null).
const PICK = (() => {
  const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const MAX_CARDS = 30, MAX_ID = 2 ** 23 - 1, MAX_LINK = 600;

  const codeOf = k => {
    const m = /^([ms])(\d{1,7})$/.exec(String(k)), id = m && Number(m[2]);
    if (!m || !id || id > MAX_ID) return null;
    const n = id * 2 + (m[1] === "s" ? 1 : 0);
    return B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + B64[(n >> 6) & 63] + B64[n & 63];
  };
  const keyOf = c => {
    if (!/^[A-Za-z0-9_-]{4}$/.test(c)) return null;
    const n = [...c].reduce((a, ch) => a * 64 + B64.indexOf(ch), 0), id = Math.floor(n / 2);
    return id ? (n % 2 ? "s" : "m") + id : null;
  };

  // Answers: votes is an array of true/false, in deck order, as far as the person got.
  const answersOut = votes => {
    const n = Math.min(votes.length, MAX_CARDS);
    let mask = 0;
    for (let i = 0; i < n; i++) if (votes[i]) mask += 2 ** i;
    return n.toString(36) + (mask ? mask.toString(36) : "");
  };
  const answersIn = (s, cards) => {
    if (!/^[0-9a-z]{1,7}$/.test(s || "")) return null;
    const n = parseInt(s[0], 36), mask = s.length > 1 ? parseInt(s.slice(1), 36) : 0;
    if (n > cards || mask >= 2 ** n) return null;
    return Array.from({length: n}, (_, i) => Math.floor(mask / 2 ** i) % 2 === 1);
  };

  // Names travel as text a person typed: keep letters, spaces and ordinary punctuation; drop control and
  // direction-changing characters; at most 20 characters.
  const cleanName = s => String(s ?? "").normalize("NFC").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "").replace(/\s+/g, " ").trim().slice(0, 20).trim();
  const nameOut = s => encodeURIComponent(cleanName(s)).replace(/\./g, "%2E");
  const nameIn = s => { if (!s) return ""; if (s.length > 200) return null; try { return cleanName(decodeURIComponent(s)); } catch (e) { return null; } };

  // pick = {seed, keys, a: [votes], an: name, b?: [votes], bn?: name}
  function encode(pick) {
    const codes = pick.keys.slice(0, MAX_CARDS).map(codeOf);
    if (!codes.length || codes.some(c => !c)) return null;
    const seed = Math.max(0, Math.floor(Number(pick.seed) || 0)).toString(36);
    const parts = ["1", seed, codes.join(""), answersOut(pick.a || []), nameOut(pick.an)];
    if (pick.b) parts.push(answersOut(pick.b), nameOut(pick.bn));
    while (parts.length > 5 && !parts[parts.length - 1]) parts.pop();     // a link mustn't end in a dot (messages drop it)
    return parts.join(".");
  }
  function decode(s) {
    s = String(s ?? "").trim().replace(/^#?pick=/, "");
    if (!s || s.length > MAX_LINK) return null;
    const f = s.split(".");
    if (f.length < 4 || f.length > 7 || f[0] !== "1") return null;
    if (!/^[0-9a-z]{1,8}$/.test(f[1])) return null;
    const codes = f[2].match(/.{4}/g) || [];
    if (!codes.length || codes.length > MAX_CARDS || codes.join("") !== f[2]) return null;
    const keys = codes.map(keyOf);
    if (keys.some(k => !k) || new Set(keys).size !== keys.length) return null;
    const a = answersIn(f[3], keys.length), an = nameIn(f[4]);
    if (!a || an === null) return null;
    const out = {seed: parseInt(f[1], 36), keys, a, an};
    if (f.length > 5) {
      const b = answersIn(f[5], keys.length), bn = nameIn(f[6]);
      if (!b || bn === null) return null;
      out.b = b; out.bn = bn;
    }
    return out;
  }

  // Small, seeded, the same on every phone.
  function rng(seed) {
    let a = (Number(seed) >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // pool: [{k, w, g (first genre, or -1), t ("m" or "s")}], any order. Returns up to n keys.
  // Best first, but no more than a third from one genre, at least a quarter of each kind when there's a mix,
  // then lightly shuffled by the seed so the strongest few are spread through the deck rather than all at the front.
  function buildDeck(pool, n = 20, seed = 1) {
    const items = pool.filter(x => x && codeOf(x.k)).sort((a, b) => b.w - a.w || (a.k < b.k ? -1 : 1));
    const seenK = new Set(), uniq = items.filter(x => !seenK.has(x.k) && seenK.add(x.k));
    n = Math.max(0, Math.min(n, MAX_CARDS, uniq.length));
    const cap = Math.max(2, Math.ceil(n / 3)), perG = new Map(), out = [], used = new Set();
    const kinds = new Set(uniq.map(x => x.t)), minEach = kinds.size > 1 ? Math.floor(n / 4) : 0;
    const take = x => { out.push(x); used.add(x.k); perG.set(x.g, (perG.get(x.g) || 0) + 1); };
    for (const kind of kinds) for (const x of uniq) {               // a few of each kind first
      if (out.filter(y => y.t === kind).length >= minEach) break;
      if (x.t === kind && !used.has(x.k) && (perG.get(x.g) || 0) < cap) take(x);
    }
    for (const x of uniq) if (out.length < n && !used.has(x.k) && (perG.get(x.g) || 0) < cap) take(x);
    for (const x of uniq) if (out.length < n && !used.has(x.k)) take(x);    // not enough variety: fill with the rest
    const r = rng(seed), rank = new Map(out.map((x, i) => [x.k, i]));
    out.sort((a, b) => b.w - a.w);
    const order = out.map((x, i) => ({k: x.k, s: i + r() * 7}));
    order.sort((a, b) => a.s - b.s || rank.get(a.k) - rank.get(b.k));
    return order.map(x => x.k);
  }

  // Positions in the deck both people said yes to, and ones only one of them did.
  const matches = (a, b) => a.map((v, i) => v && b[i] ? i : -1).filter(i => i >= 0);
  const halfYes = (a, b) => a.map((v, i) => i < b.length && !!v !== !!b[i] ? i : -1).filter(i => i >= 0);
  // Best match first: the higher score, then earlier in the deck (the deck is built best first).
  const rank = (idx, score) => [...idx].sort((x, y) => (score(y) ?? -1e9) - (score(x) ?? -1e9) || x - y);

  return {encode, decode, buildDeck, matches, halfYes, rank, codeOf, keyOf, answersOut, answersIn, cleanName, rng, MAX_CARDS};
})();
if (typeof module !== "undefined") module.exports = PICK;

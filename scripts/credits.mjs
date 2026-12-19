// Credits and season years for the per-title files in data/t/ (the title page's cast row and season list).
// Pure functions of a TMDB /movie or /tv response (with append_to_response=credits), so tests can feed a mock.
//   cast  top 10 names        cp  their profile photo paths (TMDB's "/abc.jpg", null when none), same order
//   by    director(s) or creators, up to 3      bp  their photo paths, same order
//   sy    series only: the year each season (1, 2, ...) first aired, null when not yet known
const path = p => typeof p === "string" && /^\/[A-Za-z0-9_-]+\.(jpg|jpeg|png)$/.test(p) ? p : null;

export function credits(d, movie) {
  const cast = (d.credits?.cast || []).filter(x => x?.name).slice(0, 10);
  const crew = movie ? (d.credits?.crew || []).filter(x => x?.job === "Director" && x.name) : (d.created_by || []).filter(x => x?.name);
  const by = [];
  for (const x of crew) if (!by.some(y => y.name === x.name)) by.push(x);       // a director can be listed twice
  const top = by.slice(0, 3);
  return {cast: cast.map(x => x.name), cp: cast.map(x => path(x.profile_path)), by: top.map(x => x.name), bp: top.map(x => path(x.profile_path))};
}

export function seasonYears(d) {
  const ss = (d.seasons || []).filter(x => x.season_number > 0).sort((a, b) => a.season_number - b.season_number);
  if (!ss.length) return null;
  const ys = ss.map(x => /^\d{4}-/.test(x.air_date || "") ? Number(x.air_date.slice(0, 4)) : null);
  return ys.some(Boolean) ? ys : null;
}

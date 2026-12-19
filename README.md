# Which one this month?

A small static site: what's on each Australian streaming service, matched to the genres you like, so a household can pick which one to pay for this month.

- `index.html`, `app.js`, `style.css`: the site (Discover, Search, My shows, Progress tabs; Quick rate deck).
- `game.js`: XP, levels, streaks, badges, monthly challenges and value per title, all derived from each profile's watch log.
- Original line: Profiles, lists and seen marks are stored in the visitor's browser only; "Send my picks" makes a #share= link that copies a profile to another phone.
- `services.json`: the paid and free services, their colours and prices (edit prices here).
- `scripts/fetch.mjs`: builds `data/catalogue.json` from TMDB. Needs `TMDB_API_KEY`.
- `.github/workflows/refresh.yml`: runs the fetch weekly and on demand.

This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability data comes from JustWatch.

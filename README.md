# Which one this month?

A small static site: what's on each Australian streaming service, matched to the genres you like, so a household can pick which one to pay for this month.

- `index.html`, `app.js`, `style.css`: the site (Discover, Search, My shows, Spend and Progress tabs; Quick rate deck).
- `lib.js`: logic with no screen of its own (CSV import, episodes, renewals, classifications), shared with the tests.
- `pick.js`: picking together on two phones: the deck and the short #pick= link that carries it and both people's answers.
- `rotation.js`: the rotation plan (which service each month, when to drop and rejoin the ones you pay for, and when a new season is worth joining for), shared with the tests and the weekly refresh.
- `tests/`: `node --test tests/*.test.mjs`; also run by `.github/workflows/test.yml` on every push.
- `game.js`: XP, levels, streaks, badges, monthly challenges, value per title and spend history, all derived from each profile's data.
- Profiles, lists, ratings, subscriptions and prices are stored in the visitor's browser only; "Send my picks" makes a #share= link that copies a profile to another phone.
- `services.json`: the paid and free services, their colours, monthly and yearly plan prices and free trials (edit prices here; the weekly refresh copies them into the catalogue).
- `deals.json`: current deals, each with an end date (expired ones hide themselves). Edited by hand.
- `scripts/fetch.mjs`: builds the data from TMDB. Needs `TMDB_API_KEY`.
  - `data/catalogue.json`: every title, its services, ratings, runtimes, AU classification, next-episode date and when it first appeared on each service.
  - `data/details.json`: per-title cache (series still airing are re-read weekly).
  - `data/t/NN.json`: full overview, tagline, cast, director or creators and trailer, loaded when a title is opened (NN = TMDB id % 100).
  - `data/all.json` (built by `scripts/index.mjs`): every title on every service plus well-known titles that aren't streaming, with a rent-or-buy flag; loaded when someone searches. It also fills in every service for catalogue titles.
  - `data/people.json` (built by `scripts/people.mjs`): cast, directors and creators for person search.
  - `data/seen.json`: first date each title was seen on each service; the first run is the baseline, so "Just added" fills in from the following week.
  - `data/collections.json`: film series (TMDB collections) in release order, with where each part streams; `scripts/index.mjs` refreshes the services. Logic in `collections.js` (shared by the app, the scripts and `tests/collections.test.mjs`). The app hides the feature until this file exists.
  - Test the scripts without a key against `scripts/mock-tmdb.mjs`, on a copy of the repo (instructions at the top of that file).
- `.github/workflows/refresh.yml`: runs the fetch weekly (Monday 2 am Perth) and on demand.

This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability data comes from JustWatch. IMDb ratings: information courtesy of IMDb (https://www.imdb.com), used with permission, from its non-commercial datasets.

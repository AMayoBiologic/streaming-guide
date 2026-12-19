# Review round 2, 19 December 2026

**Reviewers:** twelve, all on Opus. Each had one lens, and they are referred to by letter below.
- **Using the app in a browser:**
  - A: the partner's first week
  - B: the month-to-month rotation (with dates simulated)
  - C: couch use
  - D: search and the title page
  - E: visual design at six screen widths
- **Working from the code, the data or the web:**
  - F: accessibility
  - G: recommendation logic (node harness)
  - H: availability, checked against JustWatch AU
  - I: prices and deals
  - J: competitors
  - K: code bugs
  - L: performance (node harness)

**Helpers** then made the changes in three separate areas:
- data and refresh
- CSS and layout
- per-service links

I made the app changes and the integration.

## What they found, worst first, and what was done

### 1. The monthly rotation looped and stacked (B, G, C)

Problems:
- A cancelled service came straight back as this month's pick.
- On the 1st of the month it said to add a second service while last month's was still paid.
- Catalogue size outvoted the watchlist: five listed Apple TV shows still lost to Stan, with nothing listed there.

Done:
- The current pick lasts until its renewal date, and the plan starts from then.
- Services held in the last ~45 days are kept out of the plan, unless a show is returning or in progress.
- Scoring: 25 points for each watchlist title or show in progress, and 8×√ for the rest of the catalogue.
- About 40 titles are taken out per month, so a service can come back after a gap.
- The plan stops when nothing is worth paying for.
- A returning season counts in the month after it starts.
- "I've subscribed" asks about a free trial, can be undone, and offers "Tell Sam".

### 2. Services weren't treated as the household's everywhere (A, B, C, G)

Problems:
- My shows, the bell, Spend, the bill tile and setup still worked per person.
- The partner was never asked to send their picks back.

Done:
- All of those now use the household's services.
- Spend shows the household bill.
- Setup marks "Alex has it".
- Share links carry this month's pick, recent rotation history and subscription dates.
- Updates list changes to what the partner pays for, and confirm when imported.
- Start here asks the partner to "Send Alex your picks back".
- The profile sheet lists partners, with the date of their last update and Remove.

### 3. Keep or cancel and Spend contradicted each other (B, G)

Done:
- Keep or cancel checks whether the service would come straight back. If so, it says keep it.
- It gains a "How to cancel" link, which also says when you keep access until.
- Spend no longer judges subscriptions under 30 days old ("Added 13 Jan").
- Spend no longer suggests yearly plans for services you rotate.
- The yearly table calls a dearer tier an upgrade, not a saving.
- Switching to yearly restarts the year from today.
- Renewal dates are reset when you rejoin a service.

### 4. Episodes counted ones that hadn't aired (J, K)

Done:
- `epsOf` drops empty trailing seasons and stops at the next unaired episode (tested).
- A show you're up to date with reads "Caught up · S3 · 6 Jan".

### 5. Couch jobs were buried (C, D, E)

Done:
- Continue watching comes first: shows you can watch, with a one-tap "✓ S2 E4" button.
- Tonight comes second.
- Title page:
  - "Up to…" opens an episode picker.
  - "Mark S2 E4 watched".
  - Where to watch sorted with what the household has first, with "Open in Netflix" links where one is verified.
  - Long descriptions fold to four lines.
  - A visible Back button after More like this.
- Tonight:
  - an "Or carry on" card for a show in progress
  - the same picks while the app is open
  - Back returns to Tonight
  - says "I" or "we" correctly
  - Laugh means comedies first
  - no "Scare me" for series
  - "Start a series" instead of "New series"
  - the swipe game uses both people's tastes and is 8 cards long
- Hold menu: a next-episode button, and it stays open after "I've seen it" so you can rate.
- How was it?: goes through Undo, and no longer overwrites a partner's own entry.

### 6. Search failed on normal typing (D, K, L)

Done:
- "&" now matches "and", and spaces and punctuation don't matter: spiderman, walle, greys anatomy, kath and kim.
- Shorthand works: lotr, got, dr who.
- Ranking prefers fame, with exact names first, Australian versions and household services nudged up, and the popularity boost capped.
- Two- and three-letter searches match whole words, and get an answer card on an exact name ("Up").
- Did you mean handles swapped letters and follows your filters.
- Typing a person's full name shows their titles, and Enter opens the answer.
- Typing is about 20× faster, with name keys cached (L's patch, outputs checked identical).

### 7. Accessibility (F)

Done:
- Focus stays on the same control through every redraw, and returns to the opener when a sheet closes.
- Sheets are named after their heading.
- Undo comes first in the toast stack, lasts 10 seconds and pauses while focused.
- Star ratings announce the right state.
- The Together switch is named by its visible label.
- Search announcements match the screen.
- Import and Restore are real buttons.
- Cards say "Watched" and "On watchlist" to screen readers.
- Chips that remove a filter say so.

### 8. Layout (E)

Done by the CSS helper:
- No sheet scrolls sideways at any width.
- Touch targets are at least 44 px on touch screens.
- The title header is balanced, and the score chips sit on one line.
- The service name fits at 320 px.
- The tablet hero is shorter.
- Spend rows and the planner no longer clip.
- My shows has four tabs; Hidden is now a link under Watched.

### 9. Speed and data use (L)

Done:
- Data files have content-hashed addresses listed in `data/manifest.json`, so the service worker keeps them until they change. Before, every code deploy forced a 2.2 MB download.
- The Top 10's index-only titles ship in `top10.json`, so launch no longer downloads the full search index.
- Phones get the 780 px backdrop.
- A phone-sized poster wall on first run.
- Rows below the fold are skipped until scrolled to.
- One scorer per redraw, and the airing cache.

### 10. Robustness (K, H)

Done:
- The weekly refresh is all-or-nothing: it stops and keeps last week's data if any service falls below 80% of last week, and the index step is required.
- Perth dates.
- "Just added" and "Left" compare weekly runs only, and "left" needs two weekly misses in a row.
- Offline after an update falls back to the saved copy instead of a blank screen.
- A failed title download is retried.
- `#t=` and `#share=` links work in an open tab.
- Back closes a service page.

### 11. Data

Done:
- **Prices (I):** HBO Max's new prices; Binge's cheapest plan and Prime marked "with ads"; Crunchyroll's 7-day trial; 7plus and 9Now need a free account.
- **Deals:** the dead Vodafone/Hubbl deal removed; Optus rewritten; per-deal check dates; two new deals.
- **Episode lengths:** median runtime.
- **Origin country:** shown as an "Australian" label when names clash.
- **Cast:** 10 names.
- **Home and Away:** source updated.

### 12. Availability (H)

58 of 59 titles match JustWatch AU. The odd one out is Home and Away, which JustWatch lists nowhere; 7plus has it.

## Not done, and why

- Scheduling the services you already pay for into the rotation, e.g. "drop Stan now, back in June" (B #9). This needs a design decision.
- Swiping together across two phones with a link (J #8), and Netflix or TV Time history import (J #9).
- Timing a season to its finale (J #5): this needs per-season air dates in the refresh.
- Moving "Then in…" into the Why sheet (E #6), and a type-scale refactor (E #10).
- Rosehaven and Stateless as hand-checked iview titles (H): they need checking in the iview app first.

## Verification wave (6 Opus verifiers)

The verifiers re-walked the changes and found these. All are fixed in 5a8b97f.

**Partner and rotation (A):**
- Keep or cancel told you to keep the service you were rotating off.
- "I've switched" left the old service on the bill.
- Share links lacked renewal and trial dates.
- Switching from yearly back to monthly left the renewal a year away.
- The services grid tagged the wrong service as this month's pick.
- The calendar used the 1st of the month instead of the real switch date, with no cancel reminder.
- Trials counted in the bill.

**Couch and search (B):**
- The back button squeezed the title page.
- The "How to cancel" link made Discover scroll sideways.
- Undo on "How was it?" only covered one person.
- Enter opened the previous answer.
- An alias hid other films in a series.
- Films had no country, so Australian films weren't ranked first.
- No Back from "Or carry on".
- Swipe-game matches were recorded for one person only.

**Live site and caching (D):**
- The full index downloaded on every title page; now only when needed.
- Hashed files were rechecked on every load.
- Prime's price line now says "with ads".

**Logic (E):**
- Held services never came back during the plan.
- Returning seasons counted in one month only.
- Spend was a month out of step with Discover.
- The months label was wrong for two at a time.
- Episodes were counted by week between refreshes.
- Keep or cancel's "it'd be back" check was too broad.
- Family films unlocked anime.
- One household bill everywhere.
- Kids mode let some anime through.

**Bug hunt (F):**
- Unescaped partner id and name (code injection through a crafted link).
- Malformed share links broke the app.
- Tonight's place was lost on a mood change.
- History broke when opening a service page from a sheet.
- Searching "constructor" crashed.
- The sitcom length cap now applies only when TMDB has no episode length.
- "Up to…" showed without episode data.
- Closing a sheet now unwinds history once.

# 1. Product and tab design

> Owner decisions in [08-decisions.md](08-decisions.md) override anything below: family mode with an opt-in grown-up mode, cozy pastel look, English only.

**Lucky Little Day** is a small, playful daily app with three tabs at the top of the screen, after a "Lucky Little Day" welcome screen (Fourth round). People open it for a moment of delight and one small push forward. There are no accounts, no email and no AI calls in the public tabs. Everything a visitor does is stored on their own device.

> **Entertainment only.** Every screen with a fortune, globe answer or prediction must say so. The plan is a short line under each reveal ("Just for fun, not real advice") plus a fuller note on the About screen. Our own lists must never predict health, money, legal outcomes, relationships ending or death.

---

## 1.1 Who it is for and why they come back

| Need | How the app meets it | Why it brings people back without pressure |
|---|---|---|
| A tiny bit of fun | Shake or tap the Stardust Globe, crack a cookie | Surprise is fun. Each reveal differs, but it is a delight, not a slot machine: no points, coins or "spin again to win" |
| A bit of motivation | Daily tip on Micro Quests | It stays the same all day, so it feels like a "thought for today" and gives a natural reason to check in tomorrow |
| Getting small things done | Quick quests, a pasted to-do list, daily habits | Done and Skip have equal weight. Nothing scolds you, and a missed day costs nothing |

**Design rules (no pressure):**

1. **No streak counters that can break.** Research on streaks describes loss aversion: a broken long streak can make people quit ([Artikulera, "Streaks: Asset or Anxiety?"](https://artikulera.app/articles/streaks-in-language-learning/); [FineStreak, habit streak psychology](https://finestreak.com/blog/habit-streaks-psychology)). The best-known study of real-world habit formation found that **missing one opportunity did not materially affect habit formation** ([Lally et al., 2010, *European Journal of Social Psychology*](https://onlinelibrary.wiley.com/doi/abs/10.1002/ejsp.674); open copy: [ISPA repository](https://repositorio.ispa.pt/server/api/core/bitstreams/370f1dca-cc04-4d3d-a0f0-36d16109ec37/content); summary in [Gardner et al., *Br J Gen Pract* 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3505409/)). So we show gentle counts that never reset to zero, such as "You did this 4 of the last 7 days", or nothing at all.
2. **Skip is a first-class action.** A skipped item is treated as a choice, not a failure: soft styling, no red.
3. **No push notifications, no badges, no nagging.** The only reminder is one the user creates in their own Google Calendar.
4. **Small surprises.** Randomness is the fun (a new glitter swirl, a new cookie crack), but rewards are never tied to coming back, because that turns delight into obligation.
5. **Finish in under a minute.** Every tab should give its reward within a few taps.

---

## 1.1b App layout: the Lucky Little Day title

**Lucky Little Day** is the app's name and its main title. The top of the app is a **title header** with "Lucky Little Day" and a short tagline, and the three game tabs sit right below it: **Stardust Globe**, **Fortune Cookie** and **Micro Quests**. **Updated in the Fourth round:** the app opens on a full "Lucky Little Day" welcome screen (a slow sunrise, a greeting and three links), and the three tabs sit at the top under the title row. The welcome screen is **not a fourth tab**. An optional "Sign in with Google" entry sits in the header or Settings; it never blocks the tabs.

## 1.2 Tab 1: Stardust Globe

**Flow.** The user types a question, or just thinks of one (the text field is optional). They then shake the phone or tap the globe. Glitter swirls and settles, then the globe shows:
- a **short, playful answer** from our own original list, and
- **a piece of advice** from the Advice Slip API, or from our backup list if the API is down.

**Original look (must not copy the Magic 8 Ball).** The Magic 8 Ball is a Mattel trademark. Do **not** use a black ball, the number 8, a floating die or blue triangle, a "window" in a sphere, or any of its 20 stock answers ("It is certain", "Reply hazy, try again", "Outlook not so good", and so on). Our look is a **snow-globe-style glass dome on a little wooden or brass base, filled with drifting stardust**. The answer appears as a softly glowing line of text that forms as the dust settles.

**Answer list (we write it).**
- 60–100 answers in three moods (yes-ish, maybe-ish, not-now-ish) so results feel balanced.
- Each answer is under 60 characters, upbeat and in our voice. Examples of the *style*: "The stars are giggling: yes." / "Ask again after a snack." / "A tiny yes is tiptoeing toward you." / "The stardust says: not today, maybe Tuesday."
- Content rules: no health, money, legal, pregnancy or death predictions, and nothing that could read as pressure about a relationship.
- Do not repeat the same answer twice in a row (keep the last 5 in memory).

**Shake detection.** See [06-testing-and-accessibility.md](06-testing-and-accessibility.md) and [03-pwa-installability.md](03-pwa-installability.md). A visible on-screen **"Shake" button** is always present and plays the same shake animation and reveal as shaking the phone, because shaking is optional and required for nobody (WCAG 2.5.4).

**Privacy.** The question text never leaves the device. It is not sent to any API (Advice Slip gets no input from us) and **never stored**, not even on the device (owner decision). The field clears after each reveal.

---

## 1.3 Tab 2: Fortune Cookie

**Look (owner decision, third round).** The tab shows a recognisable, golden-toasted **fortune cookie** (the classic folded shape with two lobes and a centre fold), drawn in our own SVG and CSS with no image assets.

**Flow.** Tap or click the cookie (or press Enter or Space on it). It wobbles, cracks into two halves that fall apart with a few crumbs, and a paper slip slides out from between them.
- **Front of the slip:** a fortune from our original list.
- **Back of the slip** (the "Flip" button or a tap on the slip): a **fun fact** from the Useless Facts API (filtered, labelled "just for fun, not checked"), or our backup list, **and the lucky number** (1–99, for fun). ~~Lucky number on the front~~: moved to the back (owner, third round).
- **New cookie** puts a whole cookie back. Reduced motion: no wobble or break animation, just a cross-fade to the open halves with the slip showing.

**Write your own fortune.** A small composer (max ~140 characters) shows the user's text on a slip in the same style. **Share** uses the Web Share API (`navigator.share({ text, url })`), with a "Copy" fallback for browsers without it. Nothing goes to our server.
- Share text plus the app URL only. Do **not** put user-written text in a URL query string that our site renders, because that would let anyone show arbitrary text on our domain.
- If we later render a share image, draw it on a `<canvas>` and share it as a file only when `navigator.canShare({ files })` is true.

**Fortune list (we write it).** 150–250 fortunes in the warm, slightly cryptic classic style. Examples of the style: "A small kindness you forgot about is still traveling." / "Your next good idea is hiding in a boring moment." Same content rules as the globe.

**Cultural care.** The fortune cookie is an American creation with Japanese-American roots. Avoid "oriental" pastiche fonts, chopsticks or stereotyped imagery. Use a warm bakery and paper look instead.

### Keeping fun facts true and family-friendly

We sampled 40 live responses from `GET /api/v2/facts/random?language=en` on 2026-12-15. **Every one came from `djtech.net`, an old humor list**, and the problems were real:

| Problem | Live examples we received |
|---|---|
| Sexual or adult content | "'Venus observa' is the technical term for the 'missionary position.'"; "In medieval France, unfaithful wives were made to chase a chicken through town naked." |
| Known myths or likely false | "Ninety percent of all species that have become extinct have been birds."; "On a Canadian two dollar bill, the flag … is an American flag."; "It takes more calories to eat a piece of celery than the celery has in it." |
| Typos and garbled text | "…only 10% of the brain is used it not true…"; "Most Egyptians died by the time they were 30 about 300 years ago," |
| Odd, possibly dangerous | "Nutmeg is extremely poisonous if injected intravenously." |

**Recommended filter pipeline (used in the browser and in tests):**
1. **Shape check:** text is 20–220 characters, `language === "en"`, no URL, no unmatched quotes or backticks.
2. **Denylist of words and topics** (case-insensitive, whole-word): sexual terms, body parts, naked/nude, drugs, alcohol, poison, inject, kill, death/died/dead, suicide, murder, weapon, blood, war, slavery, religion, politics, race terms, profanity. Keep the list in `src/content/fact-denylist.json` so it can be reviewed.
3. **Denylist of known myths by fact `id`** (`src/content/fact-blocked-ids.json`). Grow it as reviewers flag items. IDs are stable (`permalink` returns the same fact).
4. **Label:** show "Fun fact (just for fun, not checked)" on every API fact. Show **"Fun fact ✓"** only on our backup facts, which a person has checked against a reliable source.
5. **Retry up to 2 times** if a fact is rejected, then use the backup list.

The backup list (60–100 facts) is written and checked by us, each with a source link stored in the JSON (not necessarily shown).

> **Decided:** filtered and labeled API facts, with checked backup facts as the fallback ([08-decisions.md](08-decisions.md)). The filter stays this strict in grown-up mode too.

---

## 1.4 Tab 3: Micro Quests

### Daily tip (same all day)
- Fetch one piece of advice from Advice Slip the first time the tab opens on a given **local** date, then store it under `tip:YYYY-MM-DD`. Every later open that day reads the stored value.
- Offline or API down on first open: pick from our backup list with a deterministic hash of the date (`hash("2026-12-15") % list.length`). Everyone offline that day gets the same tip, and it does not change on reload.
- Run the same family-friendly filter as for facts (Advice Slip has some dated slips, e.g. "Good advice is something a man gives when he is too old to set a bad example.").

### "Add to Google Calendar" daily reminder (plain link)
A plain link, with no Calendar API and no OAuth:

```
https://calendar.google.com/calendar/render?action=TEMPLATE
  &text=Lucky%20Little%20Day%20%E2%9C%A8
  &details=Open%20Lucky%20Little%20Day%3A%20https%3A%2F%2F<site>%2F%23quests
  &dates=20261216T090000/20261216T091000
  &ctz=<user IANA time zone>
  &recur=RRULE:FREQ%3DDAILY
```

- Use **local time without `Z`** plus `ctz=` set from `Intl.DateTimeFormat().resolvedOptions().timeZone`, so "9:00" means 9:00 where the user lives.
- Let the user pick the time (default 9:00) before building the link.
- `recur=RRULE:…` is widely used and documented by third parties ([UMich guide](https://teamdynamix.umich.edu/TDClient/210/DepressionCenter/KB/Article/13454/How-to-Create-Add-to-Calendar-Links), [Calen guide](https://www.calen.events/blog/add-to-calendar-link-guide)), but **Google does not officially document it**. Test it on a real account before launch. If it stops working, the link still creates a one-time event that the user can set to repeat.
- **No `.ics` download** (owner decision, final): the Google Calendar link is the only reminder option.

### Random quick quests
- Source: Bored API (via our Netlify Function, see [02-apis.md](02-apis.md)), **filtered to things that really take minutes**:
  - `duration === "minutes"`, `participants === 1`, `kidFriendly === true`, `price <= 0.1`
  - plus a **denylist of keys** for activities the API labels "minutes" that are not quick (from the live dataset on 2026-12-15: "Wash your car", "Mow your lawn", "Create and follow a savings plan", "Prepare a 72-hour kit", "Go to a nail salon", "Memorize the fifty states and their capitals", "Start a family tree", "Make homemade ice cream", "Learn how the internet works", "Read a formal research paper…", "Make a new friend", "Conquer one of your fears", "Go to the library…", "Patronize a local independent restaurant", "Buy a new house decoration", "Contribute code or a monetary donation…", "Configure two-factor authentication…", "Take your cat on a walk", "Fill out a basketball bracket").
- Of 181 unique activities, **91 pass the four field filters** and about 70 survive the denylist.
- **Time-box framing:** show each quest with a small "≈5 min" chip and, where it helps, a mini version ("Organize a cluttered drawer" becomes "Tidy one drawer for 5 minutes"). Store these rewrites in our own `quest-overrides.json` keyed by Bored `key`.
- Our own backup list: 60+ quests we write, each doable in 1–10 minutes, alone, free, safe for kids (e.g. "Drink a full glass of water", "Text someone a compliment", "Stretch your neck and shoulders for 2 minutes").

### Paste a to-do list
- A textarea where each non-empty line becomes a quest card.
- Strip leading bullets and checkboxes (`-`, `*`, `•`, `1.`, `1)`, `[ ]`, `[x]`), trim whitespace and collapse inner spaces.
- Limits: 120 characters per card (show the full text on expand) and 50 cards per paste. Remove exact duplicates.
- Render as **text only** (`textContent`, never `innerHTML`).

### Daily habits (reset each day)
- A short list (we suggest a **maximum of 7**) of habit names the user creates.
- Completion is stored per local date: `habits:log:YYYY-MM-DD → { habitId: "done" | "skipped" }`. "Reset" just means a new date key, so nothing has to run at midnight.
- When the app becomes visible again (`visibilitychange`), check whether the local date changed and re-render.
- Gentle stat (owner decision): "4 of the last 7 days", which never resets to zero. No streaks.

### Done and skip, saved on the device
- Every card has **Done** and **Skip**, each with an **Undo** toast for 5 seconds.
- Storage: `localStorage` is enough (data is small). Wrap it in a tiny versioned store (`{ v: 1, … }`) so later migrations are safe. Call `navigator.storage.persist()` once after the user's first saved item.
- Keep logs for 60 days and prune older ones.

---

## 1.5 Are the names already in use?

Checked on 2026-12-15 (web search plus a US App Store search through the iTunes Search API):

| Name | Findings | Risk |
|---|---|---|
| **Lucky Little Day** | **No app** with this name on the US App Store. The phrase is used as a **song or album title** by several artists in 2026 (e.g. oofforoom on [Spotify](https://open.spotify.com/track/3BaaqVvUGkhotMpfoiJD0W), Lucy's World on [Apple Music](https://music.apple.com/us/album/lucky-little-day-single/1895454956), plimate and naraewave on Amazon Music) and on a t-shirt template. | Low for a free web app, but not unique. Search for the web name and domain will be crowded by songs. |
| **Stardust Globe** | **No web results and no App Store app** with that name. Nearby: "STARDUST 3D: Galaxy Simulator" (different product). | Low. |

**Owner decision:** keep both names, with no trademark search for now ([08-decisions.md](08-decisions.md)).

**Not checked:** the trademark registers (USPTO TESS/EUIPO) and domain availability, because those services were not reachable from our research environment. Do a trademark knockout search before any commercial launch or app-store listing.

---

## Sources
- Lally, P. et al. (2010). *How are habits formed.* [Wiley](https://onlinelibrary.wiley.com/doi/abs/10.1002/ejsp.674) · [Open PDF](https://repositorio.ispa.pt/server/api/core/bitstreams/370f1dca-cc04-4d3d-a0f0-36d16109ec37/content)
- Gardner, B. et al. (2012). *Making health habitual.* [PMC3505409](https://pmc.ncbi.nlm.nih.gov/articles/PMC3505409/)
- Streak anxiety: [Artikulera](https://artikulera.app/articles/streaks-in-language-learning/), [FineStreak](https://finestreak.com/blog/habit-streaks-psychology)
- Live API sampling by the research agent, 2026-12-15 (details in [02-apis.md](02-apis.md))
- MDN, [Web Share API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Share_API)
- WCAG 2.2, [2.5.4 Motion Actuation](https://www.w3.org/WAI/WCAG22/Understanding/motion-actuation.html)

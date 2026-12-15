# Content review (Clover), Phase 1

**Verdict: ship after fixes.** Voice is warm, original and kind, with no pressure and no Magic 8 Ball stock answers. Nothing is a hard blocker for safety. One should-fix item needs a person before launch (facts are not source-verified), plus a few small wording fixes.

## Findings

| # | Severity | File / item | Problem | Replacement |
|---|---|---|---|---|
| 1 | should-fix | `src/content/facts-backup.json`, all 22 facts | `verifiedLive: false`, and there is no `checkedOn` date (house format needs `{id,text,sourceUrl,checkedOn}`). My fetches were blocked (hosts not allowed), so I could not open the sources either. The facts are all well known and I believe them true (see below). | A person opens each `sourceUrl`, then sets `verifiedLive: true` and `checkedOn`. The app correctly labels backup facts plain "Fun fact" (no checkmark) until then. |
| 2 | should-fix | `facts-backup.json` fact-0004 sourceUrl | The Monterey Bay Aquarium page is unconfirmed for the "hold paws" claim. | Use `https://seattleaquarium.org/animal/sea-otter` (it describes resting otters holding on so they don't drift apart). |
| 3 | should-fix | `fortunes-grownup.json` fortune-gu-0019 "The budget spreadsheet will balance, and so will you." | Money prediction, which the rules forbid. | "The spreadsheet will behave today, and so will you." |
| 4 | should-fix | `globe-answers.json` globe-0023 "Ask again after a snack." and globe-0057 "Not quite. Ask again when the kettle is on." | Too close to the Magic 8 Ball "Ask again later". Also in grown-up: globe-gu-0003 "Ask again after coffee number two." and globe-gu-0015 "Ask again after the meeting that should have been a message." | 0023: "Have a snack, then wonder again." 0057: "Not quite. Put the kettle on and think it over." gu-0003: "Maybe. Revisit after coffee number two." gu-0015: "Maybe. Revisit after the meeting that should have been a message." |
| 5 | should-fix | `how-it-works/index.html`, Micro Quests paragraph: "a link that simply opens Google Calendar" | House rule: avoid "simply". | "a link that opens Google Calendar with the tip filled in." |
| 6 | should-fix | `resources/index.html`: `<a href="https://mcp-api.netlify.app/">mcp-api.netlify.app</a>` | Unexplained link with no description, and not clearly part of this app. Confusing for a family audience. | Remove the line, or write "mcp-api.netlify.app: what it is and why we link it". |
| 7 | should-fix | `quests-backup.json` quest-0023 "Roll your shoulders back and fix your posture" | "Fix your posture" implies something is wrong with the body. | "Roll your shoulders back and let them drop" |
| 8 | nice-to-have | `advice-backup.json` advice-0027 "When it rains, look for the smell of it." | You cannot look for a smell. | "When it rains, notice the smell of it." |
| 9 | nice-to-have | `advice-backup.json` advice-0001 "Your future knees will cheer." | Hints at body and age. | "Take the stairs when you can. Your legs will thank you." |
| 10 | nice-to-have | `quests-backup.json` quest-0044 "Try a gentle one-minute wall sit" and quest-0033 "Stretch your legs and touch your toes, slowly" | Physical moves some people cannot do; the item says nothing about going at your own pace. | 0044: "Try a one-minute wall sit, as gentle as you like". 0033: "Stretch your legs, reaching as far as feels good". |
| 11 | nice-to-have | Mixed spelling: "favourite", "colours", "centimetres", "labelled", "organised" vs "Organize" (quest-0041) | App mixes UK and US spelling. | Pick one. Suggest US: favorite, colors, centimeters, labeled, organized. Files: fortunes.json (fortune-0037), quests-backup.json (0014, 0045), facts-backup.json (0003), how-it-works, resources. |
| 12 | nice-to-have | Near-duplicates: fortune-0012 "A small step today makes tomorrow feel lighter." vs fortune-0036 "A small brave thing today will feel big tomorrow."; quest-0016 "Refill your water bottle" vs quest-0001 "Drink a full glass of water"; quest-0027/0006 are fine | Same idea twice. | Fine to keep. If trimmed, change fortune-0036 to "A small brave thing today will make you smile tomorrow." |
| 13 | nice-to-have | List sizes are below the house targets: fortunes 64 (target 150-250), advice 30 (60-100), quests 45 (60+), grown-up fortunes 20 (60-100), grown-up globe 15 (30-50). Globe 62 is fine. | Repeats will show up sooner. `pickFresh` softens it. | Confirm the owner accepts smaller Phase 1 lists, or add more in a follow-up. I did not add lines in this review-only pass. |
| 14 | nice-to-have | `quests-backup.json` quest-0015 "Doodle something for three minutes" has `minutes: 5`; quest-0021 and others show estimates that differ from the text | The "About N min" label can disagree with the text. | Set quest-0015 `minutes` to 3. |

## Checked and fine
- No Magic 8 Ball names or stock answers. The "Ask again" family is the closest (item 4).
- Default lists are child-safe: no romance, violence, drugs, alcohol, health, money or exam predictions. Grown-up lists are cheeky and not explicit apart from item 3. gu-0010/gu-0011 (light romance) are acceptable for opt-in.
- No pressure or guilt. Skipping is kind everywhere ("Skipping counts as kindness to yourself", "Quest skipped. That's fine.", "No streaks").
- No typos found in the lists or the HTML. Length limits met (globe 60, fortunes 120, quests 80).
- "For entertainment only" appears on the globe (`.disclaimer`), on the slip front (`.slip-note`) and on how-it-works. Shared text also says "(just for fun)".
- API facts carry "Fun fact (just for fun, not checked)" (`NOT_CHECKED_LABEL`).
- Plain, literal microcopy for instructions and privacy ("never saved or sent").

## Facts
All 22 are timeless and plausible. I believe them true from general knowledge; the fetch tool could not reach the source hosts, so only the lightning and otter ones were checked against search results.

- Verified (search): fact-0010 lightning heating air to about five times the Sun's surface temperature (NWS wording, https://weather.gov/safety/lightning-temperature and https://www.aip.org/inside-science/how-hot-is-lightning). fact-0004 otters holding paws to avoid drifting (https://seattleaquarium.org/animal/sea-otter).
- Believed correct, needs a person to open the source: 0001 honey, 0002 Venus day longer than year (about 243 vs 225 Earth days), 0003 Eiffel Tower summer growth (up to roughly 15 cm), 0005 wombat cubes, 0006 hummingbirds backwards, 0007 Jupiter day about 10 hours, 0008 sunlight about 8 minutes, 0009 penguins (the Galapagos penguin touches the equator, so "almost entirely" is right), 0011 Olympus Mons, 0012 Pacific, 0013 Triton retrograde, 0014 giraffe seven neck bones, 0015 waggle dance, 0016 octopus three hearts, 0017 flamboyance, 0018 Saturn rings, 0019 butterflies taste with feet, 0020 Moon footprints, 0021 Mars iron oxide, 0022 koala fingerprints.
- Facts to remove: none. No myths found.

## Handoff
Done: reviewed all lists, grown-up lists, `index.html`, `how-it-works/index.html`, `resources/index.html`, `src/tabs/*.ts`; wrote this file only.
Checks: manual read against rules; WebSearch for two facts; WebFetch failed (source hosts not in the session's allowed domains: weather.gov, nasa.gov, smithsonianmag.com, montereybayaquarium.org, toureiffel.paris).
Needs: content-writer (or the orchestrator) -> apply items 1-8 and 14 in a normal edit pass; a person -> open the 22 fact sources and fill `checkedOn`; qa-engineer -> re-run the content check and schema test afterwards.
Risks/open questions: owner to confirm smaller list sizes (item 13) and US vs UK spelling (item 11).

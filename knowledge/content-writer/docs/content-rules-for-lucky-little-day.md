# Content rules for Lucky Little Day (project sources)

- **Sources:** [docs/08-decisions.md](../../../docs/08-decisions.md), [docs/01-product-and-tabs.md](../../../docs/01-product-and-tabs.md), [docs/02-apis.md](../../../docs/02-apis.md); live API samples taken 2026-12-15
- **Retrieved:** 2026-12-15

## Never use (Magic 8 Ball, Mattel trademark)
The 20 classic answers must never appear, even reworded: "It is certain", "It is decidedly so", "Without a doubt", "Yes definitely", "You may rely on it", "As I see it, yes", "Most likely", "Outlook good", "Yes", "Signs point to yes", "Reply hazy, try again", "Ask again later", "Better not tell you now", "Cannot predict now", "Concentrate and ask again", "Don't count on it", "My reply is no", "My sources say no", "Outlook not so good", "Very doubtful". (A bare "Yes" inside our own longer line is fine; the stock phrases are not.)

## Always
- Entertainment only: no predictions about health, illness, pregnancy, death, money or winnings, legal outcomes, exams, or relationships ending.
- No pressure: no "you must", "or else", "don't miss", "hurry".
- Default lists: safe for children. Grown-up lists (opt-in only): cheeky about work, dating and adult life; never explicit, crude, hateful, or about drugs, alcohol abuse or self-harm.
- English only. No emoji-only lines or ASCII art (screen readers).

## Sizes and lengths
| List | Size | Max length |
|---|---|---|
| Globe answers (moods yes / maybe / notNow) | 60–100 | 60 chars |
| Fortunes | 150–250 | 120 chars |
| Advice backup | 60–100 | 120 chars |
| Quests backup | 60+ | 80 chars |
| Grown-up fortunes / answers | 60–100 / 30–50 | as above |

## Facts
Every backup fact: `{ id, text, sourceUrl, checkedOn }`, checked against a reliable source. The live API returned myths and adult content (see `docs/02-apis.md`), so backup facts must be better than the API, not copies of it.

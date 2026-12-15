# Knowledge: frontend-engineer

Read every file here before answering, and prefer it over memory.

- `docs/web-share-and-storage.md`: MDN on `navigator.share()`, `localStorage` and `storage.persist()`, plus our storage rules
- `docs/text-live-regions-and-dates.md`: MDN on `textContent`, ARIA live regions, IANA time zones; the plain Google Calendar link
- `examples/01-local-date-habits.ts`: local-date keys, midnight rollover, undo, "4 of the last 7 days" stats, 60-day pruning
- `examples/02-todo-parser.ts`: pasted to-do list → quest cards (bullets, checkboxes, duplicates, limits)
- `examples/03-calendar-link-and-share.ts`: calendar link builder and share-with-copy-fallback

Run (all checked 2026-12-15, all pass):
- `TZ=America/Los_Angeles node knowledge/frontend-engineer/examples/01-local-date-habits.ts`
- `node knowledge/frontend-engineer/examples/02-todo-parser.ts`
- `node knowledge/frontend-engineer/examples/03-calendar-link-and-share.ts`

# Worked example 3: routing handoffs between experts

Experts never call each other. They end with a handoff note, and the orchestrator decides who runs next. Here is one realistic round from Wave 2 of `01-wave-plan.json`.

## Handoff notes received (Wave 2 ran four experts in parallel)

**free-api-integrator**
```
Done: src/lib/api/adviceslip.ts (timeout 4 s, id/slip_id, HTTP-200 error, backup), tests/unit/adviceslip.test.ts
Checks: npm test → 14 passed
Needs: netlify-engineer → none (no new hosts: api.adviceslip.com already in connect-src)
Risks/open questions: advice "Good advice is something a man gives…" passes the filter; content-writer may want it on a blocklist
```

**pwa-mobile-engineer**
```
Done: src/lib/shake/detector.ts (vector-change jolts, 3 in 800 ms, 1.5 s cooldown), tests
Checks: npm test → 9 passed (includes back-and-forth shake)
Needs: ux-designer-apple-hig → confirm the label for the shake on/off setting
Risks/open questions: none
```

**ui-designer-apple-liquid-glass**
```
Done: tokens.css, glass.css, globe.css
Checks: contrast script → all ≥ 4.5:1; glass fallback check passed
Needs: frontend-engineer → use .glass only on the tab bar and slip; hook names reveal:start / reveal:end
Risks/open questions: none
```

**frontend-engineer**
```
Done: index.html, src/app/main.ts, src/lib/storage/store.ts
Checks: npm test → 22 passed; npm run build OK
Needs: none
Risks/open questions: settings sheet not built yet (Wave 3+)
```

## What the orchestrator does next
1. **Collect "Needs"** and fold them into the next briefs (don't start a new agent just to relay a one-liner):
   - Ask `ux-designer-apple-hig` (small, quick) for the shake-setting label → **run now**, alone, since Wave 3 depends on it.
   - Add "consider blocking the dated advice slip" to `content-writer`'s next brief (not blocking anything).
   - Pass Sable's hook names into `frontend-engineer`'s Wave 3 brief.
2. **Start Wave 3 in one message** (two parallel Agent calls): `frontend-engineer` (Globe tab, with Sable's hooks, Wren's label and the advice client) and `pwa-mobile-engineer` (manifest, SW, iOS hint). Their files don't overlap.
3. **Record** any decision in `docs/08-decisions.md` (none needed this round).
4. **Escalate to the owner only** if a note raises money, security, privacy or a big visible change. Nothing here does.

## Anti-patterns this avoids
- An expert starting another expert directly (lost context, possible file clashes).
- Running Wave 3 before the label question is answered (rework).
- Relaying every note verbatim instead of turning it into a clear brief.

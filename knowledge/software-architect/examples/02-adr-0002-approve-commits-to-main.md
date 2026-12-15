# ADR-0002: Agent Console approvals commit straight to `main`

**Status:** Accepted (2026-12-15). Supersedes the earlier preview-first design (branch + PR + Promote).

## Context
The admin-only Agent Console lets agents propose file changes. The owner first chose a preview-first flow (an `agent/*` branch, a pull request, a Netlify Deploy Preview, then a second "Promote" click), then decided in the second round that **Approve commits straight to `main`**. Netlify deploys every commit to `main` to production and keeps old deploys for instant rollback. The GitHub token is a fine-grained personal access token for this one repository with Contents read/write and no Workflows permission. GitHub's Git Data API can create one commit containing several files and update a ref with `force: false`, which fails if `main` moved. Netlify Blobs supports conditional writes (`onlyIfMatch`) for atomic status changes.

## Decision
We will make Approve create exactly one commit on `main` per proposal, through the Git Data API (ref → base tree → new tree with `base_tree` → commit → `PATCH refs/heads/main` with `force: false`). Before committing we will re-check admin auth with `getUser()`, re-validate the path allow-list, check that `main` still points at the proposal's base commit, and move the proposal from `pending` to `committing` with a Blobs `onlyIfMatch` write so a double click commits once. The console will show a confirmation dialog listing the files and the risk badge, and will require an "I checked the diff" tick for UI-code changes. Every approval is written to an audit log.

## Consequences
- One click puts a change in production, so review quality rests on the confirmation dialog, the allow-list and the human. The security engineer reviews this flow before the console is switched on.
- No Deploy Preview for agent changes: a broken change is fixed by Netlify rollback, then a new proposal.
- The token no longer needs the Pull requests permission (smaller blast radius).
- `main` must not require pull requests for this token. If branch protection is ever added, this ADR must be revisited.
- Concurrent work on `main` makes stale proposals fail cleanly (409/422), never silently overwrite.
- Related: `docs/05-agent-console.md`, `knowledge/agent-console-engineer/examples/03-atomic-commit-to-main.ts`, `knowledge/netlify-engineer/examples/03-idempotent-job-with-blobs.ts`.

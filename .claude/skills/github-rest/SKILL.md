---
name: github-rest
description: "How an approved Agent Console proposal becomes one commit straight to main through the GitHub REST API with a fine-grained token. Use when writing or reviewing GitHub code or token settings."
user-invocable: false
---

# GitHub REST for approved commits (S26)

Roster skill S26 in `docs/expert-roster.md`. Used by: **agent-console-engineer** (lead), security-engineer, netlify-engineer.

**Owner decision: Approve commits straight to `main`** (no preview branch, no PR). Netlify deploys it at once.
1. `GET /repos/{o}/{r}/git/ref/heads/main` → head SHA; check it equals the proposal's base SHA (otherwise re-diff; conflicts → mark the proposal "conflict").
2. `GET /repos/{o}/{r}/git/commits/{sha}` → base tree.
3. `POST /git/blobs` per file (UTF-8 content).
4. `POST /git/trees` with `base_tree` and the new blobs.
5. `POST /git/commits` (message `agent(<name>): <title>` + `Proposal-Id: <id>` trailer).
6. `PATCH /git/refs/heads/main` with `force: false`.
- Headers: `Authorization: Bearer $GITHUB_TOKEN`, `Accept: application/vnd.github+json`, `X-GitHub-Api-Version` (pin the tested version, e.g. `2026-03-10`).
- **Token:** fine-grained PAT, **this repo only**, **Contents: Read and write**, Metadata: Read, **no Workflows**, expiry ≤ 90 days. `main` must not require PRs for this flow.
- Exactly one commit per approval; atomic status change `pending → committing → committed`; audit log entry with the SHA.

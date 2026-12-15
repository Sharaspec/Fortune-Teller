# OWASP Secrets Management Cheat Sheet

- **Source:** <https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html>
- **Retrieved:** 2026-12-15

## Points we apply (quoted, with our application)
- **2.3 Access Control:** "Enforce the principle of least privilege across all secrets infrastructure. Limit human and machine access using fine-grained, path-based access control policies scoped strictly to the specific secrets and operations required." → `ANTHROPIC_API_KEY` and `GITHUB_TOKEN` are Netlify env vars read only by the console functions. **Free-plan gap:** scopes are a Pro feature, so the vars are also present during builds; the compensating control is a post-build secret scan of `dist/` (example 02).
- **2.7 Secret Lifecycle, Creation:** "Generate secrets using the operating system or runtime platform's cryptographically secure random number generator (CSPRNG) … `crypto.getRandomValues()` in Web Crypto." → `JOB_SIGNING_SECRET` (HMAC for background jobs) comes from a CSPRNG, e.g. `openssl rand -hex 32`.
- **2.7, Distribution:** deliver secrets "through platform injection mechanisms" and avoid passing them around by hand. → Netlify injects env vars at runtime; never paste them into code, docs, chat or commits.
- **6.3 Ensure limitations are in place:** "Secrets should never be retrievable by everyone and everything." → No `VITE_`-prefixed secrets (the bundler would inline them into public JS).
- **6.4 Security Event Monitoring:** "Continually monitor who/what … accesses the secret." → the console's audit log in Blobs records every Approve and commit SHA; review it weekly.
- **8.1 General detection approaches:** "Consider enabling secrets detection at the developer level to avoid checking secrets into code before commit/PR … via pre-commit hook." and "Consider having more than one detection utility." → run our secret scan (example 02) in CI and on every proposal before storing it; GitHub secret scanning is a second utility.
- **Section 9, Incident Response:** if a key leaks, revoke it first, then rotate and redeploy, then investigate.

## Our secret inventory
| Secret | Where | Rotation |
|---|---|---|
| `ANTHROPIC_API_KEY` | Netlify env (UI), flagged secret; Functions scope needs Pro | On suspicion; dedicated workspace with a spend limit |
| `GITHUB_TOKEN` (fine-grained PAT) | Netlify env (UI), flagged secret | Expiry ≤ 90 days |
| `JOB_SIGNING_SECRET` | Netlify env (UI), flagged secret | Yearly or on suspicion |
| Supabase **secret** key | Not used at all | n/a |

# Environment variables, scopes and secrets (and what the Free plan allows)

- **Sources:**
  - <https://docs.netlify.com/build/environment-variables/overview/>
  - <https://docs.netlify.com/build/environment-variables/secrets-controller/>
- **Retrieved:** 2026-12-15

## Basics (quoted)
- "We recommend using the Netlify UI, CLI, or API, where possible, to avoid storing sensitive values in your repository."
- Variables set in `netlify.toml` are **not** available to Functions ("Available to Functions …" is ✓ only for UI/CLI/API). So **secrets must be set in the UI/CLI/API**, never in `netlify.toml`.
- "Environment variables set in `netlify.toml` override environment variables set with the same key name using the Netlify UI, CLI, and API."
- Keys: "alphanumeric characters and underscores, and the first character must be a letter"; "Keys can contain up to 255 characters, and values can contain up to 5,000 characters."
- "All environment variable changes made in the Netlify UI, CLI, and API are captured in the team audit log."

## Scopes: a Pro/Enterprise feature ⚠️
Quoted: "**Scopes** — This feature is available on Pro and Enterprise plans. By default, environment variables apply to all scopes." Scopes are Builds, Functions, Runtime and Post processing. The Functions scope is described as the way "to securely provide sensitive values for your functions to use while they run – values such as API keys and tokens."

**Finding for Lucky Little Day (owner chose the Free plan):** on Free we **cannot** restrict `ANTHROPIC_API_KEY` and `GITHUB_TOKEN` to the Functions scope. They are also present **during builds**. Compensating controls:
1. Front-end code never reads `process.env`; Vite only exposes variables prefixed `VITE_`, and **no secret ever gets that prefix**.
2. Build scripts never print or write env values (no `env` dumps, no `console.log(process.env)`).
3. After `vite build`, run a secret scan of `dist/` and fail the build on any hit (see `knowledge/security-engineer/examples/02-secret-scan.ts`).
4. Flag the variables as **"Contains secret values"** (Secrets Controller). This turns on Netlify's secret scanning of the build output for those exact values. Check in the UI whether the flag is offered on the Free plan; the docs say secret values "must be set to explicit deploy contexts and scopes", which may need Pro.
5. Upgrading to Pro later allows Functions-only scope. Record that as a possible owner decision.

## Secrets Controller (quoted)
- "Secret values are write-only. After setting a value … you will no longer have access to a human-readable version of the value."
- "Only code running on Netlify's systems can read the original, unmasked values."
- Secret scanning: "scans your repository code and build output files for the existence of secret values. If the scanning process finds secret values, it fails the build." It checks "plaintext", "base64-encoded" and "URI-encoded" forms.
- "Smart detection" (finds secrets you didn't flag) "is available on Personal, Pro, and Enterprise plans", so **not on Free**. That's another reason to run our own scan.

## Deploy contexts (quoted)
Values can differ per context: `Production`, `Deploy Previews`, `Branch deploys`, `Preview server`, `Local development`. → Use a separate, low-budget Anthropic key for Deploy Previews, or none at all (console off in previews).

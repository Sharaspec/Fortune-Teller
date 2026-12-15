# Platform building blocks: Netlify Functions, Blobs, Supabase Auth

- **Sources:**
  - Netlify, [Functions overview](https://docs.netlify.com/build/functions/overview/), [Configuration](https://docs.netlify.com/build/functions/configuration/), [Background Functions](https://docs.netlify.com/build/functions/background-functions/), [Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/), [Environment variables](https://docs.netlify.com/build/environment-variables/overview/)
  - Supabase, [`auth.getClaims()`](https://supabase.com/docs/reference/javascript/auth-getclaims) and [Server-side advanced guide](https://supabase.com/docs/guides/auth/server-side/advanced-guide)
- **Retrieved:** 2026-12-15

## Netlify Functions (quoted)
- "A function is a file in your project that contains server-side code for responding to an event … Netlify hands your code the event payload, runs it in an ephemeral runtime environment."
- "Functions deployed from Netlify are immutable. This means that an update to a function on your production branch won't change the version that was deployed in a branch deploy, or in a Deploy Preview."
- Limits: synchronous **60 s**, streaming **60 s / 20 MB**, background **15 min** (202, 256 KB payload, retried after 1 and 2 min), buffered payload **6 MB**.
- Background functions "are available on Credit-based plans, including Free".

## Netlify Blobs (quoted)
- Eventual consistency by default: "Updates and deletions are guaranteed to be propagated to all edge locations within 60 seconds"; strong consistency per store or per read.
- Conditional writes: `onlyIfMatch` (ETag) and `onlyIfNew`, which we use for atomic status changes.

## Environment variables (quoted)
- "**Scopes** — This feature is available on Pro and Enterprise plans." → On our Free plan secrets are visible to builds too; compensate with no `VITE_` secrets and a post-build secret scan (see `docs/08-decisions.md` findings).

## Supabase Auth (quoted from the Supabase docs search, 2026-12-15)
- `getClaims()`: "Extracts the JWT claims present in the access token by first verifying the JWT against the server's JSON Web Key Set endpoint `/.well-known/jwks.json` which is often cached … Prefer this method over GoTrueClient.getUser which always sends a request to the Auth server for each JWT."
- Caveat: "The `getClaims()` method only checks local JWT validation (signature and expiration), but it doesn't verify with the auth server whether the session is still valid or if the user has logged out server-side." → **Approve also calls `getUser()`.**
- Keys: "The older `anon` and `service_role` keys will work until the end of 2026 but we strongly encourage switching to … publishable (`sb_publishable_xxx`) and secret (`sb_secret_xxx`) keys now."

## Our architecture in one picture
```
Browser PWA (3 tabs, localStorage) ─► Advice Slip, Useless Facts (direct, CORS *)
        └─► /api/quests (Function + Blobs + CDN cache) ─► Bored API (~1/day)
/agents (admin) ─► /api/agents/* Functions ─► Claude API, GitHub REST (commit to main), Blobs
                                  └── Supabase JWT check (later step)
```

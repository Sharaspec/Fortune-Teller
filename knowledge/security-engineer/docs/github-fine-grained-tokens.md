# GitHub fine-grained personal access tokens

- **Sources:**
  - <https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens>
  - <https://docs.github.com/en/rest/repos/contents> and <https://docs.github.com/en/rest/git/refs> (permission per endpoint)
- **Retrieved:** 2026-12-15

## Why fine-grained (quoted)
"If you can use a fine-grained personal access token for your scenario, you'll benefit from these improvements:
- Each token is limited to access resources owned by a single user or organization.
- Each token can be further limited to only access specific repositories for that user or organization.
- Each token is granted specific, fine-grained permissions, which offer more control than the scopes granted to personal access tokens (classic)."

"Personal access tokens are like passwords, and they share the same inherent security risks."

## Creating one (steps quoted, abridged)
- Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
- "Under **Expiration**, select an expiration for the token. Infinite lifetimes are allowed but may be blocked by a maximum lifetime policy." → **We use ≤ 90 days.**
- "Under **Repository access**, select which repositories you want the token to access. You should choose the minimal repository access that meets your needs." → **Only select repositories → this one repo.**
- "Under **Permissions** … You should choose the minimal permissions necessary for your needs. The REST API reference document for each endpoint states … what permissions are required."
- "There is a limit of 50 fine-grained personal access tokens you can create."

## Permissions our endpoints need (from each endpoint's "Fine-grained access tokens" section)
| Endpoint | Permission |
|---|---|
| Get repository content | Contents (read) |
| Create or update file contents | Contents (write); **+ Workflows (write) for `.github/workflows`** |
| Create a commit / Get a commit object | Contents (write) / Contents (read) |
| Update a reference | Contents (write); + Workflows (write) when the change touches workflows |

**Our token:** Contents **Read and write** + Metadata **Read** (always included). **No Workflows**, so even a bug in our allow-list cannot change CI workflows, because GitHub itself rejects it.

## Handling
Stored only in Netlify env (`GITHUB_TOKEN`, set in the UI, flagged secret; on the Free plan it can't be limited to the Functions scope, see `knowledge/netlify-engineer/docs/environment-variables-and-secrets.md`). Rotate before expiry. Revoke immediately if it ever appears in a log, commit or chat.

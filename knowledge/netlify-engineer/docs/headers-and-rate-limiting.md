# Custom headers and rate limiting

- **Sources:**
  - <https://docs.netlify.com/manage/routing/headers/>
  - <https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting/>
- **Retrieved:** 2026-12-15

## Headers (quoted)
- Two ways: "Save a plain text file called `_headers` to the publish directory" or "Add one or more `headers` tables to your Netlify configuration file."
- `_headers` syntax: paths, then indented headers; "Any line beginning with `#` will be ignored as a comment. Header field names are case insensitive."
  ```
  /*
    X-Frame-Options: DENY
  ```
- `netlify.toml` syntax:
  ```toml
  [[headers]]
    for = "/*"
    [headers.values]
      X-Frame-Options = "DENY"
  ```
- **Limitation (important):** "Custom headers apply only to files Netlify serves from our own backing store. If you are proxying content … or dealing with a URL handled by a function … custom headers won't be applied to that content. In those cases … the function should return any required headers instead." → **Our functions must set their own `Cache-Control`, `Content-Type` and security headers.**
- Headers you can't set: `Accept-Ranges`, `Age`, `Allow`, `Alt-Svc`, `Connection`, `Content-Encoding`, `Content-Length`, `Content-Range`, `Date`, `Location` (use redirects), `Server`, `Set-Cookie` (may be overridden), `Trailer`, `Transfer-Encoding`, `Upgrade`.
- Wildcards: "Wildcards (`*`) can be used at any place inside of a path segment"; "Placeholders (`:placeholders`) can only be used at the start of a path segment."
- Headers "are global for all builds and cannot be scoped for specific branches or deploy contexts" without a build-time copy workaround.

## Rate limiting (quoted)
- "Basic functionality is available on all plans. Full functionality is available on Enterprise plans with High-Performance Edge." → works on our Free plan.
- Function example: `rateLimit: { windowLimit: 100, windowSize: 60, aggregateBy: ["ip", "domain"] }`; the window is "in seconds. Maximum is 180."; `action: "rewrite", to: "/custom_rate_limit.html"` rewrites instead of returning 429.
- "rate limits for functions cannot be defined in the `netlify.toml` configuration file."
- Limits: "100 rules maximum per ruleset. A maximum of 2 rate limiting rulesets can be set per project."

## Our settings
| Function | Limit |
|---|---|
| `/api/quests` | 60 / 60 s per IP |
| `/api/agents` (list) | 30 / 60 s per IP |
| `/api/agents/chat` | 20 / 60 s per IP |
| `/api/agents/jobs` | 5 / 60 s per IP |
| `/api/agents/proposals/*/approve` | 10 / 60 s per IP |

Runnable config check: [../examples/02-check-headers-and-toml.py](../examples/02-check-headers-and-toml.py).

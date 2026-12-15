# OWASP Content Security Policy Cheat Sheet

- **Source:** <https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html>
- **Retrieved:** 2026-12-15

## Key points (quoted)
- **Defense in depth:** "A strong CSP provides an effective **second layer** of protection against various types of vulnerabilities, especially XSS … CSP **should not** be relied upon as the" only defense. → We still render all text with `textContent`.
- **Framing:** "Historically the `X-Frame-Options` header has been used for this, but it has been obsoleted by the `frame-ancestors` CSP directive."
- **Meta tag limits:** with `<meta http-equiv="Content-Security-Policy">` "you will not be able to use framing protections, sandboxing, or a CSP violation logging endpoint." → Send CSP as an **HTTP header** from Netlify (`_headers` / `netlify.toml`), not a meta tag.
- **Report-Only:** "Using the `Content-Security-Policy-Report-Only`, you can deliver a CSP that doesn't get enforced … often used as a precursor to utilizing CSP in blocking mode." → Use it on a Deploy Preview before tightening a policy.
- "**DO NOT** use `X-Content-Security-Policy` or `X-WebKit-CSP`."
- **Basic non-strict policy:** `default-src 'self'; frame-ancestors 'self'; form-action 'self';` and the tighter form: `default-src 'none'; script-src 'self'; connect-src 'self'; img-src 'self'; style-src 'self'; frame-ancestors 'self'; form-action 'self';`

## Our policy (from docs/04-architecture.md), checked against the sheet
```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:; connect-src 'self' https://api.adviceslip.com https://uselessfacts.jsph.pl
  https://<project>.supabase.co; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
```
- No inline scripts and no `unsafe-eval` ✔ (matches "Restricting Inline Scripts" / "Restricting Unsafe JavaScript").
- `frame-ancestors 'none'` ✔ (stricter than the sheet's `'self'`; nothing should frame us).
- `style-src 'unsafe-inline'` is a known relaxation for CSS custom properties set from JS; remove it if the build doesn't need it.
- `connect-src` lists only the hosts the browser really calls. The Bored API is not listed because the browser never calls it.

A browser test proving the policy blocks an injected inline script: [../examples/03-csp-blocks-inline-script.ts](../examples/03-csp-blocks-inline-script.ts).

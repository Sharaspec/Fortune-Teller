---
name: google-sign-in
description: "Continue with Google through Supabase Auth: Google Cloud OAuth client and consent screen, redirect URIs, scopes, Google's button branding rules, and account linking risks. Use when setting up, designing or reviewing the Google button and flow."
user-invocable: false
---

# Continue with Google (S33)

Roster skill S33 in `docs/expert-roster.md`. Used by: **supabase-auth-engineer** (lead), security-engineer, ux-designer-apple-hig, ui-designer-apple-liquid-glass.

Sources: Supabase "Login with Google"; Google "OAuth 2.0 for web server apps", "OAuth 2.0 policies", "Sign in with Google branding guidelines", "Brand verification" (notes in `knowledge/supabase-auth-engineer/docs/google-sign-in.md`).
- **Call:** `supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: origin + "/account/callback" } })`. PKCE flow: the callback page exchanges `?code=` (supabase-js does this when `detectSessionInUrl` is on). Same browser only; the code lasts 5 minutes and works once.
- **Owner setup (not code):** Google Cloud project → Google Auth Platform: Audience, Data Access (scopes `openid`, `userinfo.email`, `userinfo.profile` only), Branding (app name, privacy policy and home page links). Clients → **Web application**; Authorized JavaScript origins = our site; Authorized redirect URI = the Supabase callback `https://<project-ref>.supabase.co/auth/v1/callback`. Paste the Client ID and Client secret **into the Supabase dashboard only** (never into our repo or Netlify).
- **Google's redirect-URI rules:** HTTPS (except localhost), no wildcards, no fragments, no userinfo, no path traversal.
- **Button:** text "Continue with Google"; the standard multicolour "G" on white, unaltered, from Google's pre-approved assets; at least as prominent as other options. It is Google's brand asset used under its guidelines, not our art; do not redraw it.
- **Linking:** Supabase links identities with the same email automatically and removes *unconfirmed* identities when it links, so keep **Confirm email** on. Never let a Google identity bypass the role check: role comes only from `profiles`.
- **Publishing:** "Testing" status allows only listed test users; going to "In production" for everyone shows an unverified-app screen until brand verification, which needs a homepage on a **domain you own** (an owner question, since we are on `*.netlify.app`).

# Knowledge: software-architect

Read every file here before answering, and prefer it over memory.

- `docs/architecture-decision-records.md`: Nygard's ADR format and adr.github.io definitions; our convention
- `docs/platform-building-blocks.md`: Netlify Functions, Blobs, env-var scopes (Pro+), Supabase `getClaims` vs `getUser`
- `examples/01-adr-0001-bored-api-proxy.md`: a complete ADR for the cached Bored proxy
- `examples/02-adr-0002-approve-commits-to-main.md`: a complete ADR for straight-to-main approvals (supersedes preview-first)
- `examples/03-shared-types.ts` + `03-shared-types.check.ts`: shared types that make rules compile-time checks

Run the type check (TypeScript needed): see the command at the top of `03-shared-types.ts`.

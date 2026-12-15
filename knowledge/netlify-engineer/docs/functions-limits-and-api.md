# Netlify Functions: API, limits, background mode

- **Sources:**
  - <https://docs.netlify.com/build/functions/overview/>
  - <https://docs.netlify.com/build/functions/api/>
  - <https://docs.netlify.com/build/functions/configuration/>
  - <https://docs.netlify.com/build/functions/background-functions/>
- **Retrieved:** 2026-12-15

## Handler shape (overview page)
"Your function receives a `Request` and a `Context`, and returns a `Response` that is delivered back to the client."
```ts
import type { Config, Context } from "@netlify/functions"
export default async (req: Request, context: Context) => {
  return new Response("Hello, world!")
}
export const config: Config = { path: "/hello" }
```
- "By default, every function is available at `https://<YOUR DOMAIN>/.netlify/functions/<FUNCTION NAME>`." "When you set a custom `path`, the function is only available at that path."
- `context.ip`: "A string containing the client IP address." `context.params`: values from the `path` pattern (e.g. `/pets/:name`).

## Default limits (configuration page table, quoted)
| Setting | Default | Configurable? |
|---|---|---|
| Region | `cmh` (US East, Ohio) | Yes |
| Memory | 1024 MB | Yes |
| Synchronous execution limit | 60 seconds | No |
| Scheduled execution limit | 30 seconds | No |
| Background execution limit | 15 minutes | No |
| Buffered request/response payload | 6 MB | No |
| Streamed response payload | 20 MB | No |
| Background request/response payload | 256 KB | No |
"Requests with binary payloads such as image uploads are Base64-encoded, which adds approximately 30% overhead — effectively reducing the binary request payload size limit to 4.5 MB."

## Streaming (API page, quoted)
"To stream a response, return a `ReadableStream` as the `body` of the `Response`. Streaming functions have a 60-second execution limit and a 20 MB response size limit."

## `config.rateLimit` (API page, quoted)
"Sets rate-limiting rules for the function." Properties: `action` (`'rate_limit'` or `'rewrite'`), `aggregateBy` (`'domain'` or `'ip'`, or both), `to` (rewrite path), `windowSize` ("The time window in seconds"), `windowLimit` ("The maximum number of requests permitted in the window"). The rate-limiting page adds: "in seconds. Maximum is 180", "rate limits for functions cannot be defined in the `netlify.toml` configuration file", and "Basic functionality is available on all plans."

## Background functions (quoted)
- "This feature is available on Credit-based plans, including Free, Personal, and Pro and on Enterprise plans."
- "run for up to 15 minutes and don't need to complete before a visitor can take next steps."
- "there is an initial `202` success response … If function invocation returns an error, a retry happens after one minute. If it fails again, another retry happens two minutes later." → **make jobs idempotent.**
- "Background functions don't support response streaming because they don't return responses."
- Enable with `export const config: Config = { background: true, path: "/process" }` (or the legacy `-background` file name suffix).

## What this means for us
- `/api/quests`: sync function, cached, `rateLimit` per IP.
- `/api/agents/chat`: streaming, stop at ~50 s.
- `/api/agents/jobs/run`: `background: true`, idempotent, progress in Blobs, payload = job id only.

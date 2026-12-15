# Netlify Blobs

- **Source:** <https://docs.netlify.com/build/data-and-storage/netlify-blobs/>
- **Retrieved:** 2026-12-15

## Consistency (quoted)
"By default, the Netlify Blobs API uses an eventual consistency model, where data is stored in a single region and cached at the edge … Updates and deletions are guaranteed to be propagated to all edge locations within 60 seconds."
"You can … opt-in to strong consistency … either for an entire store or for individual read operations":
```ts
const store = getStore({ name: "animals", consistency: "strong" });   // whole store
const dog2 = await store.get("dog", { consistency: "strong" });       // one read
```
"if it's important for your application that updates and deletions become immediately available to all readers, you should consider using `strong` consistency, which comes with the cost of slower reads."

## Conditional writes (quoted from `set`)
```ts
await store.set(key, value, { metadata, onlyIfMatch, onlyIfNew })
```
- "`onlyIfMatch` (optional): when set, the write will only succeed if the entry exists and has an ETag matching this value"
- "`onlyIfNew` (optional): when set, the write will only succeed if the entry does not exist"
- Returns `{ modified: boolean, etag?: string }`: "Whether the operation has actually generated a new entry".

→ **This is how we make status changes atomic** (proposal `pending → committing`, job `queued → running`): read with `consistency: "strong"`, then write with `onlyIfMatch: etag`. If `modified` is false, someone else won the race, so stop.

## Rules and limits (quoted)
- "Store names cannot include the `/` character … cannot include the `:` character … cannot exceed 64 bytes."
- "Empty keys are not supported … Object keys cannot start with the `/` character … cannot exceed 600 bytes."
- "An individual object's total size cannot exceed 5 GB. An individual object's metadata size cannot exceed 2 KB."
- "Functions written in Go cannot access Netlify Blobs." (We use TypeScript.)

## Our stores
| Store | Keys | Consistency |
|---|---|---|
| `quests` | `catalogue` | eventual (read-mostly) |
| `conversations` | `<conversationId>` | strong |
| `proposals` | `<proposalId>` | strong + `onlyIfMatch` |
| `jobs` | `<jobId>` | strong + `onlyIfMatch` |
| `budget` | `YYYY-MM-DD` | strong + `onlyIfMatch` retry loop |
| `audit` | `<timestamp>-<proposalId>` | write-once (`onlyIfNew`) |

Runnable demo of the compare-and-set pattern: [../examples/03-idempotent-job-with-blobs.ts](../examples/03-idempotent-job-with-blobs.ts).

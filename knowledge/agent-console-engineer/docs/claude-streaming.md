# Claude streaming (server-sent events)

- **Source:** <https://platform.claude.com/docs/en/build-with-claude/streaming>
- **Retrieved:** 2026-12-15

## Event flow (quoted)
"When creating a Message, you can set `"stream": true` to incrementally stream the response using server-sent events."
1. `message_start`: "contains a `Message` object with empty `content`."
2. "A series of content blocks, each of which has a `content_block_start`, any number of `content_block_delta` events, and a `content_block_stop` event. Each content block has an `index` that corresponds to its index in the final Message `content` array."
3. "One or more `message_delta` events, indicating top-level changes to the final `Message` object."
4. "A final `message_stop` event."
- "The token counts shown in the `usage` field of the `message_delta` event are *cumulative*."
- Streams may contain `ping` events and `error` events (for example `overloaded_error`, normally HTTP 529). "Your code should handle unknown event types gracefully."

## Delta types
- `text_delta`: `{"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"ello frien"}}`
- `input_json_delta` (tool input): "the deltas are *partial JSON strings*, whereas the final `tool_use.input` is always an *object*." Accumulate the strings and parse once at `content_block_stop`.
- `thinking_delta` when thinking is streamed.

## SDK helper (quoted)
"If you don't need to process text as it arrives, the SDK provides a way to use streaming internally while returning the complete `Message` object … especially useful for requests with large `max_tokens` values, where the SDK requires streaming to avoid HTTP timeouts." In TypeScript: `await client.messages.stream({...}).finalMessage()`.

## What this means for the Agent Console
- **Chat** (`/api/agents/chat`, 60 s Netlify limit): forward `text_delta` text to the browser as SSE; stop forwarding at about 50 s and send our own `{type:"truncated"}` event.
- **Jobs** (background function, 15 min): use `.stream(...).finalMessage()` so long outputs don't hit HTTP timeouts.
- Read `usage` from the final `message_delta` (cumulative) for the budget.
- Ignore unknown event types instead of failing.
- Worked example: [../examples/02-sse-stream-parser.ts](../examples/02-sse-stream-parser.ts).

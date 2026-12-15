# Claude Messages API: requests and responses

- **Sources:**
  - <https://platform.claude.com/docs/en/build-with-claude/working-with-messages>
  - <https://platform.claude.com/docs/en/api/messages> (API reference: `POST /v1/messages`)
- **Retrieved:** 2026-12-15

## Basic request (from the docs)
```bash
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2026-10-21" \
  -H "content-type: application/json" \
  -d '{
    "model": "claude-opus-5-5",
    "max_tokens": 1024,
    "messages": [
      {"role": "user", "content": "Hello, Claude"}
    ]
  }'
```
TypeScript SDK form from the same page:
```ts
const anthropic = new Anthropic();
const message = await anthropic.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 1024,
  messages: [{ role: "user", content: "Hello, Claude" }]
});
```

## Rules quoted from the page
- **Sampling parameters:** "The `temperature`, `top_p`, and `top_k` sampling parameters are not supported on Claude 4.7 and later models … Setting them to a non-default value returns a 400 error, and starting with `2026-10-21` any value does. Omit them from request payloads."
- **Prefill:** "A prefill is text that you write in an `assistant` message and put last in `messages`." For models newer than Claude 4.5: "The API returns a 400 error … Use one of the alternatives to a prefill instead." → **Never end `messages` with an assistant turn** on our models.
- **Multi-turn:** the API is stateless; send the whole conversation each time, alternating `user` and `assistant` turns. When Claude used a tool, append its full `content` array (not just the text) as the next `assistant` message.
- **Headers:** `x-api-key` (our `ANTHROPIC_API_KEY`, server-side only), `anthropic-version`, `content-type: application/json`.

## Response shape (what our code reads)
- `content`: an array of blocks; narrow by `type` (`text`, `tool_use`, `thinking`, …) before reading fields.
- `stop_reason`: `end_turn`, `tool_use`, `max_tokens`, `refusal`, `pause_turn`, … Always check it before using `content`.
- `usage`: `input_tokens`, `output_tokens` and cache counters; we add these to the daily budget.

## What this means for the Agent Console
- The key lives only in Netlify Functions env; the browser never calls `api.anthropic.com`.
- Keep the system prompt (the agent's `.md` body) and the tool list identical between turns so prompt caching works.
- Store the transcript server-side (Netlify Blobs), so the browser cannot forge assistant turns or tool results.

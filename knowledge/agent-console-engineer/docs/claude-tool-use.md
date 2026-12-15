# Claude tool use (client tools)

- **Source:** <https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview>
- **Retrieved:** 2026-12-15

## How it works (quoted)
"**Client tools** (including user-defined tools …) run in your application. Claude responds with `stop_reason: "tool_use"` and one or more `tool_use` blocks. Your code runs the operation and sends back a `tool_result`."

The round trip from the docs (TypeScript):
```ts
const tools: Anthropic.Tool[] = [{
  name: "get_weather",
  description: "Get the current weather for a given location.",
  input_schema: {
    type: "object",
    properties: { location: { type: "string", description: "City and state, e.g. San Francisco, CA" } },
    required: ["location"]
  }
}];
const response = await client.messages.create({
  model: "claude-opus-5-5", max_tokens: 1024, tools,
  tool_choice: { type: "auto", disable_parallel_tool_use: true },
  messages
});
const toolUse = response.content.find((block) => block.type === "tool_use")!;
// run the tool, then send back:
// { role: "assistant", content: response.content },
// { role: "user", content: [{ type: "tool_result", tool_use_id: toolUse.id, content: "..." }] }
```

## Rules we follow (from the docs and the Claude API reference)
- Append the **whole** `response.content` as the assistant turn, then one user turn holding a `tool_result` for **every** `tool_use` id (with `is_error: true` when the tool failed).
- `tool_choice: {type: "auto"}` is the only forcing mode we use. Forced `{type: "any"}` and `{type: "tool"}` return 400 on Claude Opus 5.5 and Claude Sonnet 5.5; steer with the system prompt instead.
- `strict: true` on a tool (top level of the tool definition, with `additionalProperties: false` and `required`) guarantees schema-valid input.
- Check `stop_reason` before running tools: on `max_tokens` the input may be cut off; on `refusal` run nothing.
- Use a **manual loop** (not an automatic tool runner) when a human must approve side effects. That is our case: `propose_change` only stores a proposal, and the admin approves the commit.

## Our three tools
| Tool | Input | Effect |
|---|---|---|
| `list_files` | `{ dir }` | Lists repo files (read allow-list) |
| `read_file` | `{ path }` | Returns file text, max 100 KB (read allow-list) |
| `propose_change` | `{ title, rationale, files: [{ path, content }] }` | Validates and **stores** a proposal; never writes to GitHub |

Worked example of the loop: [../examples/01-manual-tool-loop.ts](../examples/01-manual-tool-loop.ts).

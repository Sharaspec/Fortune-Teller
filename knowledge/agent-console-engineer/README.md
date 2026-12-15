# Knowledge: agent-console-engineer

Read every file here before answering, and prefer it over memory.

- `docs/claude-models.md`: model IDs, prices, effort defaults, thinking rules
- `docs/claude-messages-api.md`: request and response shape, no prefill, no sampling params
- `docs/claude-streaming.md`: SSE event flow and delta types
- `docs/claude-tool-use.md`: the client tool round trip and our three tools
- `docs/github-rest-contents-and-commits.md`: contents API and the atomic commit to `main`
- `examples/01-manual-tool-loop.ts`: manual tool loop with validation and stop-reason checks
- `examples/02-sse-stream-parser.ts`: reading a Claude stream
- `examples/03-atomic-commit-to-main.ts`: one atomic commit via the Git Data API (local mock)

Run an example: `node knowledge/agent-console-engineer/examples/<file>.ts` (Node 22+ runs TypeScript directly).

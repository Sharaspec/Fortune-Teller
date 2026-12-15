/**
 * Example 2: reading a Claude SSE stream the way the chat function needs to.
 *
 * Event flow (docs): message_start → content_block_start / content_block_delta* /
 * content_block_stop per block → message_delta (cumulative usage) → message_stop.
 * Unknown events (and ping) are ignored, error events throw, input_json_delta
 * strings are joined and parsed once at content_block_stop.
 *
 * In production the SDK's `client.messages.stream()` does this for you; this
 * example shows what the events mean and lets us test our forwarding logic.
 *
 * Run: node knowledge/agent-console-engineer/examples/02-sse-stream-parser.ts
 */
import assert from "node:assert/strict";

type Parsed = { text: string; toolInputs: Record<number, unknown>; usage?: { input_tokens?: number; output_tokens: number }; stopReason?: string };

export function parseSse(raw: string, onText: (t: string) => void = () => {}): Parsed {
  const out: Parsed = { text: "", toolInputs: {} };
  const partialJson: Record<number, string> = {};
  for (const chunk of raw.split("\n\n")) {
    const dataLine = chunk.split("\n").find((l) => l.startsWith("data: "));
    if (!dataLine) continue;
    const ev = JSON.parse(dataLine.slice(6));
    switch (ev.type) {
      case "message_start":
        out.usage = ev.message.usage;
        break;
      case "content_block_start":
        if (ev.content_block.type === "tool_use") partialJson[ev.index] = "";
        break;
      case "content_block_delta":
        if (ev.delta.type === "text_delta") { out.text += ev.delta.text; onText(ev.delta.text); }
        if (ev.delta.type === "input_json_delta") partialJson[ev.index] += ev.delta.partial_json;
        break;
      case "content_block_stop":
        if (ev.index in partialJson) out.toolInputs[ev.index] = JSON.parse(partialJson[ev.index] || "{}");
        break;
      case "message_delta":
        out.stopReason = ev.delta.stop_reason;
        out.usage = { ...out.usage, ...ev.usage }; // cumulative counts
        break;
      case "error":
        throw new Error(`${ev.error.type}: ${ev.error.message}`);
      default:
        break; // ping, message_stop, and any new event type
    }
  }
  return out;
}

const sse = [
  'event: message_start\ndata: {"type":"message_start","message":{"id":"msg_1","type":"message","role":"assistant","content":[],"usage":{"input_tokens":25,"output_tokens":1}}}',
  'event: ping\ndata: {"type":"ping"}',
  'event: content_block_start\ndata: {"type":"content_block_start","index":0,"content_block":{"type":"text","text":""}}',
  'event: content_block_delta\ndata: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"The stars "}}',
  'event: content_block_delta\ndata: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"say yes."}}',
  'event: content_block_stop\ndata: {"type":"content_block_stop","index":0}',
  'event: content_block_start\ndata: {"type":"content_block_start","index":1,"content_block":{"type":"tool_use","id":"toolu_1","name":"read_file","input":{}}}',
  'event: content_block_delta\ndata: {"type":"content_block_delta","index":1,"delta":{"type":"input_json_delta","partial_json":"{\\"path\\": \\"src/con"}}',
  'event: content_block_delta\ndata: {"type":"content_block_delta","index":1,"delta":{"type":"input_json_delta","partial_json":"tent/fortunes.json\\"}"}}',
  'event: content_block_stop\ndata: {"type":"content_block_stop","index":1}',
  'event: brand_new_event\ndata: {"type":"brand_new_event"}',
  'event: message_delta\ndata: {"type":"message_delta","delta":{"stop_reason":"tool_use"},"usage":{"output_tokens":42}}',
  'event: message_stop\ndata: {"type":"message_stop"}',
].join("\n\n");

const forwarded: string[] = [];
const r = parseSse(sse, (t) => forwarded.push(t));
assert.equal(r.text, "The stars say yes.");
assert.deepEqual(forwarded, ["The stars ", "say yes."]);
assert.deepEqual(r.toolInputs[1], { path: "src/content/fortunes.json" });
assert.equal(r.stopReason, "tool_use");
assert.equal(r.usage?.output_tokens, 42);
assert.throws(() => parseSse('event: error\ndata: {"type":"error","error":{"type":"overloaded_error","message":"Overloaded"}}'), /overloaded_error/);

console.log("02-sse-stream-parser: all checks passed");

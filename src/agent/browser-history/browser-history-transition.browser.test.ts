import { HttpAgent } from "@ag-ui/client";
import { expect, test, vi } from "vitest";
import { subscribeBrowserObservability } from "../browser-observability";
import type { BrowserEmitter } from "../browser-telemetry";

test("a live SDK thread change reports replacement without requiring a snapshot", async () => {
  sessionStorage.clear();
  const original = crypto.randomUUID();
  const replacement = crypto.randomUUID();
  const runId = crypto.randomUUID();
  const emit = vi.fn<BrowserEmitter>();
  const agent = new HttpAgent({
    threadId: original,
    url: "http://localhost/agent",
    fetch: async () =>
      new Response(
        [
          { type: "RUN_STARTED", threadId: replacement, runId },
          { type: "RUN_FINISHED", threadId: replacement, runId },
        ]
          .map((event) => `data: ${JSON.stringify(event)}\n\n`)
          .join(""),
        { headers: { "Content-Type": "text/event-stream" } },
      ),
  });
  sessionStorage.setItem(
    "fideslayer.agent.observed-count.v1",
    JSON.stringify({ threadId: original, count: 1 }),
  );
  const dispose = subscribeBrowserObservability(agent, { emit });
  expect(emit).not.toHaveBeenCalled();
  agent.threadId = replacement;
  await agent.runAgent({ runId });
  expect(emit).toHaveBeenCalledWith("history_replaced", {
    threadId: replacement,
    previousThreadId: original,
    previous_count: 1,
    message_count: 0,
  });
  expect(emit.mock.calls.map(([event]) => event)).not.toContain(
    "history_mismatch",
  );
  dispose();
  sessionStorage.clear();
});

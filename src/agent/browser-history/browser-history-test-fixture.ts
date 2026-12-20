import { HttpAgent } from "@ag-ui/client";
import { beforeEach, vi } from "vitest";
import { subscribeBrowserObservability } from "../browser-observability";
import type { BrowserEmitter } from "../browser-telemetry";

export const threadId = "10000000-0000-4000-8000-000000000001";
export const emit = vi.fn<BrowserEmitter>();
export const secret = "alice@example.test private-history";
beforeEach(() => {
  sessionStorage.clear();
  emit.mockClear();
});

export async function restore(count: number, thread = threadId) {
  const runId = crypto.randomUUID();
  const messages = Array.from({ length: count }, () => ({
    id: crypto.randomUUID(),
    role: "assistant",
    content: secret,
  }));
  const events = [
    { type: "RUN_STARTED", threadId: thread, runId },
    { type: "MESSAGES_SNAPSHOT", messages },
    { type: "RUN_FINISHED", threadId: thread, runId },
  ];
  const agent = new HttpAgent({
    agentId: "default",
    threadId: thread,
    url: "http://localhost/agent",
    fetch: async () =>
      new Response(
        events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(""),
        { headers: { "Content-Type": "text/event-stream" } },
      ),
  });
  const dispose = subscribeBrowserObservability(agent, { emit });
  await agent.runAgent({ runId });
  dispose();
}

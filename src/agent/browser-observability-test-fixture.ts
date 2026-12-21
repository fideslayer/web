import { HttpAgent, type RunAgentInput } from "@ag-ui/client";
import { RunAgentInputSchema } from "@ag-ui/core/schemas";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, vi } from "vitest";
import { subscribeBrowserObservability } from "./browser-observability";
import { emitBrowserReceipt } from "./browser-telemetry";
import { clientEnv } from "../env";

export const threadId = "10000000-0000-4000-8000-000000000001";
export const runId = "20000000-0000-4000-8000-000000000002";
export const messageId = "30000000-0000-4000-8000-000000000003";
export const secret =
  "private-prompt response alice@example.test Bearer hidden-token";
export let container: HTMLDivElement;
export let root: ReturnType<typeof createRoot>;
let stop = () => {};
export function dispose() {
  stop();
}
export function observe(
  agent: HttpAgent,
  options: Parameters<typeof subscribeBrowserObservability>[1],
) {
  stop = subscribeBrowserObservability(agent, options);
}
let stream: ReadableStreamDefaultController<Uint8Array>;
export let requested: RunAgentInput | undefined;
export const receipts = vi.fn<typeof emitBrowserReceipt>();
const encoder = new TextEncoder();
export const send = (event: object) =>
  stream.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
export function makeAgent() {
  return new HttpAgent({
    agentId: "default",
    threadId,
    url: "http://localhost/agent",
    fetch: async (_url, init) => {
      requested = RunAgentInputSchema.parse(JSON.parse(String(init?.body)));
      return new Response(
        new ReadableStream({
          start(controller) {
            stream = controller;
            init?.signal?.addEventListener(
              "abort",
              () => controller.error(new DOMException(secret, "AbortError")),
              { once: true },
            );
          },
        }),
        { headers: { "Content-Type": "text/event-stream" } },
      );
    },
  });
}
export const eventNames = () => receipts.mock.calls.map(([event]) => event);
beforeEach(() => {
  sessionStorage.clear();
  receipts.mockClear();
  requested = undefined;
  vi.mocked(emitBrowserReceipt).mockImplementation(receipts);
  clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT = "/v1/traces";
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  dispose();
  root.unmount();
  container.remove();
  vi.restoreAllMocks();
});

export function finishStream() {
  stream.close();
}
export function resetRequest() {
  requested = undefined;
}

import { HttpAgent, type RunAgentInput } from "@ag-ui/client";
import { RunAgentInputSchema } from "@ag-ui/core/schemas";
import { CopilotKit } from "@copilotkit/react-core/v2";
import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, vi } from "vitest";
import { FourActions } from "./FourActions";

export const labels = ["Plan", "Build", "Review", "Ship"] as const;
const standalone = (
  <div className="spg-root" style={{ display: "flex", height: 240 }}>
    <FourActions labels={labels} />
  </div>
);
let cleanup = () => {};
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

export function renderFourActions(ui: ReactNode = standalone) {
  const requests: RunAgentInput[] = [];
  let finish = () => {};
  const agent = new HttpAgent({
    agentId: "default",
    url: "https://agent.test/run",
    fetch: async (_url: unknown, init?: RequestInit) => {
      const input = RunAgentInputSchema.parse(JSON.parse(String(init?.body)));
      requests.push(input);
      return new Response(
        new ReadableStream({
          start(controller) {
            const send = (event: object) =>
              controller.enqueue(
                new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`),
              );
            send({
              type: "RUN_STARTED",
              threadId: input.threadId,
              runId: input.runId,
            });
            finish = () => {
              send({
                type: "RUN_FINISHED",
                threadId: input.threadId,
                runId: input.runId,
              });
              controller.close();
            };
          },
        }),
        { headers: { "Content-Type": "text/event-stream" } },
      );
    },
  });
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({})),
  );
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <CopilotKit
        agents__unsafe_dev_only={{ default: agent }}
        enableInspector={false}
      >
        {ui}
      </CopilotKit>,
    );
  });
  cleanup = () => {
    act(() => root.unmount());
    container.remove();
  };
  const buttons = () => [...container.querySelectorAll("button")];
  return { agent, requests, buttons, finish: () => finish() };
}

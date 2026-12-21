import { HttpAgent, type RunAgentInput } from "@ag-ui/client";
import { RunAgentInputSchema } from "@ag-ui/core/schemas";
import { CopilotKit } from "@copilotkit/react-core/v2";
import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { api } from "../../../api";
import type { Flow } from "../../../apiTypes";
import { I18nProvider } from "../../../i18n";
import { FlowPage } from "./page";
import { UserFacingAgent } from "../../../components/UserFacingAgent/UserFacingAgent";
class RestorableAgent extends HttpAgent {
  connect(input: RunAgentInput) {
    return this.run(input);
  }
}
let cleanup = () => {};
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
export function renderFlowMermaid(source?: string, sidebar = false) {
  let flow: Flow = {
    id: "flow-target",
    system_id: "system-target",
    name: "Selected Flow",
    instructions: "Check the heading.",
    report_ids: [],
    created_at: "2026-01-01T00:00:00Z",
    mermaid_flowchart: source,
  };
  const getFlow = vi.spyOn(api, "getFlow").mockImplementation(async () => flow);
  vi.spyOn(api, "listReports").mockResolvedValue([]);
  const requests: RunAgentInput[] = [];
  let finish = (_outcome?: object) => {};
  let fail = () => {};
  const fetchRun = async (_url: unknown, init?: RequestInit) => {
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
          finish = (outcome?: object) => {
            send({
              type: "RUN_FINISHED",
              threadId: input.threadId,
              runId: input.runId,
              ...(outcome ? { outcome } : {}),
            });
            controller.close();
          };
          fail = () => {
            send({ type: "RUN_ERROR", message: "Fixture failure" });
            controller.close();
          };
        },
      }),
      { headers: { "Content-Type": "text/event-stream" } },
    );
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ alwaysApprovedTools: [] })),
  );
  const agent = new RestorableAgent({
    agentId: "default",
    url: "https://agent.test/run",
    fetch: fetchRun,
  });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  client.setQueryData(["flows", "other-flow"], { name: "Other" });
  client.setQueryData(["flows"], [flow]);
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  root.render(
    <QueryClientProvider client={client}>
      <MantineProvider>
        <I18nProvider initialLocale="en">
          <CopilotKit
            agents__unsafe_dev_only={{ default: agent }}
            enableInspector={false}
          >
            <MemoryRouter initialEntries={["/flows/flow-target"]}>
              <Routes>
                <Route
                  path="/flows/:flowId"
                  element={
                    <>
                      <FlowPage />
                      {sidebar ? (
                        <div
                          style={{
                            height: 800,
                            width: 400,
                            position: "relative",
                          }}
                        >
                          <UserFacingAgent />
                        </div>
                      ) : null}
                    </>
                  }
                />
              </Routes>
            </MemoryRouter>
          </CopilotKit>
        </I18nProvider>
      </MantineProvider>
    </QueryClientProvider>,
  );
  cleanup = () => {
    root.unmount();
    container.remove();
    client.clear();
  };
  return {
    agent,
    client,
    requests,
    getFlow,
    container,
    finish: (outcome?: object) => finish(outcome),
    fail: () => fail(),
    save: () => {
      flow = {
        ...flow,
        mermaid_flowchart:
          'flowchart TD\n A["Persisted heading"] --> B["Verified"]',
      };
    },
  };
}

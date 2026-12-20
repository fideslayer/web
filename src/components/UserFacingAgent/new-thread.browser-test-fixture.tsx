import "@mantine/core/styles.css";
import "../../styles.css";
import { HttpAgent } from "@ag-ui/client";
import {
  CopilotChatConfigurationProvider,
  CopilotKit,
} from "@copilotkit/react-core/v2";
import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, vi } from "vitest";
import { z } from "zod";
import { I18nProvider } from "../../i18n";
import { AgentDashboardGrid } from "../../app/dynamic-dashboard/AgentDashboardGrid";
import { UserFacingAgent } from "./UserFacingAgent";
import { InteractiveAgentAssistantPage } from "./AgentAssistantPage";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "../../app/store";
import { WorkspaceContextProvider } from "../../auth/workspace-context";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
afterEach(() => {
  root?.unmount();
  container?.remove();
  vi.unstubAllGlobals();
});
export function renderAgent(surface = "sidebar", probe?: ReactNode) {
  window.history.replaceState(
    {},
    "",
    surface === "onboarding" ? "?onboarding=1" : "?",
  );
  const agent = new HttpAgent({ url: "https://agent.test/run" });
  container = document.createElement("div");
  container.style.width = surface === "dynamic-dashboard" ? "100%" : "360px";
  container.style.height = "800px";
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <MantineProvider>
        <Provider store={store}>
          <WorkspaceContextProvider fallbackWorkspaceIds={["ws-1", "ws-2"]}>
            {probe}
            <I18nProvider initialLocale="en">
              <CopilotKit
                agents__unsafe_dev_only={{ default: agent }}
                enableInspector={false}
              >
                <BrowserRouter>
                  {surface === "dynamic-dashboard" ? (
                    <AgentDashboardGrid>
                      <UserFacingAgent />
                    </AgentDashboardGrid>
                  ) : surface === "sidebar" ? (
                    <UserFacingAgent />
                  ) : (
                    <CopilotChatConfigurationProvider agentId="default">
                      <InteractiveAgentAssistantPage />
                    </CopilotChatConfigurationProvider>
                  )}
                </BrowserRouter>
              </CopilotKit>
            </I18nProvider>
          </WorkspaceContextProvider>
        </Provider>
      </MantineProvider>
    </QueryClientProvider>,
  );
  return agent;
}
export function createRuntimeFixture(outcome?: object) {
  const requests: {
    threadId: string;
    messages: { content: string }[];
    state: object;
  }[] = [];
  const saved = new Map<string, unknown>();
  let finish = () => {};
  let snapshot = (_state: object) => {};
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: unknown, init: RequestInit) => {
      if (init.method === "GET")
        return Response.json({ alwaysApprovedTools: [] });
      const body = z
        .object({
          threadId: z.string(),
          runId: z.string(),
          messages: z.array(z.object({ id: z.string(), content: z.string() })),
          state: z.record(z.string(), z.unknown()),
        })
        .parse(JSON.parse(z.string().parse(init.body)));
      requests.push(body);
      saved.set(body.threadId, structuredClone(body.messages));
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          const event = (value: object) => {
            controller.enqueue(
              new TextEncoder().encode(`data: ${JSON.stringify(value)}\n\n`),
            );
          };
          event({
            type: "RUN_STARTED",
            threadId: body.threadId,
            runId: body.runId,
          });
          snapshot = (state: object) => {
            event({ type: "STATE_SNAPSHOT", snapshot: state });
          };
          finish = () => {
            event({
              type: "TEXT_MESSAGE_START",
              messageId: "empty-ai",
              role: "assistant",
            });
            event({ type: "TEXT_MESSAGE_END", messageId: "empty-ai" });
            event({
              type: "RUN_FINISHED",
              threadId: body.threadId,
              runId: body.runId,
              ...(outcome ? { outcome } : {}),
            });
            controller.close();
          };
        },
      });
      return new Response(stream, {
        headers: { "Content-Type": "text/event-stream" },
      });
    }),
  );
  return {
    requests,
    saved,
    snapshot: (state: object) => {
      snapshot(state);
    },
    finish: () => {
      finish();
    },
  };
}

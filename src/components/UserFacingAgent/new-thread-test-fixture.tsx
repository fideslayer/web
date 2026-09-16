import { HttpAgent } from "@ag-ui/client";
import {
  CopilotChatConfigurationProvider,
  CopilotKit,
} from "@copilotkit/react-core/v2";
import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, vi } from "vitest";
import { z } from "zod";
import { I18nProvider } from "../../i18n";
import { DynamicDashboardGrid } from "../../app/dynamic-dashboard/DynamicDashboardGrid";
import { UserFacingAgent } from "./UserFacingAgent";
import { InteractiveAgentAssistantPage } from "./AgentAssistantPage";
import { BrowserRouter } from "react-router-dom";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
afterEach(() => {
  root?.unmount();
  container?.remove();
  vi.unstubAllGlobals();
});

export function renderAgent(surface = "sidebar") {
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
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <CopilotKit
          agents__unsafe_dev_only={{ default: agent }}
          enableInspector={false}
        >
          <BrowserRouter>
            {surface === "dynamic-dashboard" ? (
              <DynamicDashboardGrid>
                <UserFacingAgent />
              </DynamicDashboardGrid>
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
    </MantineProvider>,
  );
  return agent;
}

export function createRuntimeFixture() {
  const requests: {
    threadId: string;
    messages: { content: string }[];
    state: object;
  }[] = [];
  const saved = new Map<string, unknown>();
  let finish = () => {};
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: unknown, init: RequestInit) => {
      const body = z
        .object({
          threadId: z.string(),
          runId: z.string(),
          messages: z.array(z.object({ id: z.string(), content: z.string() })),
          state: z.record(z.unknown()),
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
          finish = () => {
            event({
              type: "RUN_FINISHED",
              threadId: body.threadId,
              runId: body.runId,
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
    finish: () => {
      finish();
    },
  };
}

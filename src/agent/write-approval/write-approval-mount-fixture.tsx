import type { HttpAgent } from "@ag-ui/client";
import { CopilotChat, CopilotKit } from "@copilotkit/react-core/v2";
import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { I18nProvider } from "../../i18n";
import { ApprovalChatView } from "../chat-views/ApprovalChatView";

export function mountApprovalFixture(agent: HttpAgent) {
  const container = document.createElement("div");
  container.style.width = "360px";
  document.body.append(container);
  const root = createRoot(container);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const render = (threadId = "approval-thread") =>
    root.render(
      <MantineProvider>
        <I18nProvider initialLocale="en">
          <QueryClientProvider client={queryClient}>
            <CopilotKit
              agents__unsafe_dev_only={{ default: agent }}
              headers={{ Authorization: "Bearer fixture-token" }}
              showDevConsole={false}
              enableInspector={false}
            >
              <CopilotChat
                key={threadId}
                threadId={threadId}
                chatView={ApprovalChatView}
                attachments={{ enabled: false }}
              />
            </CopilotKit>
          </QueryClientProvider>
        </I18nProvider>
      </MantineProvider>,
    );
  render();
  return {
    container,
    render,
    queryClient,
    cleanup: () => {
      root.unmount();
      container.remove();
      queryClient.clear();
    },
  };
}

import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { store } from "../../app/store";
import { agentRuntimeAvailable } from "../../features/agent/agent-slice";
import { I18nProvider } from "../../i18n";
import { UserFacingAgent } from "../../components/UserFacingAgent/UserFacingAgent";
import { AgentAssistantPage } from "../../components/UserFacingAgent/AgentAssistantPage";

/** Production consumers, with only their ordinary application providers supplied. */
export function ProductSurface({ surface }: { surface: string }) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  store.dispatch(agentRuntimeAvailable());
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <MantineProvider>
          <I18nProvider initialLocale="en">
            <MemoryRouter>
              {surface === "user-facing-agent-chat" ? (
                <UserFacingAgent />
              ) : (
                <AgentAssistantPage />
              )}
            </MemoryRouter>
          </I18nProvider>
        </MantineProvider>
      </QueryClientProvider>
    </Provider>
  );
}

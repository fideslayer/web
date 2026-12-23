import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AuthSessionProvider } from "../../auth/session/auth-session-context";
import { store } from "../../app/store";
import { I18nProvider } from "../../i18n";
import { AgentRuntimeProvider } from "../AgentRuntimeProvider";
import { UserFacingAgent } from "../../components/UserFacingAgent/UserFacingAgent";
import { AgentAssistantPage } from "../../components/UserFacingAgent/AgentAssistantPage";
import { useAppSelector } from "../../app/hooks";
import { selectAgentRuntimeAvailable } from "../../features/agent/agent-selectors";
import "@mantine/core/styles.css";

function ConnectedConversation() {
  const available = useAppSelector(selectAgentRuntimeAvailable);
  if (!available) return null;
  return new URLSearchParams(window.location.search).get("surface") ===
    "page" ? (
    <AgentAssistantPage />
  ) : (
    <UserFacingAgent />
  );
}

function ThreadReloadFixture() {
  const [userId, setUserId] = useState("reload-user-a");
  const [queryClient] = useState(() => new QueryClient());
  const identityLabel = "Fixture identity";
  return (
    <Provider store={store}>
      <MantineProvider>
        <I18nProvider initialLocale="en">
          <QueryClientProvider client={queryClient}>
            <BrowserRouter>
              <input
                aria-label={identityLabel}
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
              />
              <AuthSessionProvider
                email={`${userId}@example.test`}
                userId={userId}
                onSignOut={() => {}}
                onDeleteAccount={async () => {}}
              >
                <AgentRuntimeProvider token={userId} tokenError={null}>
                  <ConnectedConversation />
                </AgentRuntimeProvider>
              </AuthSessionProvider>
            </BrowserRouter>
          </QueryClientProvider>
        </I18nProvider>
      </MantineProvider>
    </Provider>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThreadReloadFixture />
  </StrictMode>,
);

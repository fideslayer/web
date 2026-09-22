import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { useState } from "react";
import { WorkspaceContextProvider } from "../../../../auth/workspace-context";
import { I18nProvider } from "../../../../i18n";
import type { Locale } from "../../../../i18n/translation";
import { configureStore } from "@reduxjs/toolkit";
import { agentReducer } from "../../../../features/agent/agent-slice";
import { authRuntimeReducer } from "../../../../features/auth/auth-slice";
import { systemNavigationReducer } from "../../../../features/system-navigation/system-navigation-slice";
import { DynamicDashboardGrid } from "../../DynamicDashboardGrid";

// Cached, explicitly labeled fixtures. No live workspace or authorization is implied.
function GridFixture({ locale = "en" }: { locale?: Locale }) {
  const [fixtureStore] = useState(() =>
    configureStore({
      reducer: {
        agent: agentReducer,
        authRuntime: authRuntimeReducer,
        systemNavigation: systemNavigationReducer,
      },
    }),
  );
  const [client] = useState(() => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { staleTime: Infinity } },
    });
    queryClient.setQueryData(
      ["systems", "fixture-workspace"],
      [
        {
          id: "fixture-orders",
          name: "Fixture · Orders",
          workspace_id: "fixture-workspace",
        },
        {
          id: "fixture-billing",
          name: "Fixture · Billing",
          workspace_id: "fixture-workspace",
        },
      ],
    );
    return queryClient;
  });
  return (
    <QueryClientProvider client={client}>
      <Provider store={fixtureStore}>
        <WorkspaceContextProvider
          fallbackWorkspaces={[
            {
              id: "fixture-workspace",
              name: "Fixture · Commerce",
              created_at: "",
              updated_at: "",
              created_by: "fixture",
              archived_at: null,
            },
          ]}
        >
          <I18nProvider initialLocale={locale}>
            <DynamicDashboardGrid
              blocks={[
                {
                  id: "fixture-systems",
                  type: "workspace-systems",
                  home: "31",
                },
              ]}
            >
              <div />
            </DynamicDashboardGrid>
          </I18nProvider>
        </WorkspaceContextProvider>
      </Provider>
    </QueryClientProvider>
  );
}

const meta = {
  title: "Dashboard/Plugins/WorkspaceSystemsGrid",
  component: GridFixture,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof GridFixture>;
export default meta;
type Story = StoryObj<typeof meta>;
export const GridFrame: Story = {};
export const HebrewFrame: Story = { args: { locale: "he" } };

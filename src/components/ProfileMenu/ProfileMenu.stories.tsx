import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { store } from "../../app/store";
import { AuthSessionProvider } from "../../auth/session/auth-session-context";
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import { I18nProvider } from "../../i18n";
import {
  agentRuntimeAvailable,
  agentRuntimeUnavailable,
} from "../../features/agent/agent-slice";
import { ProfileMenu } from "./ProfileMenu";

const queryClient = new QueryClient();

const meta = {
  title: "Components/ProfileMenu",
  component: ProfileMenu,
  decorators: [
    (Story) => (
      <Provider store={store}>
        <MemoryRouter>
          <AuthSessionProvider
            email="ofek@example.com"
            onDeleteAccount={async () => {}}
            onSignOut={() => {}}
          >
            {/* screenshot-policy: story-provider-only */}
            <QueryClientProvider client={queryClient}>
              <WorkspaceContextProvider fallbackWorkspaceIds={["development"]}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    minHeight: 220,
                  }}
                >
                  <Story />
                </div>
              </WorkspaceContextProvider>
            </QueryClientProvider>
          </AuthSessionProvider>
        </MemoryRouter>
      </Provider>
    ),
  ],
} satisfies Meta<typeof ProfileMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

// The store is shared, so each story sets the agent state it shows.
const withAgent = (available: boolean) => (Story: () => ReactNode) => {
  store.dispatch(
    available ? agentRuntimeAvailable() : agentRuntimeUnavailable(),
  );
  return <Story />;
};

export const Open: Story = {
  args: { defaultOpened: true },
  decorators: withAgent(true),
};
export const Collapsed: Story = {
  args: { defaultOpened: false },
  decorators: withAgent(true),
};

// The preview wraps stories in English; this decorator switches to Hebrew and right to left.
const hebrew = (Story: () => ReactNode) => (
  <I18nProvider initialLocale="he">
    <div dir="rtl">
      <Story />
    </div>
  </I18nProvider>
);

export const CollapsedLight: Story = {
  args: { defaultOpened: false },
  decorators: withAgent(true),
  parameters: { colorScheme: "light" },
};
export const CollapsedHebrew: Story = {
  args: { defaultOpened: false },
  decorators: [hebrew, withAgent(true)],
  parameters: { colorScheme: "light" },
};
/** The agent runtime is down, so the dynamic dashboard item is hidden. */
export const OpenAgentUnavailable: Story = {
  args: { defaultOpened: true },
  decorators: withAgent(false),
};

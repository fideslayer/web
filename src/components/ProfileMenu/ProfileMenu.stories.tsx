import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { AuthSessionProvider } from "../../auth/auth-session-context";
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import { ProfileMenu } from "./ProfileMenu";

const queryClient = new QueryClient();

const meta = {
  title: "Components/ProfileMenu",
  component: ProfileMenu,
  decorators: [
    (Story) => (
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
    ),
  ],
} satisfies Meta<typeof ProfileMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = { args: { defaultOpened: true } };
export const Collapsed: Story = { args: { defaultOpened: false } };

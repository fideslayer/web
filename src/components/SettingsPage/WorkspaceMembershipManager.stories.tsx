import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import { WorkspaceMembershipManager } from "./WorkspaceMembershipManager";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: Number.POSITIVE_INFINITY } },
});
queryClient.setQueryData(
  ["workspaces"],
  [{ id: "development", name: "Development" }],
);
queryClient.setQueryData(
  ["workspace-memberships", "development"],
  [
    { user_id: "auth0|workspace-owner", role: "owner" },
    { user_id: "auth0|release-manager", role: "member" },
  ],
);

const meta = {
  title: "Components/SettingsPage/WorkspaceMembershipManager",
  component: WorkspaceMembershipManager,
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <WorkspaceContextProvider fallbackWorkspaceIds={["development"]}>
          <div style={{ maxWidth: 760, padding: 24 }}>
            <Story />
          </div>
        </WorkspaceContextProvider>
      </QueryClientProvider>
    ),
  ],
} satisfies Meta<typeof WorkspaceMembershipManager>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Populated: Story = {};

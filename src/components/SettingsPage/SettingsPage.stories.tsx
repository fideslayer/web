import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import { EnvironmentSettings } from "./EnvironmentSettings";
import { SettingsPage } from "./SettingsPage";
import { SystemMembersManager } from "./SystemMembersManager";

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
  title: "Components/SettingsPage",
  component: SettingsPage,
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <WorkspaceContextProvider fallbackWorkspaceIds={["development"]}>
          <Story />
        </WorkspaceContextProvider>
      </QueryClientProvider>
    ),
  ],
} satisfies Meta<typeof SettingsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WorkspaceSettings: Story = {};

export const EnvironmentValidationError: Story = {
  render: () => (
    <section
      className="settings-page"
      aria-label="Environment validation error preview"
    >
      <EnvironmentSettings
        loadOnMount={false}
        initialError="Fix environment settings before saving: Environment name is required for row 1. Initial prompt is required for prod."
        initialEnvironments={[
          {
            id: "blank-name",
            systemName: "Checkout website",
            name: "",
            initialPrompt: "Run against staging.",
          },
          {
            id: "prod",
            systemName: "Primary website",
            name: "prod",
            initialPrompt: "",
            accessPolicy: {
              workspace_id: "default",
              grants: {
                view_system: [{ required: { system_role: "admin" } }],
                edit_system: [{ required: { system_role: "admin" } }],
                manage_environments: [{ required: { system_role: "admin" } }],
                trigger_run: [{ required: { system_role: "runner" } }],
                view_report: [{ required: { system_role: "viewer" } }],
                manage_access: [{ required: { system_role: "admin" } }],
              },
            },
          },
        ]}
      />
    </section>
  ),
};

export const EnvironmentCreateModal: Story = {
  render: () => (
    <section
      className="settings-page"
      aria-label="Environment create modal preview"
    >
      <EnvironmentSettings
        initialCreateModalOpen
        loadOnMount={false}
        initialEnvironments={[
          {
            id: "staging",
            systemName: "Checkout website",
            name: "staging",
            initialPrompt:
              "Run against https://staging.example.com with seeded QA users.",
          },
        ]}
      />
    </section>
  ),
};

export const SystemMembers: Story = {
  render: () => {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify([
          {
            system_id: "Checkout website",
            user_id: "owner@example.com",
            role: "owner",
          },
          {
            system_id: "Checkout website",
            user_id: "qa@example.com",
            role: "manager",
          },
          {
            system_id: "Checkout website",
            user_id: "viewer@example.com",
            role: "viewer",
          },
        ]),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    return (
      <section className="settings-page" aria-label="System members preview">
        <SystemMembersManager systemId="Checkout website" />
      </section>
    );
  },
};

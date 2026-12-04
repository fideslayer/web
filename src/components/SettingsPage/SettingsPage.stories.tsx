import { MemoryRouter } from "react-router-dom";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import { EnvironmentSettings } from "./EnvironmentSettings";
import { EnvironmentSettingsResourceState } from "./EnvironmentSettingsResourceState";
import { SettingsPage } from "./SettingsPage";
import { SystemMembersManager } from "./SystemMembersManager";

const meta = {
  title: "Components/SettingsPage",
  component: SettingsPage,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
    // screenshot-policy: nonvisual-query-rewire
    (Story) => (
      <WorkspaceContextProvider
        fallbackWorkspaces={[
          {
            archived_at: null,
            created_at: "",
            created_by: "storybook",
            id: "development",
            name: "Development workspace",
            updated_at: "",
          },
          {
            archived_at: null,
            created_at: "",
            created_by: "storybook",
            id: "production",
            name: "Production",
            updated_at: "",
          },
        ]}
      >
        <Story />
      </WorkspaceContextProvider>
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
            prompt: "Run against staging.",
          },
          {
            id: "prod",
            systemName: "Primary website",
            name: "prod",
            prompt: "",
          },
        ]}
      />
    </section>
  ),
};

export const EnvironmentSettingsUnavailable: Story = {
  render: () => (
    <section
      className="settings-page"
      aria-label="Environment settings unavailable preview"
    >
      <EnvironmentSettingsResourceState
        isRetrying={false}
        state="unavailable"
        onRetry={() => undefined}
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
            prompt:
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
export const Hebrew: Story = {
  ...WorkspaceSettings,
  parameters: { locale: "he" },
};

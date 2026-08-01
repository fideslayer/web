import type { Meta, StoryObj } from "@storybook/react-vite";
import { EnvironmentSettings } from "./EnvironmentSettings";
import { SettingsPage } from "./SettingsPage";

const meta = {
  title: "Components/SettingsPage",
  component: SettingsPage,
} satisfies Meta<typeof SettingsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WorkspaceSettings: Story = {};

export const EnvironmentValidationError: Story = {
  render: () => (
    <section className="settings-page" aria-label="Environment validation error preview">
      <EnvironmentSettings
        loadOnMount={false}
        initialError="Fix environment settings before saving: Environment name is required for row 1. Initial prompt is required for prod."
        initialEnvironments={[
          { id: "blank-name", systemName: "Checkout website", name: "", initialPrompt: "Run against staging." },
          { id: "prod", systemName: "Checkout website", name: "prod", initialPrompt: "" },
        ]}
      />
    </section>
  ),
};

export const EnvironmentCreateModal: Story = {
  render: () => (
    <section className="settings-page" aria-label="Environment create modal preview">
      <EnvironmentSettings
        initialCreateModalOpen
        loadOnMount={false}
        initialEnvironments={[
          { id: "staging", systemName: "Checkout website", name: "staging", initialPrompt: "Run against https://staging.example.com with seeded QA users." },
        ]}
      />
    </section>
  ),
};

import type { Meta, StoryObj } from "@storybook/react-vite";
import { EnvironmentManagementEditor } from "../environment-editor/EnvironmentManagementEditor";
import { EnvironmentSaveBar } from "../environment-editor/environmentSettingsView";
import "../settings-page-styles/settings-page.css";
import "../system-settings-styles/system-settings.css";

const meta = {
  title: "Components/SettingsPage/EnvironmentManagementEditor",
  component: EnvironmentManagementEditor,
  args: {
    environments: [
      {
        id: "staging",
        name: "Staging",
        prompt: "Use the staging website and test account.",
      },
    ],
    error: null,
    loading: false,
    selectedId: "staging",
    systemId: "storefront",
    onCreateEnvironment: () => undefined,
    onRemove: () => undefined,
    onSelect: () => undefined,
    onUpdate: () => undefined,
  },
  render: (args) => (
    <section className="settings-page" aria-label="Environment management">
      <div className="environment-settings-shell">
        <EnvironmentManagementEditor {...args} />
        <EnvironmentSaveBar
          managementOnly
          loading={false}
          saved={false}
          saving={false}
          onReset={() => undefined}
          onSave={() => undefined}
        />
      </div>
    </section>
  ),
} satisfies Meta<typeof EnvironmentManagementEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ManagementOnly: Story = {};
export const NoEnvironments: Story = { args: { environments: [] } };

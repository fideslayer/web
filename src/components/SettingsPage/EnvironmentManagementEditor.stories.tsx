import type { Meta, StoryObj } from "@storybook/react-vite";
import { EnvironmentManagementEditor } from "./EnvironmentManagementEditor";
import { EnvironmentSaveBar } from "./environmentSettingsView";
import "./settings-page.css";
import "./system-settings.css";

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
    systemName: "Storefront",
    systems: [],
    onCreateEnvironment: () => undefined,
    onRemove: () => undefined,
    onSelect: () => undefined,
    onSystemRename: () => undefined,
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

export const SearchCatalogDesktop: Story = {
  args: {
    environments: [
      {
        id: "development",
        name: "Development",
        prompt: "Use the local development environment.",
      },
      {
        id: "staging",
        name: "Staging",
        prompt: "Use the staging website and test account.",
      },
      {
        id: "production",
        name: "Production",
        prompt: "Use the production website with care.",
      },
    ],
  },
};

export const SearchCatalogMobile: Story = {
  args: SearchCatalogDesktop.args,
  render: (args) => (
    <section
      className="settings-page"
      aria-label="Environment management"
      style={{ maxWidth: "22.5rem" }}
    >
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
};

export const SearchResult: Story = {
  ...SearchCatalogDesktop,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Search environments" }),
      "prod",
    );
  },
};

export const SearchNoMatches: Story = {
  ...SearchCatalogMobile,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Search environments" }),
      "missing",
    );
  },
};

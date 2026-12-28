import { MemoryRouter } from "react-router-dom";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AuthSessionProvider } from "../../../auth/session/auth-session-context";
import { WorkspaceCreationLink } from "../../../app/user-settings/workspace-creation-link";
import { UserSettingsPage } from "../user-settings/UserSettingsPage";

const meta = {
  title: "Components/UserSettingsPage",
  component: UserSettingsPage,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <AuthSessionProvider
          email="ofek@example.com"
          userId="auth0|ofek"
          onDeleteAccount={async () => {}}
          onSignOut={() => {}}
        >
          <Story />
        </AuthSessionProvider>
      </MemoryRouter>
    ),
  ],
  args: {
    onThemeChange: () => undefined,
  },
} satisfies Meta<typeof UserSettingsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Dark: Story = {
  args: {
    theme: "dark",
  },
};

export const Light: Story = {
  parameters: { colorScheme: "light" },
  args: {
    theme: "light",
  },
};

export const DevModeEnabled: Story = {
  args: {
    initialDevMode: true,
    theme: "dark",
  },
};

export const WorkspaceCreation: Story = {
  args: {
    theme: "dark",
  },
  render: () => (
    <WorkspaceCreationLink
      authSession={{
        email: "ofek@example.com",
        userId: "auth0|ofek",
        onDeleteAccount: async () => {},
        onSignOut: () => {},
      }}
    />
  ),
};

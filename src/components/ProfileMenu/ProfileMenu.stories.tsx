import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import { AuthSessionProvider } from "../../auth/auth-session-context";
import { ProfileMenu } from "./ProfileMenu";

const meta = {
  title: "Components/ProfileMenu",
  component: ProfileMenu,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <AuthSessionProvider
          email="ofek@example.com"
          userId="auth0|ofek"
          onDeleteAccount={async () => {}}
          onSignOut={() => {}}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              minHeight: 220,
            }}
          >
            <Story />
          </div>
        </AuthSessionProvider>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof ProfileMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = { args: { defaultOpened: true } };
export const Collapsed: Story = { args: { defaultOpened: false } };

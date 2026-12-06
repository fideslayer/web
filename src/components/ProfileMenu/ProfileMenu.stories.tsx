import type { Meta, StoryObj } from "@storybook/react-vite";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { store } from "../../app/store";
import { AuthSessionProvider } from "../../auth/auth-session-context";
import { agentRuntimeAvailable } from "../../features/agent/agent-slice";
import { ProfileMenu } from "./ProfileMenu";

store.dispatch(agentRuntimeAvailable());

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
      </Provider>
    ),
  ],
} satisfies Meta<typeof ProfileMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = { args: { defaultOpened: true } };
export const Collapsed: Story = { args: { defaultOpened: false } };

import type { Meta, StoryObj } from "@storybook/react-vite";
import { SystemMembersResourceState } from "./SystemMembersResourceState";

const meta = {
  title: "Components/SettingsPage/SystemMembersResourceState",
  component: SystemMembersResourceState,
} satisfies Meta<typeof SystemMembersResourceState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unavailable: Story = {
  args: {
    isRetrying: false,
    onRetry: () => undefined,
    state: "unavailable",
  },
  render: (args) => (
    <section
      className="settings-page"
      aria-label="System members unavailable preview"
    >
      <SystemMembersResourceState {...args} />
    </section>
  ),
};

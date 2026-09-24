import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConversationWriteGrantsView } from "./ConversationWriteGrantsView";

const meta = {
  title: "Components/ConversationWriteGrants",
  component: ConversationWriteGrantsView,
  args: {
    tools: ["create_system", "update_flow"],
    pending: false,
    disabled: false,
    error: false,
    onRevoke: () => {},
  },
} satisfies Meta<typeof ConversationWriteGrantsView>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Granted: Story = {};
export const DashboardCompact: Story = {
  decorators: [
    (Story) => (
      <div className="dynamic-dashboard-grid">
        <div className="spg-stage">
          <Story />
        </div>
      </div>
    ),
  ],
};
export const Empty: Story = { args: { tools: [] } };
export const Revoking: Story = { args: { pending: true } };
export const RevokeFailed: Story = { args: { error: true } };

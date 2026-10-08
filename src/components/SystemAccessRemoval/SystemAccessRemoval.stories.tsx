import type { Meta, StoryObj } from "@storybook/react-vite";
import { SystemAccessRemoveMemberConfirmation } from "../../app/systems/[systemId]/settings/SystemAccessRemoveMemberConfirmation";

const meta = {
  title: "Systems/Settings/Remove member access",
  component: SystemAccessRemoveMemberConfirmation,
} satisfies Meta<typeof SystemAccessRemoveMemberConfirmation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LongMemberIdentifier: Story = {
  args: {
    isPending: false,
    onCancel: () => undefined,
    onConfirm: async (_userId: string) => undefined,
    userId:
      "auth0|a-very-long-member-identifier-that-wraps-on-narrow-mobile-screens@example.com",
  },
};

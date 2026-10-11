import type { Meta, StoryObj } from "@storybook/react-vite";
import { SystemAccessMemberList } from "../../app/systems/[systemId]/settings/SystemAccessMemberList";

const meta = {
  title: "Systems/Settings/Member search",
  component: SystemAccessMemberList,
} satisfies Meta<typeof SystemAccessMemberList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Members: Story = {
  args: {
    isSaving: false,
    members: [
      { system_id: "alpha", user_id: "auth0|Alice", role: "owner" },
      { system_id: "alpha", user_id: "auth0|Bob", role: "viewer" },
      {
        system_id: "alpha",
        user_id:
          "auth0|a-long-teammate-identifier-that-must-wrap-on-small-mobile-screens@example.com",
        role: "manager",
      },
    ],
    onRemove: () => undefined,
    onUpdateRole: () => undefined,
    roleOptions: [
      { value: "owner", label: "Owner" },
      { value: "manager", label: "Manager" },
      { value: "viewer", label: "Viewer" },
    ],
  },
};

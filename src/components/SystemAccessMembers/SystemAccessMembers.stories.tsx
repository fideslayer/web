import type { Meta, StoryObj } from "@storybook/react-vite";
import { SystemAccessMemberList } from "../../app/systems/[systemId]/settings/SystemAccessMemberList";

const meta = {
  title: "Systems/Settings/Find teammates",
  component: SystemAccessMemberList,
} satisfies Meta<typeof SystemAccessMemberList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    isSaving: false,
    onRemove: () => undefined,
    onUpdateRole: () => undefined,
    roleOptions: [
      { value: "owner", label: "Owner" },
      { value: "manager", label: "Manager" },
      { value: "viewer", label: "Viewer" },
    ],
    members: [
      { system_id: "system-alpha", user_id: "auth0|owner", role: "owner" },
      { system_id: "system-alpha", user_id: "auth0|manager", role: "manager" },
      {
        system_id: "system-alpha",
        user_id:
          "auth0|a-very-long-teammate-identifier-for-mobile-layout@example.test",
        role: "viewer",
      },
    ],
  },
};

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
      { system_id: "system-a", user_id: "auth0|ada", role: "owner" },
      { system_id: "system-a", user_id: "auth0|morgan", role: "manager" },
      { system_id: "system-a", user_id: "auth0|viewer", role: "viewer" },
    ],
    onRemove: () => undefined,
    onUpdateRole: () => undefined,
    roleOptions: [
      { label: "Owner", value: "owner" },
      { label: "Manager", value: "manager" },
      { label: "Viewer", value: "viewer" },
    ],
  },
};

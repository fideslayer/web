import type { Meta, StoryObj } from "@storybook/react-vite";
import { SystemAccessMemberDirectory } from "../../app/systems/[systemId]/settings/SystemAccessMemberDirectory";

const meta = {
  title: "Systems/Settings/Member directory",
  component: SystemAccessMemberDirectory,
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
      { system_id: "demo", user_id: "auth0|alex", role: "owner" },
      { system_id: "demo", user_id: "auth0|sam", role: "manager" },
      {
        system_id: "demo",
        user_id:
          "auth0|a-very-long-teammate-identifier-that-must-wrap-on-mobile@example.com",
        role: "viewer",
      },
    ],
  },
} satisfies Meta<typeof SystemAccessMemberDirectory>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { members: [] } };

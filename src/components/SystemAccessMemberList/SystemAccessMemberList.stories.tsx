import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { SystemAccessMemberList } from "../../app/systems/[systemId]/settings/SystemAccessMemberList";

const meta = {
  title: "Systems/Settings/Member search",
  component: SystemAccessMemberList,
  decorators: [
    (Story) => (
      <I18nProvider initialLocale="en">
        <Story />
      </I18nProvider>
    ),
  ],
} satisfies Meta<typeof SystemAccessMemberList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Members: Story = {
  args: {
    isSaving: false,
    members: [
      { system_id: "storefront", user_id: "auth0|alex", role: "owner" },
      {
        system_id: "storefront",
        user_id: "auth0|long-member-identifier@example.com",
        role: "viewer",
      },
    ],
    onRemove: () => undefined,
    onUpdateRole: () => undefined,
    roleOptions: [
      { label: "Owner", value: "owner" },
      { label: "Manager", value: "manager" },
      { label: "Viewer", value: "viewer" },
    ],
    systemId: "storefront",
  },
};

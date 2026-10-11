import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { SystemAccessMemberList } from "../../app/systems/[systemId]/settings/SystemAccessMemberList";

const members = [
  { system_id: "system-alpha", user_id: "auth0|alice", role: "owner" as const },
  {
    system_id: "system-alpha",
    user_id: "auth0|marta",
    role: "manager" as const,
  },
  {
    system_id: "system-alpha",
    user_id: "auth0|viewer",
    role: "viewer" as const,
  },
];
const roleOptions = [
  { label: "Owner", value: "owner" },
  { label: "Manager", value: "manager" },
  { label: "Viewer", value: "viewer" },
];

const meta = {
  title: "Systems/Settings/SystemAccessMemberSearch",
  component: SystemAccessMemberList,
  decorators: [
    (Story) => (
      <I18nProvider initialLocale="en">
        <Story />
      </I18nProvider>
    ),
  ],
  args: {
    isSaving: false,
    members,
    onRemove: () => undefined,
    onUpdateRole: () => undefined,
    roleOptions,
  },
} satisfies Meta<typeof SystemAccessMemberList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

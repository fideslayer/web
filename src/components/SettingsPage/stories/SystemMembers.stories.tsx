import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { I18nProvider } from "../../../i18n";
import "../settings-page-styles/settings-page.css";
import "../system-settings-styles/system-settings.css";
import { SystemMembersManager } from "../system-members/SystemMembersManager";

const meta = {
  title: "Components/SettingsPage/SystemMembers",
  component: SystemMembersManager,
  args: { systemId: "Checkout website" },
  decorators: [
    (Story) => {
      globalThis.fetch = async () =>
        new Response(
          JSON.stringify([
            {
              system_id: "Checkout website",
              user_id: "owner@example.com",
              role: "owner",
            },
            {
              system_id: "Checkout website",
              user_id: "qa@example.com",
              role: "manager",
            },
            {
              system_id: "Checkout website",
              user_id: "viewer@example.com",
              role: "viewer",
            },
          ]),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      return (
        <section className="settings-page" aria-label="System members preview">
          <Story />
        </section>
      );
    },
  ],
} satisfies Meta<typeof SystemMembersManager>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SystemMembers: Story = {};

export const SystemMembersLight: Story = {
  parameters: { colorScheme: "light" },
};

// The preview wraps stories in English; this decorator switches the text to Hebrew, right to left.
const hebrew = (Story: () => ReactNode) => (
  <I18nProvider initialLocale="he">
    <div dir="rtl">
      <Story />
    </div>
  </I18nProvider>
);

export const SystemMembersHebrew: Story = {
  parameters: { colorScheme: "light" },
  decorators: [hebrew],
};

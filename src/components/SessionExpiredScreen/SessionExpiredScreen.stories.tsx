import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { SessionExpiredScreen } from "./SessionExpiredScreen";

const meta = {
  title: "Auth/Session Expired",
  component: SessionExpiredScreen,
  args: {
    onSignIn: () => undefined,
    onDifferentAccount: () => undefined,
  },
} satisfies Meta<typeof SessionExpiredScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Hebrew: Story = {
  render: (args) => (
    <I18nProvider initialLocale="he">
      <SessionExpiredScreen {...args} />
    </I18nProvider>
  ),
};

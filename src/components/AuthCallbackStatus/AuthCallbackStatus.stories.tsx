import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { AuthCallbackStatus } from "../../auth/callback/AuthCallbackStatus";
import { I18nProvider } from "../../i18n";

const meta = {
  title: "Auth/Callback Status",
  component: AuthCallbackStatus,
  parameters: { colorScheme: "light" },
} satisfies Meta<typeof AuthCallbackStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FinishingSignIn: Story = {};

export const FinishingSignInDark: Story = {
  parameters: { colorScheme: "dark" },
};

// The preview wraps stories in English; this decorator switches to Hebrew and right to left.
const hebrew = (Story: () => ReactNode) => (
  <I18nProvider initialLocale="he">
    <div dir="rtl">
      <Story />
    </div>
  </I18nProvider>
);

export const FinishingSignInHebrew: Story = {
  decorators: [hebrew],
};

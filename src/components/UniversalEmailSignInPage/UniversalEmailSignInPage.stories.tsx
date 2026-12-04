import type { Meta, StoryObj } from "@storybook/react-vite";
import { UniversalEmailSignIn } from "../../auth/UniversalEmailSignIn";
import { I18nProvider } from "../../i18n";

const meta = {
  title: "Auth/Universal Email Sign In",
  component: UniversalEmailSignIn,
} satisfies Meta<typeof UniversalEmailSignIn>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EmailSignIn: Story = {
  args: { loginWithRedirect: () => Promise.resolve() },
};

export const LinkSent: Story = {
  args: { loginWithRedirect: () => Promise.resolve(), initialLinkSent: true },
};

export const LinkSentHebrew: Story = {
  ...LinkSent,
  render: (args) => (
    <I18nProvider initialLocale="he">
      <UniversalEmailSignIn {...args} />
    </I18nProvider>
  ),
};

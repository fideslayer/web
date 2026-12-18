import type { Meta, StoryObj } from "@storybook/react-vite";
import { UniversalEmailSignIn } from "../../auth/universal-email-sign-in/UniversalEmailSignIn";
import { I18nProvider } from "../../i18n";

const meta = {
  title: "Auth/Universal Email Sign In/Last sign-in",
  component: UniversalEmailSignIn,
  parameters: { colorScheme: "light", layout: "fullscreen" },
} satisfies Meta<typeof UniversalEmailSignIn>;

export default meta;
type Story = StoryObj<typeof meta>;

const loginWithRedirect = () => Promise.resolve();
const acme = "dev@acme.dev";
const gmail = "dev@gmail.com";
const lastUsed = { method: "email" as const, email: acme };

// Figma D7 state A: nothing saved on this device, so the field starts empty.
export const FirstVisit: Story = {
  args: { loginWithRedirect, lastSignIn: null },
};

// Figma D7 state B: the saved email prefills the field and shows LAST USED.
export const WelcomeBack: Story = {
  args: { loginWithRedirect, lastSignIn: lastUsed },
};

// The field holds another email, so the LAST USED tag is gone.
export const WelcomeBackEdited: Story = {
  args: { loginWithRedirect, lastSignIn: lastUsed, initialEmail: gmail },
};

export const FirstVisitDark: Story = {
  ...FirstVisit,
  parameters: { colorScheme: "dark" },
};

export const WelcomeBackDark: Story = {
  ...WelcomeBack,
  parameters: { colorScheme: "dark" },
};

export const FirstVisitHebrew: Story = {
  ...FirstVisit,
  render: (args) => (
    <I18nProvider initialLocale="he">
      <UniversalEmailSignIn {...args} />
    </I18nProvider>
  ),
};

export const WelcomeBackHebrew: Story = {
  ...WelcomeBack,
  render: (args) => (
    <I18nProvider initialLocale="he">
      <UniversalEmailSignIn {...args} />
    </I18nProvider>
  ),
};

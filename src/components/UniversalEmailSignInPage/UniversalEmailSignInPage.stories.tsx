import type { Meta, StoryObj } from "@storybook/react-vite";
import { UniversalEmailSignIn } from "../../auth/universal-email-sign-in/UniversalEmailSignIn";
import { I18nProvider } from "../../i18n";

const meta = {
  title: "Auth/Universal Email Sign In",
  component: UniversalEmailSignIn,
  parameters: { colorScheme: "light", layout: "fullscreen" },
} satisfies Meta<typeof UniversalEmailSignIn>;

export default meta;
type Story = StoryObj<typeof meta>;

const loginWithRedirect = () => Promise.resolve();
const acme = "dev@acme.dev";
// A known mail domain shows the green "Open inbox" button.
const gmail = "dev@gmail.com";

// Figma 214:2715 / 214:2745: a filled field that is not focused, so the options stay hidden.
export const Idle: Story = {
  args: { loginWithRedirect, initialEmail: acme },
};

export const Active: Story = {
  args: { loginWithRedirect, initialEmail: acme },
  // The view loads lazily, so wait for the field before focusing it.
  play: async ({ canvasElement }) => {
    for (let tries = 0; tries < 100; tries += 1) {
      const input = canvasElement.querySelector("input");
      if (input) {
        input.focus();
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  },
};

export const Sending: Story = {
  args: { loginWithRedirect, initialEmail: acme, initialPhase: "sending" },
};

export const LinkSent: Story = {
  args: { loginWithRedirect, initialEmail: gmail, initialLinkSent: true },
};

export const LinkSentOtherDomain: Story = {
  ...LinkSent,
  args: { ...LinkSent.args, initialEmail: acme },
};

// Back from the code entry with "Use a different email" (Figma D5 214:3134).
export const DifferentEmail: Story = {
  args: { loginWithRedirect, initialDifferentEmail: true },
};

export const DifferentEmailHebrew: Story = {
  ...DifferentEmail,
  render: (args) => (
    <I18nProvider initialLocale="he">
      <UniversalEmailSignIn {...args} />
    </I18nProvider>
  ),
};

export const SendError: Story = {
  args: { loginWithRedirect, initialEmail: acme, initialPhase: "error" },
};

export const IdleDark: Story = {
  ...Idle,
  parameters: { colorScheme: "dark" },
};

export const ActiveDark: Story = {
  ...Active,
  parameters: { colorScheme: "dark" },
};

export const SendingDark: Story = {
  ...Sending,
  parameters: { colorScheme: "dark" },
};

export const LinkSentDark: Story = {
  ...LinkSent,
  parameters: { colorScheme: "dark" },
};

export const SendErrorDark: Story = {
  ...SendError,
  parameters: { colorScheme: "dark" },
};

export const IdleHebrew: Story = {
  ...Idle,
  render: (args) => (
    <I18nProvider initialLocale="he">
      <UniversalEmailSignIn {...args} />
    </I18nProvider>
  ),
};

export const LinkSentHebrew: Story = {
  ...LinkSent,
  render: (args) => (
    <I18nProvider initialLocale="he">
      <UniversalEmailSignIn {...args} />
    </I18nProvider>
  ),
};

export const SendErrorHebrew: Story = {
  ...SendError,
  render: (args) => (
    <I18nProvider initialLocale="he">
      <UniversalEmailSignIn {...args} />
    </I18nProvider>
  ),
};

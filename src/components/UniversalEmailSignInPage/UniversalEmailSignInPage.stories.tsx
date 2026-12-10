import type { Meta, StoryObj } from "@storybook/react-vite";
import { UniversalEmailSignIn } from "../../auth/UniversalEmailSignIn";
import { I18nProvider } from "../../i18n";

const meta = {
  title: "Auth/Universal Email Sign In",
  component: UniversalEmailSignIn,
  parameters: { colorScheme: "light" },
} satisfies Meta<typeof UniversalEmailSignIn>;

export default meta;
type Story = StoryObj<typeof meta>;

const loginWithRedirect = () => Promise.resolve();
const acme = "dev@acme.dev";
// A known mail domain shows the green "Open inbox" button.
const gmail = "dev@gmail.com";

export const Idle: Story = {
  args: { loginWithRedirect },
};

export const Active: Story = {
  args: { loginWithRedirect, initialEmail: acme },
  play: ({ canvasElement }) => {
    canvasElement.querySelector("input")?.focus();
  },
};

export const Sending: Story = {
  args: { loginWithRedirect, initialEmail: acme, initialPhase: "sending" },
};

export const LinkSent: Story = {
  args: { loginWithRedirect, initialEmail: gmail, initialLinkSent: true },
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

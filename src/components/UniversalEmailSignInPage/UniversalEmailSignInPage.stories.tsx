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

const neverResolves = () => new Promise<void>(() => {});
const rejects = () => Promise.reject(new Error("Send failed."));

// Fills the controlled email input the way a user would, so React sees the change.
function fillEmail(canvasElement: HTMLElement) {
  const input = canvasElement.querySelector("input");
  if (!input) return null;
  const setValue = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set;
  setValue?.call(input, "dev@acme.dev");
  input.dispatchEvent(new Event("input", { bubbles: true }));
  return input;
}

function clickButton(canvasElement: HTMLElement, name: string) {
  const button = Array.from(canvasElement.querySelectorAll("button")).find(
    (candidate) => candidate.textContent?.trim().startsWith(name),
  );
  button?.click();
}

export const Idle: Story = {
  args: { loginWithRedirect: () => Promise.resolve() },
};

export const Active: Story = {
  args: { loginWithRedirect: () => Promise.resolve() },
  play: ({ canvasElement }) => {
    fillEmail(canvasElement)?.focus();
  },
};

export const Sending: Story = {
  args: { loginWithRedirect: neverResolves },
  play: ({ canvasElement }) => {
    fillEmail(canvasElement);
    clickButton(canvasElement, "Email me a link");
  },
};

export const LinkSent: Story = {
  args: { loginWithRedirect: () => Promise.resolve(), initialLinkSent: true },
};

export const SendError: Story = {
  args: { loginWithRedirect: rejects },
  play: ({ canvasElement }) => {
    fillEmail(canvasElement);
    clickButton(canvasElement, "Email me a link");
  },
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

import type { Meta, StoryObj } from "@storybook/react-vite";
import { EmailCodeEntryView } from "../../auth/email-code-entry/EmailCodeEntryView";
import type { EmailCodeStatus } from "../../auth/email-code-entry/EmailCodeStatusLine";
import { I18nProvider } from "../../i18n";

const noop = () => undefined;

const meta = {
  title: "Auth/EmailCodeEntryPage",
  component: EmailCodeEntryView,
  parameters: { colorScheme: "light", layout: "fullscreen" },
  args: {
    email: "dev@acme.dev",
    status: "idle",
    code: "",
    cooldownSeconds: 0,
    onCodeChange: noop,
    onResend: noop,
    onUseDifferentEmail: noop,
  },
} satisfies Meta<typeof EmailCodeEntryView>;

export default meta;
type Story = StoryObj<typeof meta>;

const FILLED = "482193";
const PARTIAL = "48219";

function storyFor(status: EmailCodeStatus, code: string, cooldownSeconds = 0) {
  return {
    args: { status, code, cooldownSeconds },
  } satisfies Story;
}

// Light and dark, one story per state. Figma: 98:6912, 98:6997, 98:7042, 209:3556, 209:3682, 209:3800.
export const EntryLight: Story = storyFor("idle", "");
export const EntryDark: Story = {
  ...storyFor("idle", ""),
  parameters: { colorScheme: "dark" },
};

export const ResendLight: Story = storyFor("sent", FILLED);
export const ResendDark: Story = {
  ...storyFor("sent", FILLED),
  parameters: { colorScheme: "dark" },
};

export const WrongCodeLight: Story = storyFor("wrong", FILLED);
export const WrongCodeDark: Story = {
  ...storyFor("wrong", FILLED),
  parameters: { colorScheme: "dark" },
};

export const VerifyingLight: Story = storyFor("verifying", PARTIAL);
export const VerifyingDark: Story = {
  ...storyFor("verifying", PARTIAL),
  parameters: { colorScheme: "dark" },
};

export const CodeExpiredLight: Story = storyFor("expired", "", 0);
export const CodeExpiredDark: Story = {
  ...storyFor("expired", "", 0),
  parameters: { colorScheme: "dark" },
};

export const TooManyAttemptsLight: Story = storyFor("tooMany", "");
export const TooManyAttemptsDark: Story = {
  ...storyFor("tooMany", ""),
  parameters: { colorScheme: "dark" },
};

export const GenericErrorLight: Story = storyFor("error", FILLED);

export const CoolingDownLight: Story = storyFor("sent", FILLED, 27);

// Hebrew: same wrong-code state, rendered in the he locale.
export const WrongCodeHebrew: Story = {
  ...storyFor("wrong", FILLED),
  decorators: [
    (Story) => (
      <I18nProvider initialLocale="he">
        <Story />
      </I18nProvider>
    ),
  ],
};

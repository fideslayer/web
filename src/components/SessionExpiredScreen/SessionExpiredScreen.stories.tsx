import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { SessionExpiredScreen } from "./SessionExpiredScreen";

const meta = {
  title: "Auth/Session Expired",
  component: SessionExpiredScreen,
  parameters: { colorScheme: "light", layout: "fullscreen" },
  args: {
    onSignIn: () => undefined,
    onDifferentAccount: () => undefined,
    returnTo: "/runs/example",
  },
} satisfies Meta<typeof SessionExpiredScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  render: (args) => (
    <I18nProvider initialLocale="he">
      <SessionExpiredScreen {...args} />
    </I18nProvider>
  ),
};

// Why state expanded, from the Figma node 242:1362 (light) and 242:1407 (dark).
export const WhyExpanded: Story = {
  play: async ({ canvasElement }) => {
    canvasElement
      .querySelector<HTMLButtonElement>(".session-expired-disclosure")
      ?.click();
  },
};

export const WhyExpandedDark: Story = {
  ...WhyExpanded,
  parameters: { colorScheme: "dark" },
};

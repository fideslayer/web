import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { I18nProvider } from "../../../i18n";
import { AgentScreenshotFixture } from "../AgentScreenshotFixture";
import { UserFacingAgentShell } from "../UserFacingAgentShell";

const meta = {
  title: "Agent/UserFacingAgent header",
  component: UserFacingAgentShell,
  parameters: { layout: "fullscreen", colorScheme: "light" },
  args: { children: <AgentScreenshotFixture />, onNewThread: () => {} },
  render: (args) => (
    <div className="agent-story-frame">
      <UserFacingAgentShell {...args} />
    </div>
  ),
} satisfies Meta<typeof UserFacingAgentShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const HeaderLight: Story = {};

export const HeaderDark: Story = {
  parameters: { colorScheme: "dark" },
};

// The preview wraps stories in English; this decorator switches the text to Hebrew, right to left.
const hebrew = (Story: () => ReactNode) => (
  <I18nProvider initialLocale="he">
    <div dir="rtl">
      <Story />
    </div>
  </I18nProvider>
);

export const HeaderHebrew: Story = {
  decorators: [hebrew],
};

// 390 px phone width with a 16 px gutter on each side. The shell renders without the 20 rem story frame.
export const HeaderPhone: Story = {
  render: (args) => (
    <div
      style={{
        boxSizing: "border-box",
        maxWidth: "100%",
        padding: "1rem",
        width: "24.375rem",
      }}
    >
      <UserFacingAgentShell {...args} />
    </div>
  ),
};

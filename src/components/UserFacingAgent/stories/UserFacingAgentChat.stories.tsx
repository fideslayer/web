import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { HttpAgent } from "@ag-ui/client";
import { CopilotChatView, CopilotKit } from "@copilotkit/react-core/v2";
import { I18nProvider } from "../../../i18n";
import { AgentScreenshotFixture } from "../AgentScreenshotFixture";
import { UserFacingAgentShell } from "../UserFacingAgentShell";

const meta = {
  title: "Agent/UserFacingAgent chat",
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

export const ChatLight: Story = {};

export const ChatDark: Story = {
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

export const ChatHebrew: Story = {
  decorators: [hebrew],
};

// 390 px phone width with a 16 px gutter on each side. The shell renders without the 20 rem story frame.
export const ChatPhone: Story = {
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

// CopilotKit's own chat chrome, with fixed messages and no runtime. Its radii are squared in agent-surface.css.
const chromeMessages = [
  {
    id: "user-1",
    role: "user" as const,
    content: "Where are my active Systems?",
  },
  {
    id: "agent-1",
    role: "assistant" as const,
    content:
      "I can help you find `Systems`, Flows, Runs and Evidence.\n\n```ts\nconst count = 1;\n```\n\n| Name | Status |\n| --- | --- |\n| Ozen | Ready |",
  },
];

const chromeMessagesHe = [
  { id: "user-1", role: "user" as const, content: "איפה המערכות הפעילות שלי?" },
  {
    id: "agent-1",
    role: "assistant" as const,
    content:
      "אני יכול לעזור למצוא מערכות, זרימות, ריצות וראיות.\n\n```ts\nconst count = 1;\n```\n\n| שם | סטטוס |\n| --- | --- |\n| Ozen | מוכן |",
  },
];

const copilotChrome = (messages: typeof chromeMessages, dir?: "rtl") => (
  <CopilotKit
    agents__unsafe_dev_only={{
      default: new HttpAgent({
        agentId: "default",
        url: "http://localhost/agent",
      }),
    }}
    enableInspector={false}
    showDevConsole={false}
  >
    <div className="agent-story-frame" dir={dir}>
      <CopilotChatView messages={messages} />
    </div>
  </CopilotKit>
);

export const CopilotChromeLight: Story = {
  render: () => copilotChrome(chromeMessages),
};

export const CopilotChromeDark: Story = {
  parameters: { colorScheme: "dark" },
  render: () => copilotChrome(chromeMessages),
};

export const CopilotChromeHebrew: Story = {
  render: () => (
    <I18nProvider initialLocale="he">
      {copilotChrome(chromeMessagesHe, "rtl")}
    </I18nProvider>
  ),
};

// Markdown reply with inline code and an image: the Streamdown rules in agent-surface.css. The fenced block is kept for a CopilotKit build that renders code-block; 1.66.2 renders it inline.
const markdownMessages = [
  { id: "user-1", role: "user" as const, content: "Show me a sample." },
  {
    id: "agent-1",
    role: "assistant" as const,
    content:
      "Use `Systems` for the list.\n\n```ts\nconst count = 1;\n```\n\n![Logo](/brand/logo-mark-small.svg)",
  },
];

export const CopilotChromeMarkdown: Story = {
  render: () => copilotChrome(markdownMessages),
};

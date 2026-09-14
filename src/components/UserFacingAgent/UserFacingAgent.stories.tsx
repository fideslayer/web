import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { AgentScreenshotFixture } from "./AgentScreenshotFixture";
import { AgentRuntimeUnavailable } from "./AgentRuntimeUnavailable/AgentRuntimeUnavailable";
import { UserFacingAgentShell } from "./UserFacingAgentShell";

const meta = {
  title: "Agent/UserFacingAgent",
  component: UserFacingAgentShell,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof UserFacingAgentShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AssistantUnavailable: Story = {
  args: { children: null },
  render: () => (
    <I18nProvider initialLocale="en">
      <div className="agent-story-frame">
        <AgentRuntimeUnavailable onReconnect={() => {}} status="unavailable" />
      </div>
    </I18nProvider>
  ),
};

export const Default: Story = {
  args: { children: <AgentScreenshotFixture /> },
  render: (args) => (
    <div className="agent-story-frame">
      <UserFacingAgentShell {...args} />
    </div>
  ),
};

export const ConsentDenied: Story = {
  args: { children: null },
  render: () => (
    <I18nProvider initialLocale="en">
      <div className="agent-story-frame">
        <AgentRuntimeUnavailable
          onReconnect={() => {}}
          status="consent-required"
        />
      </div>
    </I18nProvider>
  ),
};

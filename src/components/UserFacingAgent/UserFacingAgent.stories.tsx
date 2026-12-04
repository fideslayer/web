import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { DynamicDashboardGrid } from "../../app/dynamic-dashboard/DynamicDashboardGrid";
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
  args: { children: <AgentScreenshotFixture />, onNewThread: () => {} },
  render: (args) => (
    <div className="agent-story-frame">
      <UserFacingAgentShell {...args} />
    </div>
  ),
};

export const DynamicDashboard: Story = {
  args: { ...Default.args },
  render: (args) => (
    <I18nProvider initialLocale="en">
      <DynamicDashboardGrid>
        <UserFacingAgentShell {...args} />
      </DynamicDashboardGrid>
    </I18nProvider>
  ),
};

export const DynamicDashboardClocks: Story = {
  args: { ...Default.args },
  render: (args) => (
    <I18nProvider initialLocale="en">
      <DynamicDashboardGrid
        blocks={[
          { id: "utc", type: "clock", home: "11", timeZone: "UTC" },
          {
            id: "new-york",
            type: "clock",
            home: "14",
            timeZone: "America/New_York",
          },
        ]}
      >
        <UserFacingAgentShell {...args} />
      </DynamicDashboardGrid>
    </I18nProvider>
  ),
};

export const Responding: Story = {
  ...Default,
  args: { ...Default.args, newThreadDisabled: true },
};

export const Mobile: Story = {
  args: { ...Default.args },
  render: (args) => (
    <div
      className="agent-story-frame"
      style={{ width: "22.5rem", maxWidth: "100%" }}
    >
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

export const Hebrew: Story = {
  ...Default,
  name: "Hebrew",
  parameters: { locale: "he" },
};

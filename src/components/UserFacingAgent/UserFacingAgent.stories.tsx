import type { Meta, StoryObj } from "@storybook/react-vite";
import "../../agent/agent-assistant.css";
import { AgentScreenshotFixture } from "../../agent/AgentScreenshotFixture";
import { UserFacingAgentShell } from "../../agent/UserFacingAgentShell";

const meta = {
  title: "Agent/UserFacingAgent",
  component: UserFacingAgentShell,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof UserFacingAgentShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { children: <AgentScreenshotFixture /> },
  render: (args) => (
    <div className="agent-story-frame">
      <UserFacingAgentShell {...args} />
    </div>
  ),
};

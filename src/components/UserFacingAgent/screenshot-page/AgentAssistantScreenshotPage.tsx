import { AgentScreenshotFixture } from "../AgentScreenshotFixture";
import { UserFacingAgentShell } from "../UserFacingAgentShell";

export function AgentAssistantScreenshotPage() {
  return (
    <div className="agent-assistant-page">
      <UserFacingAgentShell onNewThread={() => {}}>
        <AgentScreenshotFixture />
      </UserFacingAgentShell>
    </div>
  );
}

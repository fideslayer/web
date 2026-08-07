import { CopilotChat } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import { AgentScreenshotFixture } from "./AgentScreenshotFixture";
import { UserFacingAgentShell } from "./UserFacingAgentShell";

const screenshotMode = import.meta.env.VITE_SCREENSHOT_MODE === "true";

export function UserFacingAgent() {
  return (
    <UserFacingAgentShell>
      {screenshotMode ? <AgentScreenshotFixture /> : <CopilotChat agentId="default" attachments={{ enabled: false }} />}
    </UserFacingAgentShell>
  );
}

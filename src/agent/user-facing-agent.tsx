import { CopilotChat } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import { AgentScreenshotFixture } from "./AgentScreenshotFixture";
import { UserFacingAgentShell } from "./UserFacingAgentShell";

import { screenshotMode } from "../env";

export function UserFacingAgent() {
  return (
    <UserFacingAgentShell>
      {screenshotMode ? <AgentScreenshotFixture /> : <CopilotChat agentId="default" attachments={{ enabled: false }} />}
    </UserFacingAgentShell>
  );
}

import { AgentChatView } from "../../agent/AgentChatView";
import { CopilotChat } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import { screenshotMode } from "../../env";
import { AgentProductActionResults } from "./AgentProductActionResults";
import { AgentScreenshotFixture } from "./AgentScreenshotFixture";
import { UserFacingAgentShell } from "./UserFacingAgentShell";

export function UserFacingAgent() {
  return (
    <UserFacingAgentShell>
      {!screenshotMode ? <AgentProductActionResults /> : null}
      {screenshotMode ? (
        <AgentScreenshotFixture />
      ) : (
        <CopilotChat
          chatView={AgentChatView}
          agentId="default"
          attachments={{ enabled: false }}
        />
      )}
    </UserFacingAgentShell>
  );
}

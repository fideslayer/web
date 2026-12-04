import { CopilotChatConfigurationProvider } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import { screenshotMode } from "../../env";
import { AgentScreenshotFixture } from "./AgentScreenshotFixture";
import { UserFacingAgentConversation } from "./UserFacingAgentConversation";
import { UserFacingAgentShell } from "./UserFacingAgentShell";

export function UserFacingAgent() {
  if (screenshotMode) {
    return (
      <UserFacingAgentShell onNewThread={() => {}}>
        <AgentScreenshotFixture />
      </UserFacingAgentShell>
    );
  }
  return (
    <CopilotChatConfigurationProvider agentId="default">
      <UserFacingAgentConversation />
    </CopilotChatConfigurationProvider>
  );
}

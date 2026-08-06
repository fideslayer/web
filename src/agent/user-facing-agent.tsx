import { CopilotChat } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import { AgentScreenshotFixture } from "./AgentScreenshotFixture";
import { UserFacingAgentShell } from "./UserFacingAgentShell";

/* eslint-disable i18next/no-literal-string */
const screenshotMode = import.meta.env.VITE_SCREENSHOT_MODE === "true";

export function UserFacingAgent() {
  return (
    <UserFacingAgentShell>
      {screenshotMode ? <AgentScreenshotFixture /> : <CopilotChat agentId="default" />}
    </UserFacingAgentShell>
  );
}

/* eslint-enable i18next/no-literal-string */

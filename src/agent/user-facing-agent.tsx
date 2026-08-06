import { CopilotChat } from "@copilotkit/react-core/v2";
import { useState } from "react";
import "@copilotkit/react-core/v2/styles.css";
import { AgentScreenshotFixture } from "./AgentScreenshotFixture";
import { AgentSessionHistory } from "./AgentSessionHistory";
import { UserFacingAgentShell } from "./UserFacingAgentShell";

const screenshotMode = import.meta.env.VITE_SCREENSHOT_MODE === "true";

export function UserFacingAgent() {
  if (screenshotMode) {
    return (
      <UserFacingAgentShell>
        <AgentScreenshotFixture />
      </UserFacingAgentShell>
    );
  }

  return <InteractiveUserFacingAgent />;
}

function InteractiveUserFacingAgent() {
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  return (
    <UserFacingAgentShell>
      <AgentSessionHistory
        activeThreadId={activeThreadId}
        onNewThread={() => setActiveThreadId(null)}
        onSelectThread={setActiveThreadId}
      />
      <CopilotChat
        key={activeThreadId ?? "new-thread"}
        agentId="default"
        threadId={activeThreadId ?? undefined}
      />
    </UserFacingAgentShell>
  );
}

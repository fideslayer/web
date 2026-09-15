import { CopilotChat } from "@copilotkit/react-core/v2";
import { useNewAgentThread } from "./use-new-agent-thread";
import { AgentChatView } from "../../agent/AgentChatView";
import { AgentProductActionResults } from "./AgentProductActionResults";
import { UserFacingAgentShell } from "./UserFacingAgentShell";

export function UserFacingAgentConversation() {
  const { startNewThread, disabled, threadId } = useNewAgentThread();
  return (
    <UserFacingAgentShell
      onNewThread={startNewThread}
      newThreadDisabled={disabled}
    >
      <AgentProductActionResults />
      <CopilotChat
        key={threadId}
        chatView={AgentChatView}
        agentId="default"
        attachments={{ enabled: false }}
      />
    </UserFacingAgentShell>
  );
}

import { useSearchParams } from "next/navigation";
import { CopilotChatConfigurationProvider } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import { screenshotMode } from "../../env";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  selectAgentRuntimeAvailable,
  selectAgentStatus,
} from "../../features/agent/agent-selectors";
import { agentReconnectRequested } from "../../features/agent/agent-slice";
import { AgentRuntimeUnavailable } from "./AgentRuntimeUnavailable/AgentRuntimeUnavailable";
import { AgentAssistantScreenshotPage } from "./screenshot-page/AgentAssistantScreenshotPage";
import { UserFacingAgentConversation } from "./UserFacingAgentConversation";
import "./styles/agent-surface.css";

export function AgentAssistantPage() {
  const dispatch = useAppDispatch();
  const agentRuntimeAvailable = useAppSelector(selectAgentRuntimeAvailable);
  const agentStatus = useAppSelector(selectAgentStatus);

  if (!agentRuntimeAvailable) {
    return (
      <AgentRuntimeUnavailable
        onReconnect={() => dispatch(agentReconnectRequested())}
        status={agentStatus}
      />
    );
  }
  if (screenshotMode) return <AgentAssistantScreenshotPage />;

  return (
    <CopilotChatConfigurationProvider agentId="default">
      <InteractiveAgentAssistantPage />
    </CopilotChatConfigurationProvider>
  );
}

export function InteractiveAgentAssistantPage() {
  const searchParams = new URLSearchParams(useSearchParams()?.toString());
  const isOnboarding = searchParams.get("onboarding") === "1";

  return (
    <div className="agent-assistant-page">
      <UserFacingAgentConversation isOnboarding={isOnboarding} />
    </div>
  );
}

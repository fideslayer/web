/* eslint-disable i18next/no-literal-string, max-lines */

import { NewThreadButton } from "./NewThreadButton";
import { useNewAgentThread } from "./use-new-agent-thread";
import { ApprovalChatView as AgentChatView } from "../../agent/ApprovalChatView";
import { useEffect, useMemo, type ComponentProps } from "react"; // screenshot-policy: nonvisual-navigation-rewire — native Next navigation; rendered content unchanged.
import { useSearchParams } from "next/navigation";
import {
  CopilotChat,
  CopilotChatConfigurationProvider,
  CopilotChatView,
  UseAgentUpdate,
  useAgent,
} from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import { screenshotMode } from "../../env";
import { useTranslation } from "../../i18n";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  selectAgentRuntimeAvailable,
  selectAgentStatus,
} from "../../features/agent/agent-selectors";
import { agentReconnectRequested } from "../../features/agent/agent-slice";
import { AgentProductActionResults } from "./AgentProductActionResults";
import { AgentRuntimeUnavailable } from "./AgentRuntimeUnavailable/AgentRuntimeUnavailable";
import { AgentAssistantScreenshotPage } from "./AgentAssistantScreenshotPage";
import "./agent-surface.css";

type ChatViewProps = ComponentProps<typeof CopilotChatView>;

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
  const { startNewThread, disabled, threadId } = useNewAgentThread();
  const searchParams = new URLSearchParams(useSearchParams()?.toString());
  const isOnboarding = searchParams.get("onboarding") === "1";
  const { t } = useTranslation();
  const { agent } = useAgent({
    agentId: "default",
    updates: [UseAgentUpdate.OnMessagesChanged],
  });

  useEffect(() => {
    if (
      !isOnboarding ||
      agent.messages.some(
        (message) => message.id === `onboarding-welcome-${threadId}`,
      )
    ) {
      return;
    }

    agent.addMessage({
      id: `onboarding-welcome-${threadId}`,
      role: "assistant",
      content: `${t("onboarding.agentWelcome")}\n${t("onboarding.agentQuestion")}`,
    });
  }, [agent, isOnboarding, t, threadId]);

  const chatView = useMemo(() => {
    if (!isOnboarding) return AgentChatView;

    const welcomeMessage = {
      id: `onboarding-welcome-${threadId}`,
      role: "assistant" as const,
      content: `${t("onboarding.agentWelcome")}\n${t("onboarding.agentQuestion")}`,
    };

    return Object.assign(
      (props: ChatViewProps) => {
        const messages = props.messages ?? [];
        const hasWelcomeMessage = messages.some(
          (message) => message.id === welcomeMessage.id,
        );
        return (
          <AgentChatView
            {...props}
            messages={
              hasWelcomeMessage ? messages : [welcomeMessage, ...messages]
            }
          />
        );
      },
      {
        ScrollView: CopilotChatView.ScrollView,
        ScrollToBottomButton: CopilotChatView.ScrollToBottomButton,
        Feather: CopilotChatView.Feather,
        WelcomeMessage: CopilotChatView.WelcomeMessage,
        WelcomeScreen: CopilotChatView.WelcomeScreen,
      },
    );
  }, [threadId, isOnboarding, t]);

  return (
    <section className="agent-assistant-page">
      <p className="eyebrow">FidesLayer assistant</p>
      <div className="agent-assistant-title-row">
        <h2>Ask the FidesLayer agent</h2>
        <NewThreadButton onClick={startNewThread} disabled={disabled} />
      </div>
      <p className="agent-assistant-description">
        Ask questions about FidesLayer. Product tools and MCP-backed actions
        will be enabled in a later phase.
      </p>
      <div className="agent-assistant-chat user-facing-agent-chat">
        <AgentProductActionResults />
        <CopilotChat
          key={threadId}
          agentId="default"
          chatView={chatView}
          attachments={{ enabled: false }}
        />
      </div>
    </section>
  );
}

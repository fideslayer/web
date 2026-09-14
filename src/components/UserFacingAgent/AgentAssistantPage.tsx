/* eslint-disable i18next/no-literal-string, max-lines */

import { AgentChatView } from "../../agent/AgentChatView";
import { useEffect, useMemo, type ComponentProps } from "react"; // screenshot-policy: nonvisual-navigation-rewire — native Next navigation; rendered content unchanged.
import { useSearchParams } from "next/navigation";
import {
  CopilotChat,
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
import { AgentScreenshotFixture } from "./AgentScreenshotFixture";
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

  return <InteractiveAgentAssistantPage />;
}

function AgentAssistantScreenshotPage() {
  return (
    <section className="agent-assistant-page">
      <p className="eyebrow">FidesLayer assistant</p>
      <h2>Ask the FidesLayer agent</h2>
      <p className="agent-assistant-description">
        Ask questions about FidesLayer. Product tools and MCP-backed actions
        will be enabled in a later phase.
      </p>
      <div className="agent-assistant-chat">
        <AgentScreenshotFixture />
      </div>
    </section>
  );
}

function InteractiveAgentAssistantPage() {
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
        (message) => message.id === `onboarding-welcome-${agent.threadId}`,
      )
    ) {
      return;
    }

    agent.addMessage({
      id: `onboarding-welcome-${agent.threadId}`,
      role: "assistant",
      content: `${t("onboarding.agentWelcome")}\n${t("onboarding.agentQuestion")}`,
    });
  }, [agent, isOnboarding, t]);

  const chatView = useMemo(() => {
    if (!isOnboarding) return AgentChatView;

    const welcomeMessage = {
      id: `onboarding-welcome-${agent.threadId}`,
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
  }, [agent.threadId, isOnboarding, t]);

  return (
    <section className="agent-assistant-page">
      <p className="eyebrow">FidesLayer assistant</p>
      <h2>Ask the FidesLayer agent</h2>
      <p className="agent-assistant-description">
        Ask questions about FidesLayer. Product tools and MCP-backed actions
        will be enabled in a later phase.
      </p>
      <div className="agent-assistant-chat">
        <AgentProductActionResults />
        <CopilotChat agentId="default" chatView={chatView} />
      </div>
    </section>
  );
}

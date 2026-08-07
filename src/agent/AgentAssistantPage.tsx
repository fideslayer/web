import { useEffect, useMemo, type ComponentProps } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "../i18n";
import { CopilotChat, CopilotChatView, UseAgentUpdate, useAgent } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import { AgentScreenshotFixture } from "./AgentScreenshotFixture";
import { useAgentRuntimeAvailable } from "./agentRuntimeAvailability";

/* eslint-disable i18next/no-literal-string */

type ChatViewProps = ComponentProps<typeof CopilotChatView>;
const screenshotMode = import.meta.env.VITE_SCREENSHOT_MODE === "true";

export function AgentAssistantPage() {
  const agentRuntimeAvailable = useAgentRuntimeAvailable();

  if (!agentRuntimeAvailable) return null;

  if (screenshotMode) {
    return <AgentAssistantScreenshotPage />;
  }

  return <InteractiveAgentAssistantPage />;
}

function AgentAssistantScreenshotPage() {
  return (
    <section className="agent-assistant-page">
      <p className="eyebrow">FidesLayer assistant</p>
      <h2>Ask the FidesLayer agent</h2>
      <p className="agent-assistant-description">
        Ask questions about FidesLayer. Product tools and MCP-backed actions will be enabled in a later phase.
      </p>
      <div className="agent-assistant-chat">
        <AgentScreenshotFixture />
      </div>
    </section>
  );
}

function InteractiveAgentAssistantPage() {
  const [searchParams] = useSearchParams();
  const isOnboarding = searchParams.get("onboarding") === "1";
  const { t } = useTranslation();
  const { agent } = useAgent({
    agentId: "default",
    updates: [UseAgentUpdate.OnMessagesChanged],
  });

  useEffect(() => {
    if (!isOnboarding || agent.messages.some((message) => message.id === `onboarding-welcome-${agent.threadId}`)) {
      return;
    }

    agent.addMessage({
      id: `onboarding-welcome-${agent.threadId}`,
      role: "assistant",
      content: `${t("onboarding.agentWelcome")}\n${t("onboarding.agentQuestion")}`,
    });
  }, [agent, isOnboarding, t]);

  const chatView = useMemo(() => {
    if (!isOnboarding) {
      return undefined;
    }

    const welcomeMessage = {
      id: `onboarding-welcome-${agent.threadId}`,
      role: "assistant" as const,
      content: `${t("onboarding.agentWelcome")}\n${t("onboarding.agentQuestion")}`,
    };

    return Object.assign(
      (props: ChatViewProps) => {
        const messages = props.messages ?? [];
        const hasWelcomeMessage = messages.some((message) => message.id === welcomeMessage.id);
        return (
          <CopilotChatView
            {...props}
            messages={hasWelcomeMessage ? messages : [welcomeMessage, ...messages]}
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
        Ask questions about FidesLayer. Product tools and MCP-backed actions will be enabled in a later phase.
      </p>
      <div className="agent-assistant-chat">
        <CopilotChat agentId="default" chatView={chatView} />
      </div>
    </section>
  );
}

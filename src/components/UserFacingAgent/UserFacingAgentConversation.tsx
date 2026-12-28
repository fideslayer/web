import {
  CopilotChat,
  CopilotChatView,
  UseAgentUpdate,
  useAgent,
} from "@copilotkit/react-core/v2";
import { useEffect, useMemo, type ComponentProps } from "react";
import { ApprovalChatView as AgentChatView } from "../../agent/chat-views/ApprovalChatView";
import { useNewAgentThread } from "./hooks/use-new-agent-thread";
import { useOnboardingWelcomeMessage } from "./hooks/use-onboarding-welcome-message";
import { AgentProductActionResults } from "./product-action-results/AgentProductActionResults";
import { UserFacingAgentShell } from "./UserFacingAgentShell";

type ChatViewProperties = ComponentProps<typeof CopilotChatView>;

function useOnboardingChatView(threadId: string | undefined) {
  const welcomeMessage = useOnboardingWelcomeMessage(threadId);

  return useMemo(
    () =>
      Object.assign(
        (properties: ChatViewProperties) => {
          const messages = properties.messages ?? [];
          const hasWelcomeMessage = messages.some(
            (message) => message.id === welcomeMessage.id,
          );
          return (
            <AgentChatView
              {...properties}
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
      ),
    [welcomeMessage],
  );
}

export function UserFacingAgentConversation({
  isOnboarding = false,
}: {
  isOnboarding?: boolean;
} = {}) {
  const { startNewThread, disabled, threadId } = useNewAgentThread();
  const { agent } = useAgent({
    agentId: "default",
    updates: [UseAgentUpdate.OnMessagesChanged],
  });
  const welcomeMessage = useOnboardingWelcomeMessage(threadId);
  const onboardingChatView = useOnboardingChatView(threadId);

  useEffect(() => {
    if (
      !isOnboarding ||
      agent.messages.some((message) => message.id === welcomeMessage.id)
    ) {
      return;
    }
    agent.addMessage(welcomeMessage);
  }, [agent, isOnboarding, welcomeMessage]);

  return (
    <UserFacingAgentShell
      onNewThread={startNewThread}
      newThreadDisabled={disabled}
      suggestionsVisible={agent.messages.length === 0}
    >
      <AgentProductActionResults />
      <CopilotChat
        key={threadId}
        chatView={isOnboarding ? onboardingChatView : AgentChatView}
        agentId="default"
        attachments={{ enabled: false }}
      />
    </UserFacingAgentShell>
  );
}

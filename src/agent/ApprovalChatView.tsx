import type { ComponentProps } from "react";
import { useAgent } from "@copilotkit/react-core/v2";
import { ConversationWriteGrants } from "../components/WriteApproval/ConversationWriteGrants";
import { AgentChatView } from "./AgentChatView";
import { WriteApprovalInterrupt } from "./WriteApprovalInterrupt";

export const ApprovalChatView = Object.assign(
  function ApprovalChatView(props: ComponentProps<typeof AgentChatView>) {
    const { agent } = useAgent();
    return (
      <>
        <ConversationWriteGrants key={`grants-${agent.threadId}`} />
        <WriteApprovalInterrupt key={`interrupt-${agent.threadId}`} />
        <AgentChatView {...props} />
      </>
    );
  },
  {
    ScrollView: AgentChatView.ScrollView,
    ScrollToBottomButton: AgentChatView.ScrollToBottomButton,
    Feather: AgentChatView.Feather,
    WelcomeMessage: AgentChatView.WelcomeMessage,
    WelcomeScreen: AgentChatView.WelcomeScreen,
  },
);

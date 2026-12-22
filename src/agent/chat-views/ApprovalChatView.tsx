import type { ComponentProps } from "react";

import { ConversationWriteGrants } from "../../components/WriteApproval/conversation-grants/ConversationWriteGrants";
import { AgentChatView } from "./AgentChatView";
import { WriteApprovalInterrupt } from "../approval-interrupt/WriteApprovalInterrupt";

export const ApprovalChatView = Object.assign(
  function ApprovalChatView(props: ComponentProps<typeof AgentChatView>) {
    return (
      <>
        <ConversationWriteGrants />
        <WriteApprovalInterrupt />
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

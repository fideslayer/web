import { CopilotKit } from "@copilotkit/react-core/v2";
import type { ReactNode } from "react";
import { AgentBrowserObservability } from "./AgentBrowserObservability";
import { AgentThreadSelection } from "./thread-selection/AgentThreadSelection";
import { agentRuntimeUrl } from "./agentRuntime";
import { agentRuntimeHeaders } from "./runtime-client/agentRuntimeClient";

// Loaded only after the runtime probe succeeds. Importing CopilotKit from
// AgentRuntimeProvider would parse its ~300 KB bundle on every page load.
export function CopilotRuntime({
  children,
  onError,
  token,
  userId,
}: {
  children: ReactNode;
  onError: () => void;
  token: string;
  userId?: string;
}) {
  return (
    <CopilotKit
      key={userId}
      enableInspector={false}
      showDevConsole={false}
      headers={agentRuntimeHeaders(token)}
      onError={onError}
      runtimeUrl={agentRuntimeUrl}
    >
      <AgentThreadSelection userId={userId}>
        <AgentBrowserObservability />
        {children}
      </AgentThreadSelection>
    </CopilotKit>
  );
}

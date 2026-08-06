import { CopilotKit } from "@copilotkit/react-core/v2";
import type { ReactNode } from "react";
import { agentRuntimeUrl } from "./agentRuntime";

export function AgentRuntimeProvider({
  children,
  token,
}: {
  children: ReactNode;
  token: string | null;
}) {
  return (
    <CopilotKit
      headers={token ? { Authorization: `Bearer ${token}` } : {}}
      onError={({ error, context }) => {
        console.error("[fideslayer-agent-runtime]", error, context);
      }}
      runtimeUrl={agentRuntimeUrl}
    >
      {children}
    </CopilotKit>
  );
}

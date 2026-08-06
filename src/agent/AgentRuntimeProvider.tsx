import { CopilotKit } from "@copilotkit/react-core/v2";
import type { ReactNode } from "react";
import { agentRuntimeUrl } from "./agentRuntime";

const screenshotMode = import.meta.env.VITE_SCREENSHOT_MODE === "true";

export function AgentRuntimeProvider({
  children,
  token,
}: {
  children: ReactNode;
  token: string | null;
}) {
  if (screenshotMode) return <>{children}</>;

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

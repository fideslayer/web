import { lazy, Suspense } from "react";
import { useAppSelector } from "../../../hooks";
import { selectAgentRuntimeAvailable } from "../../../../features/agent/agent-selectors";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { screenshotMode } from "../../../../env";

const ConnectedFlowMermaidAction = lazy(async () => {
  const module = await import("./ConnectedFlowMermaidAction");
  return { default: module.ConnectedFlowMermaidAction };
});

export function FlowMermaidAction({ flowId }: { flowId: string }) {
  const available = useAppSelector(selectAgentRuntimeAvailable);
  const { selectedWorkspaceId } = useWorkspaceContext();
  return available && !screenshotMode && selectedWorkspaceId ? (
    <Suspense fallback={null}>
      <ConnectedFlowMermaidAction
        key={`${selectedWorkspaceId}:${flowId}`}
        flowId={flowId}
        workspaceId={selectedWorkspaceId}
      />
    </Suspense>
  ) : null;
}

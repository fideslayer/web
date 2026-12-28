import { useAgentContext } from "@copilotkit/react-core/v2";
import { useSelectedSystem } from "./use-selected-system";

/** Must match SELECTED_SYSTEM_CONTEXT_DESCRIPTION in the runtime. */
/** Must match the description in src/modules/agent/current-workspace-context.ts. */
const SELECTED_SYSTEM_CONTEXT_DESCRIPTION = "fideslayer.selected_system";

/** Registered above any plugin so collapsing or removing the block keeps the context. */
export function useSelectedSystemContext() {
  const { selected, workspaceId } = useSelectedSystem();
  useAgentContext({
    description: SELECTED_SYSTEM_CONTEXT_DESCRIPTION,
    value:
      selected && workspaceId ? { workspaceId, systemId: selected.id } : null,
  });
}

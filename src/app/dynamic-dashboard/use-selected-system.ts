import { useAgentContext } from "@copilotkit/react-core/v2";
import { useEffect } from "react";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { selectSystem } from "../../features/system-navigation/system-navigation-slice";
import type { SystemRecord } from "../../systems";
import { useSystemsQuery } from "../queries/workspaceData";
import { useAppDispatch, useAppSelector } from "../hooks";

/** Must match SELECTED_SYSTEM_CONTEXT_DESCRIPTION in the runtime. */
const SELECTED_SYSTEM_CONTEXT_DESCRIPTION = "fideslayer.selected_system";
/** Must match the description in src/modules/agent/current-workspace-context.ts. */
const noSystems: readonly SystemRecord[] = [];

/**
 * The stored selection is only an untrusted hint. It is honored solely while the
 * current workspace's authorized systems query has succeeded and lists it; a
 * stale, deleted, inaccessible or other-workspace ID resolves to null at once
 * and is cleared from the store.
 */
export function useSelectedSystem() {
  const dispatch = useAppDispatch();
  const { selectedWorkspaceId } = useWorkspaceContext();
  const query = useSystemsQuery();
  const storedId = useAppSelector(
    (state) => state.systemNavigation.selectedSystemId,
  );
  const systems =
    query.isSuccess && Array.isArray(query.data)
      ? query.data.filter(
          ({ workspace_id }) =>
            workspace_id === undefined || workspace_id === selectedWorkspaceId,
        )
      : noSystems;
  const selected = systems.find(({ id }) => id === storedId) ?? null;
  const settled = query.isSuccess || query.isError;
  useEffect(() => {
    if (storedId && settled && !selected) dispatch(selectSystem(null));
  }, [dispatch, selected, settled, storedId]);
  return { query, systems, selected, workspaceId: selectedWorkspaceId };
}

/** Registered above any plugin so collapsing or removing the block keeps the context. */
export function useSelectedSystemContext() {
  const { selected, workspaceId } = useSelectedSystem();
  useAgentContext({
    description: SELECTED_SYSTEM_CONTEXT_DESCRIPTION,
    value:
      selected && workspaceId ? { workspaceId, systemId: selected.id } : null,
  });
}

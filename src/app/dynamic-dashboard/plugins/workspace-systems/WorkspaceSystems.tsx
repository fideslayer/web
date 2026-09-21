import { useDispatch } from "react-redux";
import { selectSystem } from "../../../../features/system-navigation/system-navigation-slice";
import { useSelectedSystem } from "../../use-selected-system";
import { WorkspaceSystemsBlock } from "./WorkspaceSystemsBlock";

/** Real, authorized systems for the current workspace; selection is shared redux state. */
export function WorkspaceSystems() {
  const dispatch = useDispatch();
  const { query, systems, selected } = useSelectedSystem();
  return (
    <WorkspaceSystemsBlock
      status={query.isPending ? "loading" : query.isError ? "error" : "success"}
      systems={systems}
      selectedSystemId={selected?.id ?? null}
      onSelect={(systemId) => dispatch(selectSystem(systemId))}
      onClear={() => dispatch(selectSystem(null))}
      onRetry={() => void query.refetch()}
    />
  );
}

import { Stack, Text } from "@mantine/core";
import { useDispatch } from "react-redux";
import { useTranslation } from "../../../../i18n";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { selectSystem } from "../../../../features/system-navigation/system-navigation-slice";
import { useSelectedSystem } from "../../use-selected-system";
import { WorkspaceSystemsBlock } from "./WorkspaceSystemsBlock";

/** Real, authorized systems for the current workspace; selection is shared redux state. */
export function WorkspaceSystems() {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { workspaces } = useWorkspaceContext();
  const { query, systems, selected, workspaceId } = useSelectedSystem();
  const workspace = workspaces.find(({ id }) => id === workspaceId);
  return (
    <Stack className="workspace-systems-panel" gap="xs">
      <Text fw={600}>{t("app.dashboard.workspaceSystems")}</Text>
      {workspace ? <Text size="xs">{workspace.name}</Text> : null}
      <WorkspaceSystemsBlock
        status={
          query.isPending ? "loading" : query.isError ? "error" : "success"
        }
        systems={systems}
        selectedSystemId={selected?.id ?? null}
        onSelect={(systemId) => dispatch(selectSystem(systemId))}
        onClear={() => dispatch(selectSystem(null))}
        onRetry={() => void query.refetch()}
      />
    </Stack>
  );
}

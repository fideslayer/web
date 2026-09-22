import { Group, NativeSelect, Stack, Text } from "@mantine/core";
import { useDispatch } from "react-redux";
import { useTranslation } from "../../../../i18n";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { selectSystem } from "../../../../features/system-navigation/system-navigation-slice";
import { useSelectedSystem } from "../../use-selected-system";
import { WorkspaceSystemsBlock } from "./WorkspaceSystemsBlock";

/** Compact mode keeps selection usable in the grid's smallest default cell. */
export function WorkspaceSystems({ compact = true }: { compact?: boolean }) {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { workspaces } = useWorkspaceContext();
  const { query, systems, selected, workspaceId } = useSelectedSystem();
  const workspace = workspaces.find(({ id }) => id === workspaceId);
  return (
    <Stack className="workspace-systems-panel" gap={compact ? 0 : "xs"}>
      <Group gap="xs" wrap="nowrap" justify="space-between">
        <Text size="xs" fw={600} truncate>
          {t("app.dashboard.workspaceSystems")}
        </Text>
        {workspace ? (
          <Text size="xs" truncate title={workspace.name}>
            {workspace.name}
          </Text>
        ) : null}
      </Group>
      {compact && query.isSuccess && systems.length > 0 ? (
        <NativeSelect
          className="workspace-systems-selector"
          size="xs"
          aria-label={t("app.dashboard.workspaceSystems.list")}
          title={
            selected
              ? t("app.dashboard.workspaceSystems.selected", {
                  name: selected.name,
                })
              : t("app.dashboard.workspaceSystems.none")
          }
          value={selected?.id ?? ""}
          onChange={(event) =>
            dispatch(selectSystem(event.currentTarget.value || null))
          }
          data={[
            {
              value: "",
              label: t("app.dashboard.workspaceSystems.noSelection"),
            },
            ...systems.map(({ id, name }) => ({ value: id, label: name })),
          ]}
        />
      ) : (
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
      )}
    </Stack>
  );
}

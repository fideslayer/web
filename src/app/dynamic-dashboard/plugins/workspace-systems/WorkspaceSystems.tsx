import { Group, NativeSelect, Stack, Text } from "@mantine/core";
import { useDispatch } from "react-redux";
import { useTranslation } from "../../../../i18n";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { selectSystem } from "../../../../features/system-navigation/system-navigation-slice";
import { useSelectedSystem } from "../../selected-system/use-selected-system";
import { WorkspaceSystemsBlock } from "./WorkspaceSystemsBlock";
import "./workspace-systems.css";

/** Concise context cue plus subdued workspace identity, kept out of the main body. */
function WorkspaceSystemsHeader({
  title,
  workspaceName,
}: {
  title: string;
  workspaceName: string | undefined;
}) {
  return (
    <Group
      className="workspace-systems-header"
      gap="xs"
      wrap="nowrap"
      justify="space-between"
    >
      <Text className="workspace-systems-kicker" fw={600} truncate>
        {title}
      </Text>
      {workspaceName ? (
        <Text
          className="workspace-systems-identity"
          c="dimmed"
          truncate
          title={workspaceName}
        >
          {workspaceName}
        </Text>
      ) : null}
    </Group>
  );
}

/** Compact mode keeps selection usable in the grid's smallest default cell. */
export function WorkspaceSystems({ compact = true }: { compact?: boolean }) {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { workspaces } = useWorkspaceContext();
  const { query, systems, selected, workspaceId } = useSelectedSystem();
  const workspace = workspaces.find(({ id }) => id === workspaceId);
  const status: "loading" | "error" | "success" = query.isPending
    ? "loading"
    : query.isError
      ? "error"
      : "success";
  return (
    <Stack className="workspace-systems-panel" gap={compact ? 0 : "xs"}>
      <WorkspaceSystemsHeader
        title={t("app.dashboard.workspaceSystems.cue")}
        workspaceName={workspace?.name}
      />
      {compact && query.isSuccess && systems.length > 0 ? (
        <NativeSelect
          className={`workspace-systems-selector${
            selected ? " workspace-systems-selector--selected" : ""
          }`}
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
          status={status}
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

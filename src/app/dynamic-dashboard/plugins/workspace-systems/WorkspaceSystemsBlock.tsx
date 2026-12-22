import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { X } from "lucide-react";
import { useTranslation } from "../../../../i18n";
import type { SystemRecord } from "../../../../system-records/systems";
import { SystemRow } from "./WorkspaceSystemsRow";
import "./workspace-systems.css";

export type WorkspaceSystemsBlockProps = {
  status: "loading" | "error" | "success";
  systems: readonly SystemRecord[];
  selectedSystemId: string | null;
  onSelect: (systemId: string) => void;
  onClear: () => void;
  onRetry: () => void;
};

export function WorkspaceSystemsBlock({
  status,
  systems,
  selectedSystemId,
  onSelect,
  onClear,
  onRetry,
}: WorkspaceSystemsBlockProps) {
  const { t } = useTranslation();
  const selected = systems.find(({ id }) => id === selectedSystemId);
  if (status === "loading")
    return (
      <Group className="workspace-systems" role="status" gap="xs">
        <Loader size="xs" />
        <Text size="sm">{t("app.dashboard.workspaceSystems.loading")}</Text>
      </Group>
    );
  if (status === "error")
    return (
      <Alert className="workspace-systems" color="red" role="alert">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{t("app.dashboard.workspaceSystems.error")}</Text>
          <Button size="xs" variant="default" onClick={onRetry}>
            {t("app.dashboard.workspaceSystems.retry")}
          </Button>
        </Stack>
      </Alert>
    );
  if (systems.length === 0)
    return (
      <Text className="workspace-systems" size="sm">
        {t("app.dashboard.workspaceSystems.empty")}
      </Text>
    );
  return (
    <Stack className="workspace-systems" gap="xs">
      <Text size="xs" role="status">
        {selected
          ? t("app.dashboard.workspaceSystems.selected", {
              name: selected.name,
            })
          : t("app.dashboard.workspaceSystems.none")}
      </Text>
      <ul
        className="workspace-systems-list"
        aria-label={t("app.dashboard.workspaceSystems.list")}
      >
        {systems.map(({ id, name }) => (
          <li key={id}>
            <SystemRow
              name={name}
              isSelected={id === selectedSystemId}
              selectedLabel={t("app.dashboard.workspaceSystems.selectedBadge")}
              ariaLabel={t("app.dashboard.workspaceSystems.select", { name })}
              onSelect={() => onSelect(id)}
            />
          </li>
        ))}
      </ul>
      {selected ? (
        <Button
          size="xs"
          variant="subtle"
          leftSection={<X size={14} aria-hidden="true" focusable={false} />}
          onClick={onClear}
        >
          {t("app.dashboard.workspaceSystems.clear")}
        </Button>
      ) : null}
    </Stack>
  );
}

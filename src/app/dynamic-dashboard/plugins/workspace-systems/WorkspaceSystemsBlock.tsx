import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { useState } from "react";
import { X } from "lucide-react";
import { useTranslation } from "../../../../i18n";
import type { SystemRecord } from "../../../../systems";
import { WorkspaceSystemsSearch } from "./WorkspaceSystemsSearch";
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
  const [query, setQuery] = useState("");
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
      <WorkspaceSystemsSearch
        onSelect={onSelect}
        query={query}
        selectedSystemId={selectedSystemId}
        setQuery={setQuery}
        systems={systems}
      />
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

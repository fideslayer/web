import { Button, Group, Stack, Text, TextInput } from "@mantine/core";
import type { SystemRecord } from "../../../../systems";
import { useTranslation } from "../../../../i18n";
import { SystemRow } from "./WorkspaceSystemsRow";

type WorkspaceSystemsSearchProps = {
  onSelect: (systemId: string) => void;
  query: string;
  selectedSystemId: string | null;
  setQuery: (query: string) => void;
  systems: readonly SystemRecord[];
};

export function WorkspaceSystemsSearch({
  onSelect,
  query,
  selectedSystemId,
  setQuery,
  systems,
}: WorkspaceSystemsSearchProps) {
  const { t } = useTranslation();
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredSystems = normalizedQuery
    ? systems.filter(({ name }) =>
        name.toLocaleLowerCase().includes(normalizedQuery),
      )
    : systems;

  return (
    <>
      <TextInput
        label={t("app.dashboard.workspaceSystems.search")}
        maxLength={200}
        onChange={(event) => setQuery(event.currentTarget.value)}
        placeholder={t("app.dashboard.workspaceSystems.searchPlaceholder")}
        value={query}
      />
      <Group aria-live="polite" gap="xs" role="status">
        <Text size="xs">
          {t("app.dashboard.workspaceSystems.resultCount", {
            filtered: String(filteredSystems.length),
            total: String(systems.length),
          })}
        </Text>
        {query ? (
          <Button onClick={() => setQuery("")} size="xs" variant="subtle">
            {t("app.dashboard.workspaceSystems.clearSearch")}
          </Button>
        ) : null}
      </Group>
      {filteredSystems.length === 0 ? (
        <Stack align="flex-start" gap="xs" role="status">
          <Text size="sm">
            {t("app.dashboard.workspaceSystems.searchEmpty")}
          </Text>
          <Button onClick={() => setQuery("")} size="xs" variant="light">
            {t("app.dashboard.workspaceSystems.clearSearch")}
          </Button>
        </Stack>
      ) : (
        <ul
          className="workspace-systems-list"
          aria-label={t("app.dashboard.workspaceSystems.list")}
        >
          {filteredSystems.map(({ id, name }) => (
            <li key={id}>
              <SystemRow
                name={name}
                isSelected={id === selectedSystemId}
                selectedLabel={t(
                  "app.dashboard.workspaceSystems.selectedBadge",
                )}
                ariaLabel={t("app.dashboard.workspaceSystems.select", { name })}
                onSelect={() => onSelect(id)}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

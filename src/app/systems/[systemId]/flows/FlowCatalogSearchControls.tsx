import { Button, Group, Paper, Stack, Text, TextInput } from "@mantine/core";
import { useTranslation } from "../../../../i18n";

type FlowCatalogSearchControlsProps = {
  filteredCount: number;
  hasFlows: boolean;
  onQueryChange: (query: string) => void;
  query: string;
  totalCount: number;
};

export function FlowCatalogSearchControls({
  filteredCount,
  hasFlows,
  onQueryChange,
  query,
  totalCount,
}: FlowCatalogSearchControlsProps) {
  const { t } = useTranslation();
  const hasActiveQuery = query.trim().length > 0;
  const hasMatches = filteredCount > 0;

  if (!hasFlows) return null;

  return (
    <>
      <TextInput
        label={t("ui.system.flowsSearch")}
        maxLength={200}
        onChange={(event) => onQueryChange(event.currentTarget.value)}
        placeholder={t("ui.system.flowsSearchPlaceholder")}
        value={query}
      />
      <Group aria-live="polite" gap="xs" role="status">
        <Text size="sm">
          {t("ui.system.flowsResultCount", {
            filtered: String(filteredCount),
            total: String(totalCount),
          })}
        </Text>
        {hasActiveQuery && hasMatches ? (
          <Button onClick={() => onQueryChange("")} size="xs" variant="subtle">
            {t("ui.system.flowsClearSearch")}
          </Button>
        ) : null}
      </Group>
      {!hasMatches ? (
        <Paper className="empty" p="xl" role="status" withBorder>
          <Stack align="flex-start">
            <Text>{t("ui.system.flowsSearchEmpty")}</Text>
            <Button onClick={() => onQueryChange("")} variant="light">
              {t("ui.system.flowsClearSearch")}
            </Button>
          </Stack>
        </Paper>
      ) : null}
    </>
  );
}

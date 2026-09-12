import { Button, Group, Paper, Stack, Text, TextInput } from "@mantine/core";
import { useTranslation } from "../../../../i18n";
import { reportCatalogSearchFeedback } from "../../../reportCatalogSearchFeedback";

type ReportCatalogSearchControlsProps = {
  filteredCount: number;
  onQueryChange: (query: string) => void;
  query: string;
  totalCount: number;
};

export function ReportCatalogSearchControls({
  filteredCount,
  onQueryChange,
  query,
  totalCount,
}: ReportCatalogSearchControlsProps) {
  const { t } = useTranslation();
  const feedback = reportCatalogSearchFeedback({
    filteredCount,
    query,
    totalCount,
  });

  if (!feedback.showControls) return null;

  return (
    <>
      <TextInput
        label={t("ui.system.reportsSearch")}
        maxLength={200}
        onChange={(event) => onQueryChange(event.currentTarget.value)}
        placeholder={t("ui.system.reportsSearchPlaceholder")}
        value={query}
      />
      <Group aria-live="polite" gap="xs" role="status">
        <Text size="sm">
          {t("ui.system.reportsResultCount", {
            filtered: String(filteredCount),
            total: String(totalCount),
          })}
        </Text>
        {feedback.showClearSearchAction ? (
          <Button onClick={() => onQueryChange("")} size="xs" variant="subtle">
            {t("ui.system.reportsClearSearch")}
          </Button>
        ) : null}
      </Group>
      {!feedback.hasMatches ? (
        <Paper className="empty" p="xl" role="status" withBorder>
          <Stack align="flex-start">
            <Text>{t("ui.system.reportsSearchEmpty")}</Text>
            <Button onClick={() => onQueryChange("")} variant="light">
              {t("ui.system.reportsClearSearch")}
            </Button>
          </Stack>
        </Paper>
      ) : null}
    </>
  );
}

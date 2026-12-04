import { Button, Group, Paper, Stack, Text, TextInput } from "@mantine/core";
import { useTranslation } from "../../i18n";
import { pluralKey, workspaceReportsResultForms } from "../../i18n/plurals";
import { reportCatalogSearchFeedback } from "../reportCatalogSearchFeedback";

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
  const { locale, t } = useTranslation();
  const feedback = reportCatalogSearchFeedback({
    filteredCount,
    query,
    totalCount,
  });

  if (!feedback.showControls) return null;

  return (
    <>
      <TextInput
        label={t("ui.workspaceReports.search")}
        maxLength={200}
        onChange={(event) => onQueryChange(event.currentTarget.value)}
        placeholder={t("ui.workspaceReports.searchPlaceholder")}
        value={query}
      />
      <Group aria-live="polite" gap="xs" role="status">
        <Text size="sm">
          {t(pluralKey(locale, totalCount, workspaceReportsResultForms), {
            filtered: String(filteredCount),
            total: String(totalCount),
          })}
        </Text>
        {feedback.showClearSearchAction ? (
          <Button onClick={() => onQueryChange("")} size="xs" variant="subtle">
            {t("ui.workspaceReports.clearSearch")}
          </Button>
        ) : null}
      </Group>
      {!feedback.hasMatches ? (
        <Paper className="empty" withBorder p="xl" role="status">
          <Stack align="flex-start">
            <Text>{t("ui.workspaceReports.searchEmpty")}</Text>
            <Button onClick={() => onQueryChange("")} variant="light">
              {t("ui.workspaceReports.clearSearch")}
            </Button>
          </Stack>
        </Paper>
      ) : null}
    </>
  );
}

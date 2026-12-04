import {
  Button,
  Checkbox,
  Group,
  Paper,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { useTranslation } from "../../../../i18n";
import { pluralKey, reportsResultForms } from "../../../../i18n/plurals";
import { reportCatalogSearchFeedback } from "../../../reportCatalogSearchFeedback";

type ReportCatalogSearchControlsProps = {
  filteredCount: number;
  onClearFilters: () => void;
  onQueryChange: (query: string) => void;
  onUnusedOnlyChange: (unusedOnly: boolean) => void;
  query: string;
  totalCount: number;
  unusedOnly: boolean;
  usageFilterAvailable: boolean;
};

export function ReportCatalogSearchControls({
  filteredCount,
  onClearFilters,
  onQueryChange,
  onUnusedOnlyChange,
  query,
  totalCount,
  unusedOnly,
  usageFilterAvailable,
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
        label={t("ui.system.reportsSearch")}
        maxLength={200}
        onChange={(event) => onQueryChange(event.currentTarget.value)}
        placeholder={t("ui.system.reportsSearchPlaceholder")}
        value={query}
      />
      <Checkbox
        checked={unusedOnly}
        description={
          usageFilterAvailable
            ? undefined
            : t("ui.system.reportsUnusedFilterUnavailable")
        }
        disabled={!usageFilterAvailable && !unusedOnly}
        label={t("ui.system.reportsUnusedFilter")}
        onChange={(event) => onUnusedOnlyChange(event.currentTarget.checked)}
        size="lg"
      />
      <Group aria-live="polite" gap="xs" role="status">
        <Text size="sm">
          {t(pluralKey(locale, totalCount, reportsResultForms), {
            filtered: String(filteredCount),
            total: String(totalCount),
          })}
        </Text>
        {feedback.hasActiveQuery || unusedOnly ? (
          <Button onClick={onClearFilters} size="xs" variant="subtle">
            {t("ui.system.reportsClearFilters")}
          </Button>
        ) : null}
      </Group>
      {!feedback.hasMatches ? (
        <Paper className="empty" p="xl" role="status" withBorder>
          <Stack align="flex-start">
            <Text>{t("ui.system.reportsSearchEmpty")}</Text>
            <Button onClick={onClearFilters} variant="light">
              {t("ui.system.reportsClearFilters")}
            </Button>
          </Stack>
        </Paper>
      ) : null}
    </>
  );
}

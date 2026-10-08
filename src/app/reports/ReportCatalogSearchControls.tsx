import {
  Button,
  Group,
  Paper,
  Select,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { useTranslation } from "../../i18n";
import { reportCatalogSearchFeedback } from "../reportCatalogSearchFeedback";
import type { WorkspaceReportCatalogFilters } from "./reportCatalogSearch";

type ReportCatalogSearchControlsProps = {
  filteredCount: number;
  filters: WorkspaceReportCatalogFilters;
  onClearFilters: () => void;
  onFiltersChange: (filters: WorkspaceReportCatalogFilters) => void;
  totalCount: number;
};

export function ReportCatalogSearchControls({
  filteredCount,
  filters,
  onClearFilters,
  onFiltersChange,
  totalCount,
}: ReportCatalogSearchControlsProps) {
  const { t } = useTranslation();
  const feedback = reportCatalogSearchFeedback({
    filteredCount,
    query: filters.query,
    totalCount,
  });
  const hasActiveFilters =
    feedback.hasActiveQuery || filters.template !== "all";

  if (!feedback.showControls) return null;

  return (
    <>
      <TextInput
        label={t("ui.workspaceReports.search")}
        maxLength={200}
        onChange={(event) =>
          onFiltersChange({ ...filters, query: event.currentTarget.value })
        }
        placeholder={t("ui.workspaceReports.searchPlaceholder")}
        value={filters.query}
      />
      <Select
        data={[
          { value: "all", label: t("ui.workspaceReports.templateFilterAll") },
          {
            value: "configured",
            label: t("ui.workspaceReports.templateFilterConfigured"),
          },
          {
            value: "missing",
            label: t("ui.workspaceReports.templateFilterMissing"),
          },
        ]}
        label={t("ui.workspaceReports.templateFilter")}
        onChange={(template) => {
          if (
            template === "all" ||
            template === "configured" ||
            template === "missing"
          )
            onFiltersChange({ ...filters, template });
        }}
        value={filters.template}
      />
      <Group aria-live="polite" gap="xs" role="status">
        <Text size="sm">
          {t("ui.workspaceReports.resultCount", {
            filtered: String(filteredCount),
            total: String(totalCount),
          })}
        </Text>
        {hasActiveFilters ? (
          <Button onClick={onClearFilters} size="xs" variant="subtle">
            {t("ui.workspaceReports.clearFilters")}
          </Button>
        ) : null}
      </Group>
      {!feedback.hasMatches ? (
        <Paper className="empty" withBorder p="xl" role="status">
          <Stack align="flex-start">
            <Text>{t("ui.workspaceReports.filtersEmpty")}</Text>
            <Button onClick={onClearFilters} variant="light">
              {t("ui.workspaceReports.clearFilters")}
            </Button>
          </Stack>
        </Paper>
      ) : null}
    </>
  );
}

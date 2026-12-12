import { Alert, Button, Loader, MultiSelect, Stack, Text } from "@mantine/core";
import type { SystemReport } from "../../apiTypes";
import { useTranslation } from "../../i18n";

type FlowReportSelectorProperties = {
  reports: SystemReport[];
  reportIds: string[];
  isLoading?: boolean;
  isUnavailable?: boolean;
  onChange: (reportIds: string[]) => void;
  onRetry?: () => void;
};

/** Reports are reusable checks the agent performs while running a Flow. */
export function FlowReportSelector({
  reports,
  reportIds,
  isLoading = false,
  isUnavailable = false,
  onChange,
  onRetry,
}: FlowReportSelectorProperties) {
  const { t } = useTranslation();

  return (
    <div>
      {isUnavailable ? (
        <Alert color="red" role="alert" title={t("ui.flow.reportsUnavailable")}>
          <Stack align="flex-start" gap="xs">
            <Text>{t("ui.flow.reportsUnavailableDescription")}</Text>
            {onRetry ? (
              <Button onClick={onRetry} variant="light">
                {t("ui.flow.reportsRetry")}
              </Button>
            ) : null}
          </Stack>
        </Alert>
      ) : null}
      <MultiSelect
        clearable
        data={reports.map((report) => ({
          value: report.id,
          label: report.description
            ? `${report.name} — ${report.description}`
            : report.name,
        }))}
        description={
          <Text c="var(--mantine-color-text)" component="span" size="sm">
            {t("ui.flow.reportsHelp")}
          </Text>
        }
        disabled={isUnavailable || (!reports.length && !isLoading)}
        label={t("ui.flow.reports")}
        nothingFoundMessage={t("ui.flow.reportsEmpty")}
        placeholder={t("ui.flow.reportsPlaceholder")}
        rightSection={isLoading ? <Loader size="xs" /> : null}
        searchable
        value={reportIds}
        onChange={onChange}
      />
      {!isLoading && !isUnavailable && reports.length === 0 ? (
        <Text c="var(--mantine-color-text)" mt="xs" size="sm">
          {t("ui.flow.reportsEmpty")}
        </Text>
      ) : null}
    </div>
  );
}

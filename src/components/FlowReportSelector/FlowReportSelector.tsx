import { Loader, MultiSelect, Text } from "@mantine/core";
import type { SystemReport } from "../../apiTypes";
import { useTranslation } from "../../i18n";

type FlowReportSelectorProperties = {
  reports: SystemReport[];
  reportIds: string[];
  isLoading?: boolean;
  onChange: (reportIds: string[]) => void;
};

/** Reports are reusable checks the agent performs while running a Flow. */
export function FlowReportSelector({
  reports,
  reportIds,
  isLoading = false,
  onChange,
}: FlowReportSelectorProperties) {
  const { t } = useTranslation();

  return (
    <div>
      <MultiSelect
        clearable
        data={reports.map((report) => ({
          value: report.id,
          label: report.description
            ? `${report.name} — ${report.description}`
            : report.name,
        }))}
        description={
          <Text c="var(--mantine-color-text)" size="sm">
            {t("ui.flow.reportsHelp")}
          </Text>
        }
        disabled={!reports.length && !isLoading}
        label={t("ui.flow.reports")}
        nothingFoundMessage={t("ui.flow.reportsEmpty")}
        placeholder={t("ui.flow.reportsPlaceholder")}
        rightSection={isLoading ? <Loader size="xs" /> : null}
        searchable
        value={reportIds}
        onChange={onChange}
      />
      {!isLoading && reports.length === 0 ? (
        <Text c="var(--mantine-color-text)" mt="xs" size="sm">
          {t("ui.flow.reportsEmpty")}
        </Text>
      ) : null}
    </div>
  );
}

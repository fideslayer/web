import { TextInput } from "@mantine/core";
import { FlowReportSelector } from "../../../components/FlowReportSelector/FlowReportSelector";
import { useTranslation } from "../../../i18n";
import type { SystemReport } from "../../../apiTypes";

type FlowEditorFieldsProps = {
  isLoadingReports: boolean;
  isReportsUnavailable: boolean;
  name: string;
  onChangeName: (name: string) => void;
  onChangeReportIds: (reportIds: string[]) => void;
  onChangeInstructions: (instructions: string) => void;
  onRetryReports: () => void;
  reportIds: string[];
  reports: SystemReport[];
  instructions: string;
};

export function FlowEditorFields({
  isLoadingReports,
  isReportsUnavailable,
  name,
  onChangeName,
  onChangeReportIds,
  onChangeInstructions,
  onRetryReports,
  reportIds,
  reports,
  instructions,
}: FlowEditorFieldsProps) {
  const { t } = useTranslation();

  return (
    <>
      <TextInput
        label={t("ui.flow.name")}
        onChange={(event) => onChangeName(event.currentTarget.value)}
        required
        value={name}
      />
      <TextInput
        label={t("ui.flow.instructions")}
        onChange={(event) => onChangeInstructions(event.currentTarget.value)}
        required
        value={instructions}
      />
      <FlowReportSelector
        isLoading={isLoadingReports}
        isUnavailable={isReportsUnavailable}
        onChange={onChangeReportIds}
        onRetry={onRetryReports}
        reportIds={reportIds}
        reports={reports}
      />
    </>
  );
}

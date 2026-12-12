import { TextInput } from "@mantine/core";
import { FlowInstructionsField } from "../../../components/FlowForm/FlowInstructionsField";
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
  instructionsError?: string | null;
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
  instructionsError,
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
      <FlowInstructionsField
        error={instructionsError}
        onChange={onChangeInstructions}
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

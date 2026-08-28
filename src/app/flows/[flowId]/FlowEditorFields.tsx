import { TextInput } from "@mantine/core";
import { FlowReportSelector } from "../../../components/FlowReportSelector/FlowReportSelector";
import { useTranslation } from "../../../i18n";
import type { SystemReport } from "../../../apiTypes";

type FlowEditorFieldsProps = {
  isLoadingReports: boolean;
  name: string;
  onChangeName: (name: string) => void;
  onChangeReportIds: (reportIds: string[]) => void;
  onChangeSkill: (skill: string) => void;
  reportIds: string[];
  reports: SystemReport[];
  skill: string;
};

export function FlowEditorFields({
  isLoadingReports,
  name,
  onChangeName,
  onChangeReportIds,
  onChangeSkill,
  reportIds,
  reports,
  skill,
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
        label={t("ui.flow.skill")}
        onChange={(event) => onChangeSkill(event.currentTarget.value)}
        required
        value={skill}
      />
      <FlowReportSelector
        isLoading={isLoadingReports}
        onChange={onChangeReportIds}
        reportIds={reportIds}
        reports={reports}
      />
    </>
  );
}

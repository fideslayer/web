import { Button } from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../../../i18n";
import { APP_PATHS } from "../../../paths";
import { systemReportCreationPath } from "../../../system-report-navigation";

type SystemReportCreationActionProps = {
  returnPath: string;
  workspaceName: string | undefined;
};

export function SystemReportCreationAction({
  returnPath,
  workspaceName,
}: SystemReportCreationActionProps) {
  const { t } = useTranslation();
  const newReportPath = workspaceName
    ? APP_PATHS.workspaceNewReport(workspaceName)
    : APP_PATHS.newReport;
  const reportCreationPath = systemReportCreationPath(
    newReportPath,
    returnPath,
  );

  return (
    <Button component={Link} href={reportCreationPath}>
      {t("ui.workspaceReports.create")}
    </Button>
  );
}

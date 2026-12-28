import { Button } from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../../../i18n";
import { APP_PATHS } from "../../../paths";
import { systemReportCreationPath } from "../../../navigation-paths/system-report-navigation";

type SystemReportCreationActionProps = {
  returnPath: string;
  systemId: string;
  workspaceId: string | null;
  workspaceName: string | undefined;
};

export function SystemReportCreationAction({
  returnPath,
  systemId,
  workspaceId,
  workspaceName,
}: SystemReportCreationActionProps) {
  const { t } = useTranslation();
  const newReportPath = workspaceId
    ? APP_PATHS.workspaceIdSystemNewReport(workspaceId, systemId)
    : workspaceName
      ? APP_PATHS.workspaceSystemNewReport(workspaceName, systemId)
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

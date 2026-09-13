import { Button } from "@mantine/core";
import { Link } from "react-router-dom";
import { useTranslation } from "../../../../i18n";
import { APP_PATHS } from "../../../paths";
import { workspaceIdSystemPath } from "../../../workspace-id-system-path";

type SystemReportCreationActionProps = {
  systemId: string;
  workspaceId: string | undefined;
  workspaceName: string | undefined;
};

export function SystemReportCreationAction({
  systemId,
  workspaceId,
  workspaceName,
}: SystemReportCreationActionProps) {
  const { t } = useTranslation();
  const reportCreationPath = workspaceId
    ? workspaceIdSystemPath(workspaceId, systemId, "reports/new")
    : workspaceName
      ? `${APP_PATHS.workspaceSystemReports(workspaceName, systemId)}/new`
      : `${APP_PATHS.systemReports(systemId)}/new`;

  return (
    <Button component={Link} to={reportCreationPath}>
      {t("ui.workspaceReports.create")}
    </Button>
  );
}

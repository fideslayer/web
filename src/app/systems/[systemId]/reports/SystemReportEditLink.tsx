import { Button } from "@mantine/core";
import { Link } from "react-router-dom";
import {
  systemReportPath,
  workspaceSystemReportPath,
} from "../../../system-report-navigation";

type SystemReportEditLinkProps = {
  label: string;
  reportId: string;
  returnTo: string;
  systemId: string;
  workspaceId: string | null;
  workspaceName: string | undefined;
};

export function SystemReportEditLink({
  label,
  reportId,
  returnTo,
  systemId,
  workspaceId,
  workspaceName,
}: SystemReportEditLinkProps) {
  const reportPath = workspaceId
    ? workspaceSystemReportPath(workspaceId, systemId, reportId, returnTo)
    : systemReportPath(workspaceName, reportId, returnTo);

  return (
    <Button
      component={Link}
      size="compact-sm"
      to={reportPath}
      variant="outline"
    >
      {label}
    </Button>
  );
}

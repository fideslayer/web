import { Button } from "@mantine/core";
import { Link } from "react-router-dom";
import { systemReportPath } from "../../../system-report-navigation";

type SystemReportEditLinkProps = {
  label: string;
  reportId: string;
  returnTo: string;
  workspaceName: string | undefined;
};

export function SystemReportEditLink({
  label,
  reportId,
  returnTo,
  workspaceName,
}: SystemReportEditLinkProps) {
  return (
    <Button
      component={Link}
      size="compact-sm"
      to={systemReportPath(workspaceName, reportId, returnTo)}
      variant="outline"
    >
      {label}
    </Button>
  );
}

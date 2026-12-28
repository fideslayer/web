import { Button } from "@mantine/core";
import Link from "next/link";
import {
  systemReportPath,
  workspaceSystemReportPath,
} from "../../../navigation-paths/system-report-navigation";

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
      href={reportPath}
      variant="outline"
    >
      {label}
    </Button>
  );
}

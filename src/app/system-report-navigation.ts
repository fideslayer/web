import { APP_PATHS } from "./paths";

export function systemReportPath(
  workspaceName: string | undefined,
  reportId: string,
): string {
  return workspaceName
    ? APP_PATHS.workspaceReport(workspaceName, reportId)
    : APP_PATHS.report(reportId);
}

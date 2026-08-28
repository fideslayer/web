import { APP_PATHS } from "./paths";

const systemReportsPathPattern =
  /^\/(?:workspace\/[^/?#]+\/)?systems\/[^/?#]+\/reports(?:\?[^#]*)?$/;

export function systemReportPath(
  workspaceName: string | undefined,
  reportId: string,
  returnTo?: string,
): string {
  const reportPath = workspaceName
    ? APP_PATHS.workspaceReport(workspaceName, reportId)
    : APP_PATHS.report(reportId);

  return returnTo
    ? `${reportPath}?returnTo=${encodeURIComponent(returnTo)}`
    : reportPath;
}

export function systemReportReturnPath(
  returnTo: string | null,
  fallback: string,
): string {
  return returnTo && systemReportsPathPattern.test(returnTo)
    ? returnTo
    : fallback;
}

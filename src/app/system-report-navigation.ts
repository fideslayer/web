import { APP_PATHS } from "./paths";
import { workspaceIdSystemPath } from "./workspace-id-system-path";

const systemReportsPathPattern =
  /^\/(?:(?:workspace|workspaces)\/[^/?#]+\/)?systems\/([^/?#]+)\/reports(?:\?[^#]*)?$/;

export type SystemReportCreationContext = {
  returnPath: string;
  systemId: string;
};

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

export function workspaceSystemReportPath(
  workspaceId: string,
  systemId: string,
  reportId: string,
  returnTo?: string,
): string {
  const reportPath = `/workspaces/${encodeURIComponent(workspaceId)}/systems/${encodeURIComponent(systemId)}/reports/${encodeURIComponent(reportId)}`;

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

export function systemReportCreationPath(
  newReportPath: string,
  returnPath: string,
): string {
  return `${newReportPath}?returnTo=${encodeURIComponent(returnPath)}`;
}

export function systemReportCreationContext(
  returnPath: string | null,
): SystemReportCreationContext | null {
  const matchedPath = returnPath?.match(systemReportsPathPattern);
  const encodedSystemId = matchedPath?.[1];

  if (!returnPath || !encodedSystemId) return null;

  try {
    return { returnPath, systemId: decodeURIComponent(encodedSystemId) };
  } catch {
    return null;
  }
}

export function systemReportCreationRouteContext({
  systemId,
  workspaceId,
  workspaceName,
}: {
  systemId: string | undefined;
  workspaceId: string | undefined;
  workspaceName: string | undefined;
}): SystemReportCreationContext | null {
  if (!systemId) return null;

  try {
    const decodedSystemId = decodeURIComponent(systemId);
    const returnPath = workspaceId
      ? workspaceIdSystemPath(workspaceId, decodedSystemId, "reports")
      : workspaceName
        ? APP_PATHS.workspaceSystemReports(workspaceName, decodedSystemId)
        : APP_PATHS.systemReports(decodedSystemId);

    return { returnPath, systemId: decodedSystemId };
  } catch {
    return null;
  }
}

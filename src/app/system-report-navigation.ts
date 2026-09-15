import { APP_PATHS } from "./paths";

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
  requireSameCatalog = false,
): string {
  return returnTo &&
    systemReportsPathPattern.test(returnTo) &&
    (!requireSameCatalog || returnTo.split("?")[0] === fallback)
    ? returnTo
    : fallback;
}

export function systemReportCreationPathForSystem(
  workspaceId: string | null | undefined,
  systemId: string,
): string {
  return workspaceId
    ? APP_PATHS.workspaceIdSystemNewReport(workspaceId, systemId)
    : APP_PATHS.systemNewReport(systemId);
}

export function systemReportCreationContext(
  returnPath: string | null,
  route: {
    systemId?: string;
    workspaceId?: string;
    workspaceName?: string;
  } = {},
): SystemReportCreationContext | null {
  if (route.systemId) {
    const catalogPath = route.workspaceId
      ? `/workspaces/${encodeURIComponent(route.workspaceId)}/systems/${encodeURIComponent(route.systemId)}/reports`
      : route.workspaceName
        ? APP_PATHS.workspaceSystemReports(route.workspaceName, route.systemId)
        : APP_PATHS.systemReports(route.systemId);
    return { systemId: route.systemId, returnPath: catalogPath };
  }
  const legacyWorkspace = returnPath?.match(/^\/workspaces\/([^/?#]+)\//)?.[1];
  if (
    legacyWorkspace &&
    route.workspaceId &&
    legacyWorkspace !== encodeURIComponent(route.workspaceId)
  )
    return null;
  const matchedPath = returnPath?.match(systemReportsPathPattern);
  const encodedSystemId = matchedPath?.[1];

  if (!returnPath || !encodedSystemId) return null;

  try {
    return { returnPath, systemId: decodeURIComponent(encodedSystemId) };
  } catch {
    return null;
  }
}

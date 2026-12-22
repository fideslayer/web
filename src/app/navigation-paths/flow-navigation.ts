import { APP_PATHS } from "../paths";

const systemFlowsPathPattern =
  /^\/(?:(?:workspace|workspaces)\/[^/?#]+\/|[^/?#]+\/)?systems\/[^/?#]+\/flows(?:\?[^#]*)?$/;

export function systemFlowPath(
  workspaceName: string | undefined,
  flowId: string,
  returnTo?: string,
): string {
  const flowPath = workspaceName
    ? APP_PATHS.workspaceFlow(workspaceName, flowId)
    : APP_PATHS.flow(flowId);

  return returnTo
    ? `${flowPath}?returnTo=${encodeURIComponent(returnTo)}`
    : flowPath;
}

export function workspaceSystemFlowPath(
  workspaceId: string,
  systemId: string,
  flowId: string,
  returnTo?: string,
): string {
  const flowPath = `/workspaces/${encodeURIComponent(workspaceId)}/systems/${encodeURIComponent(systemId)}/flows/${encodeURIComponent(flowId)}`;

  return returnTo
    ? `${flowPath}?returnTo=${encodeURIComponent(returnTo)}`
    : flowPath;
}

export function namedWorkspaceSystemFlowCreationPath(
  workspaceName: string,
  systemId: string,
  reportId: string,
): string {
  return `/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/flow/new?report=${encodeURIComponent(reportId)}`;
}

export function newSystemFlowPath(
  workspaceName: string | undefined,
  workspaceId: string | null | undefined,
  systemId: string,
): string | null {
  if (!workspaceId) return null;

  if (workspaceName) return APP_PATHS.newWorkspaceFlow(workspaceName, systemId);

  return APP_PATHS.newSystemFlow(workspaceId, systemId);
}

export function systemFlowReturnPath(
  returnTo: string | null,
  fallback: string,
): string {
  return returnTo && systemFlowsPathPattern.test(returnTo)
    ? returnTo
    : fallback;
}

export function flowEditorReturnPath(
  workspaceName: string | undefined,
  systemId: string | null | undefined,
  returnTo: string | null,
  workspaceId?: string,
): string {
  const fallback = systemId
    ? workspaceId
      ? `/workspaces/${encodeURIComponent(workspaceId)}/systems/${encodeURIComponent(systemId)}/flows`
      : workspaceName
        ? APP_PATHS.workspaceSystemFlows(workspaceName, systemId)
        : APP_PATHS.systemFlows(systemId)
    : APP_PATHS.home;

  return systemFlowReturnPath(returnTo, fallback);
}

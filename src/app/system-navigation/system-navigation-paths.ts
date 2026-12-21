import { APP_PATHS } from "../paths";

export function systemNavigationPaths(
  activeSystemId: string | null,
  workspaceName: string | null,
  workspaceId?: string,
) {
  if (!activeSystemId) return null;

  if (workspaceId) {
    const base = `/workspaces/${encodeURIComponent(workspaceId)}/systems/${encodeURIComponent(activeSystemId)}`;
    return {
      overviewPath: base,
      settingsPath: `${base}/settings`,
      environmentsPath: `${base}/environments`,
      flowsPath: `${base}/flows`,
      reportsPath: `${base}/reports`,
      runsPath: `${base}/runs`,
      historyPath: `${base}/runs/history`,
    };
  }

  if (workspaceName) {
    return {
      environmentsPath: APP_PATHS.workspaceSystemEnvironments(
        workspaceName,
        activeSystemId,
      ),
      flowsPath: APP_PATHS.workspaceSystemFlows(workspaceName, activeSystemId),
      historyPath: APP_PATHS.workspaceSystemRunHistory(
        workspaceName,
        activeSystemId,
      ),
      overviewPath: APP_PATHS.workspaceSystem(workspaceName, activeSystemId),
      reportsPath: APP_PATHS.workspaceSystemReports(
        workspaceName,
        activeSystemId,
      ),
      runsPath: APP_PATHS.workspaceSystemRuns(workspaceName, activeSystemId),
      settingsPath: APP_PATHS.workspaceSystemSettings(
        workspaceName,
        activeSystemId,
      ),
    };
  }

  return {
    environmentsPath: APP_PATHS.systemEnvironments(activeSystemId),
    flowsPath: APP_PATHS.systemFlows(activeSystemId),
    historyPath: APP_PATHS.systemRunHistory(activeSystemId),
    overviewPath: APP_PATHS.system(activeSystemId),
    reportsPath: APP_PATHS.systemReports(activeSystemId),
    runsPath: APP_PATHS.systemRuns(activeSystemId),
    settingsPath: APP_PATHS.systemSettings(activeSystemId),
  };
}

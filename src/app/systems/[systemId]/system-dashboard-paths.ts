import {
  systemFlowPath,
  workspaceSystemFlowPath,
} from "../../navigation-paths/flow-navigation";
import { APP_PATHS } from "../../paths";
import { workspaceIdSystemPath } from "../../workspace-routing/workspace-id-system-path";

type SystemDashboardPathContext = {
  systemId: string;
  workspaceId: string | undefined;
  workspaceName: string | undefined;
};

export function systemDashboardPaths({
  systemId,
  workspaceId,
  workspaceName,
}: SystemDashboardPathContext) {
  const workspacePath = (suffix: string) =>
    workspaceId ? workspaceIdSystemPath(workspaceId, systemId, suffix) : null;

  return {
    environmentsPath:
      workspacePath("environments") ??
      (workspaceName
        ? APP_PATHS.workspaceSystemEnvironments(workspaceName, systemId)
        : APP_PATHS.systemEnvironments(systemId)),
    flowPath: (flowId: string) =>
      workspaceId
        ? workspaceSystemFlowPath(workspaceId, systemId, flowId)
        : systemFlowPath(workspaceName, flowId),
    flowsPath:
      workspacePath("flows") ??
      (workspaceName
        ? APP_PATHS.workspaceSystemFlows(workspaceName, systemId)
        : APP_PATHS.systemFlows(systemId)),
    missNewPath:
      workspacePath("misses/new") ?? APP_PATHS.systemMissNew(systemId),
    reportsPath:
      workspacePath("reports") ??
      (workspaceName
        ? APP_PATHS.workspaceSystemReports(workspaceName, systemId)
        : APP_PATHS.systemReports(systemId)),
    runHistoryPath:
      workspacePath("runs/history") ??
      (workspaceName
        ? APP_PATHS.workspaceSystemRunHistory(workspaceName, systemId)
        : APP_PATHS.systemRunHistory(systemId)),
    runPath: (runId: string) =>
      workspacePath(`runs/${encodeURIComponent(runId)}`) ??
      (workspaceName
        ? APP_PATHS.workspaceSystemRun(workspaceName, systemId, runId)
        : APP_PATHS.systemRun(systemId, runId)),
    runsPath:
      workspacePath("runs") ??
      (workspaceName
        ? APP_PATHS.workspaceSystemRuns(workspaceName, systemId)
        : APP_PATHS.systemRuns(systemId)),
    settingsPath:
      workspacePath("settings") ??
      (workspaceName
        ? APP_PATHS.workspaceSystemSettings(workspaceName, systemId)
        : APP_PATHS.systemSettings(systemId)),
  };
}

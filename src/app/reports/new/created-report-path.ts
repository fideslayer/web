import {
  namedWorkspaceSystemReportPath,
  systemReportCreationContext,
  systemReportPath,
  workspaceSystemReportPath,
} from "../../navigation-paths/system-report-navigation";

export function createdReportPath(
  workspaceId: string,
  workspaceName: string,
  creationContext: ReturnType<typeof systemReportCreationContext>,
  createdReport: { id: string } | null,
) {
  return creationContext &&
    workspaceId &&
    creationContext.returnPath.startsWith("/workspaces/")
    ? workspaceSystemReportPath(
        workspaceId,
        creationContext.systemId,
        createdReport?.id ?? "",
        creationContext.returnPath,
      )
    : creationContext &&
        workspaceName &&
        creationContext.returnPath.startsWith(
          `/${encodeURIComponent(workspaceName)}/systems/`,
        )
      ? namedWorkspaceSystemReportPath(
          workspaceName,
          creationContext.systemId,
          createdReport?.id ?? "",
          creationContext.returnPath,
        )
      : systemReportPath(
          workspaceName,
          createdReport?.id ?? "",
          creationContext?.returnPath,
        );
}

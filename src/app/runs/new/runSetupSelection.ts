import type { Flow, WorkspaceReport } from "../../../api";

export type RunSetupSelection = {
  flowIds: string[];
  reportIds: string[];
  systemId: string | undefined;
};

export function runSetupSelectionFromSearchParameters(
  searchParameters: URLSearchParams,
  flows: readonly Pick<Flow, "id" | "report_ids" | "system_id">[],
  reports: readonly Pick<WorkspaceReport, "id">[],
): RunSetupSelection {
  const selectedFlow = flows.find(
    (flow) => flow.id === searchParameters.get("flow"),
  );
  const reportIds = new Set<string>();
  const requestedReportId = searchParameters.get("report");

  if (
    requestedReportId &&
    reports.some((report) => report.id === requestedReportId)
  ) {
    reportIds.add(requestedReportId);
  }
  for (const reportId of selectedFlow?.report_ids ?? []) {
    if (reports.some((report) => report.id === reportId))
      reportIds.add(reportId);
  }

  return {
    flowIds: selectedFlow ? [selectedFlow.id] : [],
    reportIds: [...reportIds],
    systemId: selectedFlow?.system_id ?? undefined,
  };
}

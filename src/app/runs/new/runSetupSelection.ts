import type { Flow, WorkspaceReport } from "../../../api";

type SelectableFlow = Pick<Flow, "id" | "report_ids" | "system_id">;

export type RunSetupSelection<FlowRecord extends SelectableFlow> = {
  availableFlows: FlowRecord[];
  flowIds: string[];
  reportIds: string[];
  systemId: string | undefined;
};

export function runSetupSelectionFromSearchParameters<
  FlowRecord extends SelectableFlow,
>(
  searchParameters: URLSearchParams,
  flows: readonly FlowRecord[],
  reports: readonly Pick<WorkspaceReport, "id">[],
  routeSystemId?: string,
): RunSetupSelection<FlowRecord> {
  const requestedSystemId = routeSystemId ?? searchParameters.get("system");
  const availableFlows = requestedSystemId
    ? flows.filter((flow) => flow.system_id === requestedSystemId)
    : [...flows];
  const selectedFlow = flows.find(
    (flow) =>
      flow.id === searchParameters.get("flow") &&
      (!requestedSystemId || flow.system_id === requestedSystemId),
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
    availableFlows,
    flowIds: selectedFlow ? [selectedFlow.id] : [],
    reportIds: [...reportIds],
    systemId:
      requestedSystemId && availableFlows.length > 0
        ? requestedSystemId
        : (selectedFlow?.system_id ?? undefined),
  };
}

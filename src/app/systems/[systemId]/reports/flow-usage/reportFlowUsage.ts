import type { Flow } from "../../../../../apiTypes";

export function flowsUsingReport(flows: Flow[], reportId: string) {
  return flows.filter((flow) => flow.report_ids.includes(reportId));
}

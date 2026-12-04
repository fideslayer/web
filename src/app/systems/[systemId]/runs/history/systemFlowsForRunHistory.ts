import type { Flow } from "../../../../../api";

export function systemFlowsForRunHistory(flows: Flow[], systemId: string) {
  return flows.filter((flow) => flow.system_id === systemId);
}

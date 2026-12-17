import type { Flow } from "../../../../api";

export function latestSystemFlow(
  flows: Flow[],
  systemId: string,
): Flow | undefined {
  let latestFlow: Flow | undefined;

  for (const flow of flows) {
    if (
      flow.system_id === systemId &&
      (!latestFlow ||
        Date.parse(flow.created_at) > Date.parse(latestFlow.created_at))
    ) {
      latestFlow = flow;
    }
  }

  return latestFlow;
}

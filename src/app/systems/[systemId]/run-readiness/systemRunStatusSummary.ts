import type { Flow, Run } from "../../../../api";

export type SystemRunStatusSummary = {
  activeCount: number;
  attentionCount: number;
};

export function systemRunStatusSummary(
  flows: Flow[],
  runs: Run[],
  systemId: string,
): SystemRunStatusSummary {
  const systemFlowIds = new Set(
    flows.filter((flow) => flow.system_id === systemId).map((flow) => flow.id),
  );
  const systemRuns = runs.filter((run) => systemFlowIds.has(run.flow_id));

  return {
    activeCount: systemRuns.filter((run) =>
      ["ready", "initializing", "running"].includes(run.status),
    ).length,
    attentionCount: systemRuns.filter((run) =>
      ["blocked", "failed"].includes(run.status),
    ).length,
  };
}

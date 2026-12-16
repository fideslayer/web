import type { Flow, Run } from "../../../../api";

export function latestSystemRun(
  flows: Flow[],
  runs: Run[],
  systemId: string,
): Run | undefined {
  const systemFlowIds = new Set(
    flows.filter((flow) => flow.system_id === systemId).map((flow) => flow.id),
  );

  return runs
    .filter((run) => systemFlowIds.has(run.flow_id))
    .reduce<Run | undefined>((latest, run) => {
      if (
        !latest ||
        Date.parse(run.created_at) > Date.parse(latest.created_at)
      ) {
        return run;
      }

      return latest;
    }, undefined);
}

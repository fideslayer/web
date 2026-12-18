type FlowReference = {
  id: string;
  system_id?: string | null;
};

type RunReference = {
  flow_id: string;
};

export function systemRunHistoryCount(
  flows: FlowReference[],
  runs: RunReference[],
  systemId: string,
): number {
  const flowIds = new Set(
    flows.filter((flow) => flow.system_id === systemId).map((flow) => flow.id),
  );

  return runs.filter((run) => flowIds.has(run.flow_id)).length;
}

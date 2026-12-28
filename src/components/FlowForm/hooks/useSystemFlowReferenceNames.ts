import { useFlowsQuery } from "../../../app/queries/flowsAndRuns";

export function useSystemFlowReferenceNames(systemId: string): string[] {
  const flowsQuery = useFlowsQuery();
  return (flowsQuery.data ?? [])
    .filter((flow) => flow.system_id === systemId)
    .map((flow) => flow.name);
}

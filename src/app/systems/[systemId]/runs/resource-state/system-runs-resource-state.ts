export type SystemRunsResource = "flows" | "runs";
export type SystemRunsResourceState = "loading" | "unavailable" | "ready";

type SystemRunsQueryState = {
  isError: boolean;
  isPending: boolean;
};

type SystemRunsResourceStates = {
  flows: SystemRunsQueryState;
  runs: SystemRunsQueryState;
};

export function systemRunsResourceState({
  flows,
  runs,
}: SystemRunsResourceStates): SystemRunsResourceState {
  if (flows.isError || runs.isError) return "unavailable";
  if (flows.isPending || runs.isPending) return "loading";
  return "ready";
}

export function unavailableSystemRunsResources({
  flows,
  runs,
}: SystemRunsResourceStates): SystemRunsResource[] {
  return [
    ...(flows.isError ? (["flows"] as const) : []),
    ...(runs.isError ? (["runs"] as const) : []),
  ];
}

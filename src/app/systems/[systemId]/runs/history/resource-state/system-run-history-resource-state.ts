export type SystemRunHistoryResource = "flows" | "runs";
export type SystemRunHistoryResourceState = "loading" | "unavailable" | "ready";

type SystemRunHistoryQueryState = {
  isError: boolean;
  isPending: boolean;
};

type SystemRunHistoryResourceStates = {
  flows: SystemRunHistoryQueryState;
  runs: SystemRunHistoryQueryState;
};

export function systemRunHistoryResourceState({
  flows,
  runs,
}: SystemRunHistoryResourceStates): SystemRunHistoryResourceState {
  if (flows.isError || runs.isError) return "unavailable";
  if (flows.isPending || runs.isPending) return "loading";
  return "ready";
}

export function unavailableSystemRunHistoryResources({
  flows,
  runs,
}: SystemRunHistoryResourceStates): SystemRunHistoryResource[] {
  return [
    ...(flows.isError ? (["flows"] as const) : []),
    ...(runs.isError ? (["runs"] as const) : []),
  ];
}

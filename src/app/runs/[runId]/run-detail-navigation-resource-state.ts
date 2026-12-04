export type RunDetailNavigationResource = "flows" | "runs";

type QueryState = {
  isError: boolean;
};

type RunDetailNavigationQueryStates = {
  flows: QueryState;
  runs: QueryState;
};

export function unavailableRunDetailNavigationResources({
  flows,
  runs,
}: RunDetailNavigationQueryStates): RunDetailNavigationResource[] {
  return [
    ...(flows.isError ? (["flows"] as const) : []),
    ...(runs.isError ? (["runs"] as const) : []),
  ];
}

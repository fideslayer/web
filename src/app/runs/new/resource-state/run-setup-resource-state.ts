export type RunSetupResource = "flows" | "reports";
export type RunSetupResourceState = "loading" | "unavailable" | "ready";

type RunSetupQueryState = {
  isError: boolean;
  isPending: boolean;
};

type RunSetupResourceStates = {
  flows: RunSetupQueryState;
  reports: RunSetupQueryState;
};

export function runSetupResourceState({
  flows,
  reports,
}: RunSetupResourceStates): RunSetupResourceState {
  if (flows.isError || reports.isError) return "unavailable";
  if (flows.isPending || reports.isPending) return "loading";
  return "ready";
}

export function unavailableRunSetupResources({
  flows,
  reports,
}: RunSetupResourceStates): RunSetupResource[] {
  return [
    ...(flows.isError ? (["flows"] as const) : []),
    ...(reports.isError ? (["reports"] as const) : []),
  ];
}

export type SystemNextStepResource =
  "environments" | "flows" | "reports" | "runs";
export type SystemNextStepResourceState = "loading" | "unavailable" | "ready";

type SystemNextStepQueryState = {
  isError: boolean;
  isPending: boolean;
};

type SystemNextStepResourceStates = {
  environments: SystemNextStepQueryState;
  flows: SystemNextStepQueryState;
  reports: SystemNextStepQueryState;
  runs: SystemNextStepQueryState;
};

export function systemNextStepResourceState({
  environments,
  flows,
  reports,
  runs,
}: SystemNextStepResourceStates): SystemNextStepResourceState {
  if (environments.isError || flows.isError || reports.isError || runs.isError)
    return "unavailable";
  if (
    environments.isPending ||
    flows.isPending ||
    reports.isPending ||
    runs.isPending
  )
    return "loading";
  return "ready";
}

export function unavailableSystemNextStepResources({
  environments,
  flows,
  reports,
  runs,
}: SystemNextStepResourceStates): SystemNextStepResource[] {
  return [
    ...(environments.isError ? (["environments"] as const) : []),
    ...(flows.isError ? (["flows"] as const) : []),
    ...(reports.isError ? (["reports"] as const) : []),
    ...(runs.isError ? (["runs"] as const) : []),
  ];
}

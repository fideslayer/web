export type FlowCreationSystemResourceState =
  "loading" | "unavailable" | "missing" | "ready";

type FlowCreationSystemQueryState = {
  hasSystem: boolean;
  isError: boolean;
  isPending: boolean;
};

export function flowCreationSystemResourceState({
  hasSystem,
  isError,
  isPending,
}: FlowCreationSystemQueryState): FlowCreationSystemResourceState {
  if (isError) return "unavailable";
  if (isPending) return "loading";
  if (!hasSystem) return "missing";
  return "ready";
}

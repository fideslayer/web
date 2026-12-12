export type EnvironmentSystemResourceState =
  "loading" | "unavailable" | "missing" | "ready";

type EnvironmentSystemQueryState = {
  hasSystem: boolean;
  isError: boolean;
  isPending: boolean;
};

export function environmentSystemResourceState({
  hasSystem,
  isError,
  isPending,
}: EnvironmentSystemQueryState): EnvironmentSystemResourceState {
  if (isError) return "unavailable";
  if (isPending) return "loading";
  if (!hasSystem) return "missing";
  return "ready";
}

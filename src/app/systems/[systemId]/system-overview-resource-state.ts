export type SystemOverviewResourceState =
  "loading" | "unavailable" | "missing" | "ready";

type SystemOverviewQueryState = {
  hasSystem: boolean;
  isError: boolean;
  isPending: boolean;
};

export function systemOverviewResourceState({
  hasSystem,
  isError,
  isPending,
}: SystemOverviewQueryState): SystemOverviewResourceState {
  if (isError) return "unavailable";
  if (isPending) return "loading";
  if (!hasSystem) return "missing";
  return "ready";
}

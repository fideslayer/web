export type SystemSettingsResourceState =
  "loading" | "unavailable" | "missing" | "ready";

type SystemSettingsQueryState = {
  hasSystem: boolean;
  isError: boolean;
  isPending: boolean;
};

export function systemSettingsResourceState({
  hasSystem,
  isError,
  isPending,
}: SystemSettingsQueryState): SystemSettingsResourceState {
  if (isError) return "unavailable";
  if (isPending) return "loading";
  if (!hasSystem) return "missing";
  return "ready";
}

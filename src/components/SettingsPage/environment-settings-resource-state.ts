export type EnvironmentSettingsResourceState =
  "loading" | "unavailable" | "ready";

export function environmentSettingsResourceState(
  isPending: boolean,
  isUnavailable: boolean,
): EnvironmentSettingsResourceState {
  if (isUnavailable) return "unavailable";
  if (isPending) return "loading";
  return "ready";
}

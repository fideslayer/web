export type SystemMembersResourceState = "loading" | "unavailable" | "ready";

export function systemMembersResourceState(
  isPending: boolean,
  isUnavailable: boolean,
): SystemMembersResourceState {
  if (isUnavailable) return "unavailable";
  if (isPending) return "loading";
  return "ready";
}

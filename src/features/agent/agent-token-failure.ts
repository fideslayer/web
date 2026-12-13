import type {
  AgentConnectionStatus,
  AgentTokenFailure,
} from "./agent-types";

const statusByTokenFailure = new Map<
  AgentTokenFailure,
  AgentConnectionStatus
>([
  ["access_denied", "consent-required"],
  ["consent_required", "consent-required"],
  ["interaction_required", "session-expired"],
  ["invalid_grant", "session-expired"],
  ["login_required", "session-expired"],
  ["network_error", "network-error"],
  ["timeout", "network-error"],
  ["unauthorized_client", "unavailable"],
  ["unknown", "unavailable"],
]);

export function statusForTokenFailure(
  failure: AgentTokenFailure,
): AgentConnectionStatus {
  return statusByTokenFailure.get(failure) ?? "unavailable";
}

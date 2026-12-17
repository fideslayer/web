import { auth0TokenFailureDiagnostic } from "../../auth/diagnostics/auth0-token-diagnostics";
import type { AgentTokenFailure } from "./agent-types";

const agentTokenFailureByCode = new Map<string, AgentTokenFailure>([
  ["access_denied", "access_denied"],
  ["consent_required", "consent_required"],
  ["interaction_required", "interaction_required"],
  ["invalid_grant", "invalid_grant"],
  ["login_required", "login_required"],
  ["network_error", "network_error"],
  ["timeout", "timeout"],
  ["unauthorized_client", "unauthorized_client"],
  ["unknown", "unknown"],
]);

export function agentTokenFailureFromError(error: Error): AgentTokenFailure {
  const diagnostic = auth0TokenFailureDiagnostic(error);
  const candidate = diagnostic.error ?? diagnostic.code;
  return agentTokenFailureByCode.get(candidate ?? "") ?? "unknown";
}

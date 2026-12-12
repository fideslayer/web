import { auth0TokenFailureDiagnostic } from "../../auth/auth0-token-diagnostics";
import type { AgentTokenFailure } from "./agent-types";

const agentTokenFailures = new Set<string>([
  "access_denied",
  "consent_required",
  "interaction_required",
  "invalid_grant",
  "login_required",
  "network_error",
  "timeout",
  "unauthorized_client",
  "unknown",
] satisfies AgentTokenFailure[]);

export function agentTokenFailureFromError(error: Error): AgentTokenFailure {
  const diagnostic = auth0TokenFailureDiagnostic(error);
  const candidate = diagnostic.error ?? diagnostic.code;
  return agentTokenFailures.has(candidate ?? "")
    ? (candidate as AgentTokenFailure)
    : "unknown";
}

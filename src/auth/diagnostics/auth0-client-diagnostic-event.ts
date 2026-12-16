import type { components } from "../../generated/registry-client-auth";

export type TokenFailureDiagnostic = {
  code?: string;
  error?: string;
  name?: string;
  statusCode?: number;
};

export type TokenPurpose = components["schemas"]["TokenPurpose"];
export type ClientAuthEvent = components["schemas"]["ClientAuthDiagnostic"];

export function clientAuthEvent(
  diagnostic: TokenFailureDiagnostic,
  auth0Domain: string,
): ClientAuthEvent {
  return {
    auth0Domain,
    failure: clientAuthFailure(diagnostic),
    ...(diagnostic.statusCode === undefined ||
    !Number.isInteger(diagnostic.statusCode) ||
    diagnostic.statusCode < 100 ||
    diagnostic.statusCode > 599
      ? {}
      : { httpStatus: diagnostic.statusCode }),
  };
}

function clientAuthFailure(
  diagnostic: TokenFailureDiagnostic,
): ClientAuthEvent["failure"] {
  const candidate = diagnostic.error ?? diagnostic.code ?? diagnostic.name;
  switch (candidate) {
    case "access_denied":
    case "consent_required":
    case "interaction_required":
    case "invalid_grant":
    case "login_required":
    case "network_error":
    case "timeout":
    case "unauthorized_client":
      return candidate;
    default:
      return "unknown";
  }
}

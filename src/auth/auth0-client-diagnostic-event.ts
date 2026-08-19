export type TokenFailureDiagnostic = {
  code?: string;
  error?: string;
  name?: string;
  statusCode?: number;
};

type ClientAuthEvent = {
  auth0Domain: string;
  failure:
    | "access_denied"
    | "consent_required"
    | "interaction_required"
    | "invalid_grant"
    | "login_required"
    | "network_error"
    | "timeout"
    | "unauthorized_client"
    | "unknown";
  httpStatus?: number;
};

export function clientAuthEvent(
  diagnostic: TokenFailureDiagnostic,
  auth0Domain: string,
): ClientAuthEvent {
  return {
    auth0Domain,
    failure: clientAuthFailure(diagnostic),
    ...(diagnostic.statusCode === undefined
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

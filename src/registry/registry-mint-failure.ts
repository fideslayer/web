import { auth0TokenFailureDiagnostic } from "../auth/diagnostics/auth0-token-diagnostics";

// A token mint that fails after a 401 can fail for reasons other than Auth0. Log only the fixed failure class and
// the HTTP status: the error text can carry credentials.
export function logRegistryMintFailure(error: unknown): void {
  console.error(
    "Registry token mint after 401 failed",
    auth0TokenFailureDiagnostic(error),
  );
}

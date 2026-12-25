import { useEffect, useRef, useState, type ReactNode } from "react";
import { z } from "zod";
import { accessTokenOptions } from "../access-token-options/access-token-options";
import { markAssistantDenied } from "../assistant-auth/assistant-bootstrap";
import { restoreAuthRedirectPath } from "../auth-redirect";
import type { AuthAppState } from "../session/auth-session-types";
import { useAuthSession } from "../session/auth-session";
import { SignInError } from "../sign-in-error/sign-in-error";
import { reportSignInFailure } from "../diagnostics/auth0-token-diagnostics";

const transactionSchema = z.object({
  state: z.string().min(1),
  code_verifier: z.string().min(1),
  response_type: z.literal("code"),
  audience: z.string(),
  appState: z.object({
    assistantAuthorization: z.literal(true),
    returnTo: z.string(),
  }),
});

function readSecondaryTransaction(clientId: string, audience: string) {
  try {
    // Read before the provider consumes its transaction. Never modify SDK storage.
    // The installed SDK throws OAuth errors before its success-path state/PKCE
    // checks, so denial recovery must additionally enforce those checks itself.
    const transaction = transactionSchema.parse(
      JSON.parse(sessionStorage.getItem(`a0.spajs.txs.${clientId}`) ?? "null"),
    );
    const query = new URLSearchParams(globalThis.location.search);
    return transaction.audience === audience &&
      query.getAll("state").length === 1 &&
      query.get("state") === transaction.state &&
      query.getAll("error").length === 1 &&
      query.get("error") === "access_denied" &&
      !query.has("code")
      ? transaction
      : null;
  } catch {
    return null;
  }
}

export function SecondaryCallbackRecovery({
  children,
  clientId,
  assistantAudience,
  apiAudience,
  onRedirectCallback = restoreAuthRedirectPath,
}: {
  children: ReactNode;
  clientId: string;
  assistantAudience: string;
  apiAudience: string;
  onRedirectCallback?: (appState?: AuthAppState) => void;
}) {
  const [transaction] = useState(() =>
    readSecondaryTransaction(clientId, assistantAudience),
  );
  // Only mounted under Auth0 (see AuthenticatedRoot). Its SDK error shape is the Auth0 one.
  const { error, getAccessToken, getIdTokenClaims } = useAuthSession();
  const attempted = useRef(false);
  const reported = useRef(false);
  useEffect(() => {
    const recovers =
      transaction &&
      error?.error === "access_denied" &&
      error.state === transaction.state;
    if (reported.current || !error || recovers) return;
    reported.current = true;
    void reportSignInFailure(error);
  }, [error, transaction]);
  useEffect(() => {
    if (
      attempted.current ||
      !transaction ||
      !error ||
      error.error !== "access_denied" ||
      error.state !== transaction.state
    )
      return;
    attempted.current = true;
    // Only restore ordinary access after the SDK can obtain the API token.
    // Primary login errors and malformed/absent transactions stay fail-closed.
    void getAccessToken(accessTokenOptions(apiAudience))
      .then(async (token) => {
        const claims = token ? await getIdTokenClaims() : undefined;
        if (typeof claims?.sub !== "string" || !claims.sub) {
          void reportSignInFailure(
            new SignInError("error", {
              reason: token ? "recovery_no_sub" : "recovery_no_token",
            }),
          );
          return;
        }
        try {
          markAssistantDenied(claims.sub, assistantAudience);
          onRedirectCallback(transaction.appState);
        } catch (failure) {
          // Sign-in worked here, so this is not a sign-in failure report.
          console.error("Sign-in recovery could not restore the page", {
            cause: failure instanceof Error ? failure.name : undefined,
          });
        }
      })
      .catch((failure: unknown) => reportSignInFailure(failure));
  }, [
    apiAudience,
    assistantAudience,
    error,
    getAccessToken,
    getIdTokenClaims,
    transaction,
    onRedirectCallback,
  ]);
  return <>{children}</>;
}

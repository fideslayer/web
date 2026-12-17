import {
  AuthenticationError,
  useAuth0,
  type AppState,
} from "@auth0/auth0-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { z } from "zod";
import { accessTokenOptions } from "../access-token-options/access-token-options";
import { markAssistantDenied } from "../assistant-auth/assistant-bootstrap";
import { restoreAuthRedirectPath } from "../auth-redirect";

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
  onRedirectCallback?: (appState?: AppState) => void;
}) {
  const [transaction] = useState(() =>
    readSecondaryTransaction(clientId, assistantAudience),
  );
  const { error, getAccessTokenSilently, getIdTokenClaims } = useAuth0();
  const attempted = useRef(false);
  useEffect(() => {
    if (
      attempted.current ||
      !transaction ||
      !(error instanceof AuthenticationError) ||
      error.error !== "access_denied" ||
      error.state !== transaction.state
    )
      return;
    attempted.current = true;
    // Only restore ordinary access after the SDK can obtain the API token.
    // Primary login errors and malformed/absent transactions stay fail-closed.
    void getAccessTokenSilently(accessTokenOptions(apiAudience))
      .then(async (token) => {
        if (!token) return;
        const claims = await getIdTokenClaims();
        if (typeof claims?.sub !== "string" || !claims.sub) return;
        markAssistantDenied(claims.sub, assistantAudience);
        onRedirectCallback(transaction.appState);
      })
      .catch(() => undefined);
  }, [
    apiAudience,
    assistantAudience,
    error,
    getAccessTokenSilently,
    getIdTokenClaims,
    transaction,
    onRedirectCallback,
  ]);
  return <>{children}</>;
}

import { z } from "zod";

export type EmailCodeErrorState = "wrong" | "expired" | "tooMany" | "error";

// Why a sign-in step failed when no provider answer says so. Fixed words only, safe to log.
type SignInFailureReason =
  | "config_missing"
  | "authorize_url_missing"
  | "ticket_invalid"
  | "network"
  | "recovery_no_token"
  | "recovery_no_sub";

// Carries a UI state, and the provider code and HTTP status for the sign-in report. Never provider messages.
// Every sign-in path throws it: the email code, the magic link and the callback recovery.
export class SignInError extends Error {
  readonly state: EmailCodeErrorState;
  readonly error?: string;
  readonly statusCode?: number;
  readonly reason?: SignInFailureReason;

  constructor(
    state: EmailCodeErrorState,
    details: {
      error?: string;
      statusCode?: number;
      reason?: SignInFailureReason;
    } = {},
  ) {
    super(state);
    this.name = "SignInError";
    this.state = state;
    this.error = details.error;
    this.statusCode = details.statusCode;
    this.reason = details.reason;
  }
}

// A fetch that never reaches the server becomes a typed network failure.
export async function providerFetch(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
): Promise<Response> {
  try {
    return await fetchImpl(url, init);
  } catch {
    throw new SignInError("error", {
      error: "network_error",
      reason: "network",
    });
  }
}

const providerErrorSchema = z.object({
  error: z.string().optional(),
  error_description: z.string().optional(),
});
type ProviderError = z.infer<typeof providerErrorSchema>;

async function readProviderError(response: Response): Promise<ProviderError> {
  const parsed = providerErrorSchema.safeParse(
    await response.json().catch(() => null),
  );
  return parsed.success ? parsed.data : {};
}

// ponytail: matches Auth0 error text; confirm real /co/authenticate bodies once infra is live.
function mapErrorState(
  status: number,
  body: ProviderError,
): EmailCodeErrorState {
  const error = body.error ?? "";
  if (status === 429 || error === "too_many_attempts") return "tooMany";
  if (/expired/i.test(`${error} ${body.error_description ?? ""}`)) {
    return "expired";
  }
  if (error === "invalid_grant" || error === "access_denied") return "wrong";
  return "error";
}

export async function providerFailure(response: Response) {
  const body = await readProviderError(response);
  return new SignInError(mapErrorState(response.status, body), {
    error: body.error,
    statusCode: response.status,
  });
}

// A plain wrong or expired code is the user's mistake, not a failed sign-in. Apply this to a code
// check only: on send, the same provider codes mean that sign-in is broken.
export function isUserCodeMistake(error: unknown): boolean {
  if (!(error instanceof SignInError)) return false;
  return (
    error.state === "expired" ||
    (error.state === "wrong" &&
      (error.statusCode === 401 || error.statusCode === 403))
  );
}

// The email code screens read its `state`.
export { SignInError as EmailCodeError };

import { isSpanContextValid, SpanStatusCode, trace } from "@opentelemetry/api";
import { z } from "zod";

export type SignInErrorState = "wrong" | "expired" | "tooMany" | "error";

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
  readonly state: SignInErrorState;
  readonly error?: string;
  readonly statusCode?: number;
  readonly reason?: SignInFailureReason;
  // The provider answer is about the code the person typed.
  readonly aboutCode: boolean;

  constructor(
    state: SignInErrorState,
    details: {
      error?: string;
      statusCode?: number;
      reason?: SignInFailureReason;
      aboutCode?: boolean;
      cause?: unknown;
    } = {},
  ) {
    super(state, { cause: details.cause });
    this.name = "SignInError";
    this.state = state;
    this.error = details.error;
    this.statusCode = details.statusCode;
    this.reason = details.reason;
    this.aboutCode = details.aboutCode ?? false;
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
  } catch (cause) {
    throw new SignInError("error", {
      error: "network_error",
      reason: "network",
      cause,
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
function mapErrorState(status: number, body: ProviderError): SignInErrorState {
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
    // Real Auth0 wording is not confirmed here: an unmatched answer is reported, noise beats silence.
    aboutCode: /verification code/i.test(body.error_description ?? ""),
  });
}

// A plain wrong or expired code is the user's mistake, not a failed sign-in. Apply this to a code
// check only: on send, the same provider codes mean that sign-in is broken.
export function isUserCodeMistake(error: unknown): boolean {
  if (!(error instanceof SignInError) || !error.aboutCode) return false;
  return (
    (error.state === "wrong" || error.state === "expired") &&
    (error.statusCode === 401 || error.statusCode === 403)
  );
}

export function recordSignInFailureSpan(
  event: {
    failure: string;
    httpStatus?: number | null;
    correlationId?: string;
  },
  route: string,
) {
  const { failure, httpStatus, correlationId } = event;
  const span = trace.getTracer("web-auth").startSpan("sign_in_failed", {
    attributes: {
      "auth.failure": failure,
      "http.route": route,
      "http.request.method": "POST",
      ...(httpStatus == null
        ? {}
        : { "http.response.status_code": httpStatus }),
      ...(correlationId ? { "correlation.id": correlationId } : {}),
    },
  });
  span.recordException({ name: "SignInFailure", message: failure });
  span.setStatus({ code: SpanStatusCode.ERROR, message: failure });
  span.end();
  // Without a registered tracer the context is all zeros, which finds nothing.
  const { traceId, spanId } = span.spanContext();
  const valid = isSpanContextValid(span.spanContext());
  return {
    span,
    traceId: valid ? traceId : undefined,
    spanId: valid ? spanId : undefined,
  };
}

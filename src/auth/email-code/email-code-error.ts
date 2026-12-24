import { z } from "zod";

export type EmailCodeErrorState = "wrong" | "expired" | "tooMany" | "error";

// Carries a UI state, and the provider code and HTTP status for the sign-in report. Never provider messages.
export class EmailCodeError extends Error {
  readonly state: EmailCodeErrorState;
  readonly error?: string;
  readonly statusCode?: number;

  constructor(
    state: EmailCodeErrorState,
    provider?: { error?: string; statusCode: number },
  ) {
    super(state);
    this.name = "EmailCodeError";
    this.state = state;
    this.error = provider?.error;
    this.statusCode = provider?.statusCode;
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
  return new EmailCodeError(mapErrorState(response.status, body), {
    error: body.error,
    statusCode: response.status,
  });
}

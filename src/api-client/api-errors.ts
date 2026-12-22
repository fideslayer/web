// A registry call that answered with an HTTP error. Keeps the status, the raw body and the trace id.
export class ApiError extends Error {
  readonly status: number;
  readonly body: string;
  readonly traceId: string | undefined;

  constructor(message: string, status: number, body: string, traceId?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
    this.traceId = traceId;
  }
}

// The request got no HTTP answer: offline, DNS, CORS or a dropped connection. The original is the cause.
export class NetworkError extends Error {
  readonly traceId: string | undefined;

  constructor(message: string, traceId: string | undefined, cause: unknown) {
    super(message, { cause });
    this.name = "NetworkError";
    this.traceId = traceId;
  }
}

// The answer had a success status, but its body could not be read or parsed. The original is the cause.
export class ResponseShapeError extends Error {
  readonly traceId: string | undefined;

  constructor(message: string, traceId: string | undefined, cause: unknown) {
    super(message, { cause });
    this.name = "ResponseShapeError";
    this.traceId = traceId;
  }
}

export function parseApiErrorMessage(body: string, status: number) {
  if (!body) return `API request failed: HTTP ${status}`;
  try {
    const parsed: { error?: unknown } = JSON.parse(body);
    if (typeof parsed.error === "string" && parsed.error.trim()) {
      return parsed.error.replace(/^bad request: /, "");
    }
  } catch {
    return body;
  }
  return body;
}

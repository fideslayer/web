import { trace } from "@opentelemetry/api";
import { ApiError } from "../../../../../../../../api-client/apiClient";
import type { CoverageTextKey } from "../../../../../../../../components/CoverageVerdict/coverage.translation";
import { GateForbidden } from "../coverage-queries";

const codes = new WeakMap<object, string>();
const logged = new WeakSet<object>();

/** The trace id the registry puts in an error body, or null when the body has none. */
function registryTraceId(body: string): string | null {
  try {
    const parsed: unknown = JSON.parse(body);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "trace_id" in parsed &&
      typeof parsed.trace_id === "string"
    ) {
      return parsed.trace_id;
    }
  } catch {
    // Not JSON: no registry trace id.
  }
  return null;
}

/** True when the read got a 404: the registry has no such run or commit. */
export function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

/** The fields logged when a verdict read fails. It never logs the response body. */
export function verdictErrorLogFields(
  operation: string,
  error: unknown,
  localCode: string,
  span: { traceId: string; spanId: string } | undefined,
) {
  const registryTrace =
    error instanceof ApiError ? registryTraceId(error.body) : null;
  return {
    traceCode: registryTrace ?? localCode,
    trace_id: registryTrace ?? span?.traceId ?? null,
    span_id: span?.spanId ?? null,
    operation,
    status: error instanceof ApiError ? error.status : null,
  };
}

/** The title and text that name the cause of a failed read. */
export function causeKeys(
  error: unknown,
  unknownStatus: boolean,
): {
  title: CoverageTextKey;
  body: CoverageTextKey;
  params?: { status: number };
  cheer?: CoverageTextKey;
  homeLink?: boolean;
} {
  if (unknownStatus) {
    return {
      title: "ui.coverage.unknownTitle",
      body: "ui.coverage.unknownBody",
    };
  }
  if (isNotFound(error)) {
    return {
      title: "ui.coverage.errorNotFoundTitle",
      body: "ui.coverage.errorNotFoundBody",
    };
  }
  // The only rule for a refused gate read: no retry can help, so the page links home.
  if (error instanceof GateForbidden) {
    return {
      title: "ui.coverage.gateForbiddenTitle",
      body: "ui.coverage.gateForbiddenBody",
      cheer: "ui.coverage.gateForbiddenCheer",
      homeLink: true,
    };
  }
  if (error instanceof ApiError) {
    if (error.status === 401 || error.status === 403) {
      return {
        title: "ui.coverage.errorForbiddenTitle",
        body: "ui.coverage.errorForbiddenBody",
      };
    }
    if (error.status >= 500) {
      return {
        title: "ui.coverage.errorServerTitle",
        body: "ui.coverage.errorStatusBody",
        params: { status: error.status },
      };
    }
    return {
      title: "ui.coverage.errorTitle",
      body: "ui.coverage.errorStatusBody",
      params: { status: error.status },
    };
  }
  // A fetch that never got an answer is a TypeError; any other error is not called a network failure.
  if (error instanceof TypeError) {
    return {
      title: "ui.coverage.errorNetworkTitle",
      body: "ui.coverage.errorNetworkBody",
    };
  }
  return { title: "ui.coverage.errorTitle", body: "ui.coverage.errorBody" };
}

/** The read or check that failed in the verdict route. */
export type CoverageOperation =
  | "gate read"
  | "run evidence read"
  | "run details read"
  | "run details refresh"
  | "start missing runs"
  | "unknown gate status"
  | "unknown run status";

const OPERATION_TITLE: Partial<Record<CoverageOperation, CoverageTextKey>> = {
  "start missing runs": "ui.coverage.startFailedTitle",
  "run details read": "ui.coverage.detailsFailedTitle",
  "run details refresh": "ui.coverage.refreshFailedTitle",
};

const OPERATION_LOG: Record<CoverageOperation, string> = {
  "gate read": "[coverage] verdict not shown",
  "run evidence read": "[coverage] verdict not shown",
  "run details read": "[coverage] run details not loaded",
  "run details refresh": "[coverage] run details not refreshed",
  "start missing runs": "[coverage] missing runs not started",
  "unknown gate status": "[coverage] verdict not shown",
  "unknown run status": "[coverage] verdict not shown",
};

/** The title for an operation, or the cause title when the operation has none. */
export function operationTitleKey(
  operation: CoverageOperation,
  causeTitle: CoverageTextKey,
): CoverageTextKey {
  return OPERATION_TITLE[operation] ?? causeTitle;
}

/**
 * The cause line under an operation title, or null when there is no line. There is no line when
 * the title already names the cause (an operation without its own title shows the cause title), or
 * when the error is an ApiError with no specific cause (for example a 429). Otherwise the line
 * names the cause, also for an operation without its own title. A 401 or 403 gets the access line;
 * an unknown status gets its title; a SyntaxError or DOMException gets the unreadable-answer line;
 * any other error that is not a TypeError gets the access line. The first text names no service,
 * because the unreadable answer can come from the registry or from the sign-in service, or the
 * request can be interrupted.
 */
export function causeLineKey(
  operation: CoverageOperation,
  error: unknown,
  unknownStatus: boolean,
): CoverageTextKey | null {
  const cause = causeKeys(error, unknownStatus).title;
  if (
    OPERATION_TITLE[operation] === undefined &&
    cause !== "ui.coverage.errorTitle"
  )
    return null;
  if (
    error instanceof ApiError &&
    (error.status === 401 || error.status === 403)
  ) {
    return "ui.coverage.accessRefused";
  }
  if (
    !unknownStatus &&
    !(error instanceof ApiError) &&
    !(error instanceof TypeError)
  ) {
    return error instanceof SyntaxError || error instanceof DOMException
      ? "ui.coverage.answerUnreadable"
      : "ui.coverage.accessMissing";
  }
  return cause === "ui.coverage.errorTitle" ? null : cause;
}

/** The first text of the log line for an operation. */
function operationLogText(operation: CoverageOperation): string {
  return OPERATION_LOG[operation];
}

/** A local trace code, for a failure whose error has no registry trace id. */
export function newTraceCode(): string {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

/** The key of an error that can carry identity: an object. Any other value has none. */
function identityOf(error: unknown): object | null {
  return typeof error === "object" && error !== null ? error : null;
}

/**
 * The trace code of an error object: the registry trace id of an ApiError, else a local code. The
 * first call stores the code, so later calls for the same object return it. Null when the error is
 * not an object.
 */
export function traceCodeOf(error: unknown): string | null {
  const key = identityOf(error);
  if (key === null) return null;
  let code = codes.get(key);
  if (code === undefined) {
    const registry =
      error instanceof ApiError ? registryTraceId(error.body) : null;
    code = registry ?? newTraceCode();
    codes.set(key, code);
  }
  return code;
}

/**
 * Logs a failed read or check once per error object. The log line holds the operation, the trace
 * code, the ids of the registry request or the active span, the status and the error name. It never
 * holds the body or the message.
 * @param fallbackCode the trace code when the error is not an object
 */
export function logFailure(
  operation: CoverageOperation,
  error: unknown,
  fallbackCode: string,
): void {
  const key = identityOf(error);
  if (key !== null && logged.has(key)) return;
  console.error(operationLogText(operation), {
    ...verdictErrorLogFields(
      operation,
      error,
      traceCodeOf(error) ?? fallbackCode,
      trace.getActiveSpan()?.spanContext(),
    ),
    cause: error instanceof Error ? error.name : null,
  });
  if (key !== null) logged.add(key);
}

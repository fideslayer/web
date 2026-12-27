import { ApiError } from "../../../../../../../../api-client/apiClient";
import type { CoverageTextKey } from "../../../../../../../../components/CoverageVerdict/coverage.translation";

/** The trace id the registry puts in an error body, or null when the body has none. */
export function registryTraceId(body: string): string | null {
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

/** True when the registry refuses the read with 403: the System was removed, or the account cannot open it. */
export function isForbiddenGateError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 403;
}

/** The title and text that name the cause of a failed read. */
export function causeKeys(
  error: unknown,
  unknownStatus: boolean,
): {
  title: CoverageTextKey;
  body: CoverageTextKey;
  params?: { status: number };
} {
  if (unknownStatus) {
    return {
      title: "ui.coverage.unknownTitle",
      body: "ui.coverage.unknownBody",
    };
  }
  if (error instanceof ApiError) {
    if (error.status === 401 || error.status === 403) {
      return {
        title: "ui.coverage.errorForbiddenTitle",
        body: "ui.coverage.errorForbiddenBody",
      };
    }
    if (error.status === 404) {
      return {
        title: "ui.coverage.errorNotFoundTitle",
        body: "ui.coverage.errorNotFoundBody",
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

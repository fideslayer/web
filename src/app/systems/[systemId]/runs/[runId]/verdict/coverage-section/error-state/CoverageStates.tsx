import { useEffect, useState } from "react";
import { trace } from "@opentelemetry/api";
import { AppHeader } from "../../../../../../../AppHeader/AppHeader";
import { ApiError } from "../../../../../../../../api-client/apiClient";
import {
  causeKeys,
  causeLineKey,
  operationLogText,
  operationTitleKey,
  registryTraceId,
  type CoverageOperation,
} from "./coverage-error-cause";
import { useCoverageText } from "../../../../../../../../components/CoverageVerdict/coverage.translation";

/**
 * Says the verdict or the run details could not be read. It names the cause, shows the trace code of the
 * registry request (or a local code when the request never reached the registry), and logs
 * the operation, the status and the same ids. It never logs the response body.
 * @param operation which read failed
 * @param error the error of the read, when there is one
 * @param onRetry reads the verdict again
 * @param unknownStatus the read worked but the status is new to this page, so it asks for a reload
 * @param inline shows the error under the verdict instead of replacing the page
 * @param flush no side padding, for a host that has its own (inline only)
 * @param failedAt when the read failed; a new failure logs again
 */
export function CoverageErrorState({
  operation,
  error,
  onRetry,
  unknownStatus = false,
  inline = false,
  flush = false,
  failedAt,
}: {
  operation: CoverageOperation;
  error?: unknown;
  onRetry?: () => void;
  unknownStatus?: boolean;
  inline?: boolean;
  flush?: boolean;
  failedAt?: number;
}) {
  const t = useCoverageText();
  const status = error instanceof ApiError ? error.status : null;
  // The error name only, never the message or the body: those can carry request data.
  const cause = error instanceof Error ? error.name : null;
  const registryTrace =
    error instanceof ApiError ? registryTraceId(error.body) : null;
  // One code per mounted error, so the message and the log line match.
  const [localCode] = useState(newTraceCode);
  const traceCode = registryTrace ?? localCode;
  const span = trace.getActiveSpan()?.spanContext();
  const keys = causeKeys(error, unknownStatus);
  const title = operationTitleKey(operation, keys.title);
  const causeLine = causeLineKey(operation, error, unknownStatus);
  useEffect(() => {
    console.error(operationLogText(operation), {
      traceCode,
      trace_id: registryTrace ?? span?.traceId ?? null,
      span_id: span?.spanId ?? null,
      operation,
      status,
      cause,
    });
  }, [
    traceCode,
    registryTrace,
    span?.traceId,
    span?.spanId,
    operation,
    status,
    cause,
    failedAt,
  ]);
  const body = (
    <div className={inline ? "vcov-main vcov-inline-error" : "vcov-main"}>
      {inline ? (
        <p className="vcov-word vcov-word-error">{t(title)}</p>
      ) : (
        <h1 className="vcov-word vcov-word-error">{t(title)}</h1>
      )}
      {causeLine ? <p className="vcov-reason">{t(causeLine)}</p> : null}
      <p className="vcov-reason">{t(keys.body, keys.params)}</p>
      <p className="vcov-reason">{t("ui.coverage.errorCheer")}</p>
      <p className="vcov-kicker">
        {t("ui.coverage.traceCode", { code: traceCode })}
      </p>
      <button
        className="vcov-button"
        onClick={unknownStatus ? () => window.location.reload() : onRetry}
        type="button"
      >
        {t(unknownStatus ? "ui.coverage.reload" : "ui.coverage.retry")}
      </button>
    </div>
  );
  if (inline) {
    return (
      <section
        className="vcov-verdict"
        role="alert"
        style={flush ? { paddingInline: 0 } : undefined}
      >
        {body}
      </section>
    );
  }
  return (
    <>
      <AppHeader />
      <section className="vcov-verdict" role="alert">
        {body}
      </section>
    </>
  );
}

export function CoverageLoadingState() {
  const t = useCoverageText();
  return (
    <>
      <AppHeader />
      <section className="vcov-verdict" aria-busy="true">
        <div className="vcov-main">
          <p className="vcov-reason" role="status">
            {t("ui.coverage.loading")}
          </p>
        </div>
      </section>
    </>
  );
}

function newTraceCode() {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

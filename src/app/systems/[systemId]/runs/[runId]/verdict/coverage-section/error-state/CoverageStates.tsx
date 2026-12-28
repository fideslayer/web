import { useEffect, useState } from "react";
import { trace } from "@opentelemetry/api";
import { AppHeader } from "../../../../../../../AppHeader/AppHeader";
import { ApiError } from "../../../../../../../../api-client/apiClient";
import { causeKeys, registryTraceId } from "./coverage-error-cause";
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
 */
export function CoverageErrorState({
  operation,
  error,
  onRetry,
  unknownStatus = false,
  inline = false,
}: {
  operation: string;
  error?: unknown;
  onRetry?: () => void;
  unknownStatus?: boolean;
  inline?: boolean;
}) {
  const t = useCoverageText();
  const status = error instanceof ApiError ? error.status : null;
  const registryTrace =
    error instanceof ApiError ? registryTraceId(error.body) : null;
  // One code per mounted error, so the message and the log line match.
  const [localCode] = useState(newTraceCode);
  const traceCode = registryTrace ?? localCode;
  const span = trace.getActiveSpan()?.spanContext();
  const keys = causeKeys(error, unknownStatus);
  if (operation === "start missing runs") {
    keys.title = "ui.coverage.startFailedTitle";
  }
  if (operation === "run details read") {
    keys.title = "ui.coverage.detailsFailedTitle";
  }
  useEffect(() => {
    const message =
      operation === "run details read"
        ? "[coverage] run details not loaded"
        : "[coverage] verdict not shown";
    console.error(message, {
      traceCode,
      trace_id: registryTrace ?? span?.traceId ?? null,
      span_id: span?.spanId ?? null,
      operation,
      status,
    });
  }, [
    traceCode,
    registryTrace,
    span?.traceId,
    span?.spanId,
    operation,
    status,
  ]);
  const body = (
    <div className={inline ? "vcov-main vcov-inline-error" : "vcov-main"}>
      {inline ? (
        <p className="vcov-word vcov-word-error">{t(keys.title)}</p>
      ) : (
        <h1 className="vcov-word vcov-word-error">{t(keys.title)}</h1>
      )}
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
      <section className="vcov-verdict" role="alert">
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

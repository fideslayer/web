import { useEffect, useState } from "react";
import { AppHeader } from "../../../../../../AppHeader/AppHeader";
import { useCoverageText } from "../../../../../../../components/CoverageVerdict/coverage.translation";

/**
 * Says the verdict could not be read, with a trace code the owner can find in the console.
 * It logs the operation, the HTTP status and the trace code, never the response body.
 * @param operation which read failed
 * @param status the HTTP status, when the registry answered
 * @param onRetry reads the verdict again
 * @param unknownStatus the read worked but the status is new to this page, so it asks for a reload
 */
export function CoverageErrorState({
  operation,
  status,
  onRetry,
  unknownStatus = false,
}: {
  operation: string;
  status: number | null;
  onRetry?: () => void;
  unknownStatus?: boolean;
}) {
  const t = useCoverageText();
  // One code per mounted error, so the message and the log line match.
  const [traceCode] = useState(newTraceCode);
  useEffect(() => {
    console.error("[coverage] verdict not shown", {
      traceCode,
      operation,
      status,
    });
  }, [traceCode, operation, status]);
  return (
    <>
      <AppHeader />
      <section className="vcov-verdict" role="alert">
        <div className="vcov-main">
          <h1 className="vcov-word vcov-word-error">
            {t(
              unknownStatus
                ? "ui.coverage.unknownTitle"
                : "ui.coverage.errorTitle",
            )}
          </h1>
          <p className="vcov-reason">
            {t(
              unknownStatus
                ? "ui.coverage.unknownBody"
                : "ui.coverage.errorBody",
            )}
          </p>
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

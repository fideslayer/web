import { useEffect, useState } from "react";
import { AppHeader } from "../../../../../../../AppHeader/AppHeader";
import {
  causeKeys,
  causeLineKey,
  logFailure,
  operationTitleKey,
  traceCodeOf,
  type CoverageOperation,
} from "./coverage-error-cause";
import { newTraceCode } from "../../../../../../../../observability/trace-code";
import { useCoverageText } from "../../../../../../../../components/CoverageVerdict/coverage.translation";
import { APP_PATHS } from "../../../../../../../paths";

/**
 * Says the verdict or the run details could not be read. It names the cause and shows the trace
 * code of the error object: the registry trace id, or a local code when the request never reached
 * the registry. The failure logs once per error object (see logFailure), with the same code.
 * It never logs the response body.
 * @param operation which read failed
 * @param error the error of the read, when there is one
 * @param onRetry reads the verdict again
 * @param unknownStatus the read worked but the status is new to this page, so it asks for a reload
 * @param inline shows the error under the verdict instead of replacing the page
 * @param flush no side padding, for a host that has its own (inline only)
 */
export function CoverageErrorState({
  operation,
  error,
  onRetry,
  unknownStatus = false,
  inline = false,
  flush = false,
}: {
  operation: CoverageOperation;
  error?: unknown;
  onRetry?: () => void;
  unknownStatus?: boolean;
  inline?: boolean;
  flush?: boolean;
}) {
  const t = useCoverageText();
  // Used only when the error is not an object: an object keeps the code it was given.
  const [localCode] = useState(() => traceCodeOf(error) ?? newTraceCode());
  const traceCode = traceCodeOf(error) ?? localCode;
  const keys = causeKeys(error, unknownStatus);
  const title = operationTitleKey(operation, keys.title);
  const causeLine = causeLineKey(operation, error, unknownStatus);
  useEffect(() => {
    logFailure(operation, error, localCode);
  }, [operation, error, localCode]);
  const body = (
    <div className={inline ? "vcov-main vcov-inline-error" : "vcov-main"}>
      {inline ? (
        <p className="vcov-word vcov-word-error">{t(title)}</p>
      ) : (
        <h1 className="vcov-word vcov-word-error">{t(title)}</h1>
      )}
      {causeLine ? <p className="vcov-reason">{t(causeLine)}</p> : null}
      <p className="vcov-reason">{t(keys.body, keys.params)}</p>
      <p className="vcov-reason">{t(keys.cheer ?? "ui.coverage.errorCheer")}</p>
      <p className="vcov-kicker">
        {t("ui.coverage.traceCode", { code: traceCode })}
      </p>
      {keys.homeLink ? (
        <a className="vcov-button" href={APP_PATHS.home}>
          {t("ui.coverage.gateForbiddenAction")}
        </a>
      ) : (
        <button
          className="vcov-button"
          onClick={unknownStatus ? () => window.location.reload() : onRetry}
          type="button"
        >
          {t(unknownStatus ? "ui.coverage.reload" : "ui.coverage.retry")}
        </button>
      )}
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

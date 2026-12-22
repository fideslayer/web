import {
  RUN_VERDICT_WORD,
  type RunVerdictState,
  useRunVerdictText,
  verdictTone,
} from "../../verdict/run-verdict-state";
import { useRunReportText } from "../i18n/run-report.translation";

export type RunReportHeaderProps = {
  state: RunVerdictState | null;
  isError: boolean;
  /** Flow counts for the pass line. Null while the report has not loaded. */
  counts: { passed: number; total: number } | null;
};

/**
 * The report header: the verdict word, the flow count and the load error.
 * @param props the verdict state, the error flag and the flow counts
 * @returns the run report header
 */
export function RunReportHeader({
  state,
  isError,
  counts,
}: RunReportHeaderProps) {
  const t = useRunReportText();
  const verdictText = useRunVerdictText();
  const tone = verdictTone(state);
  return (
    <header className="run-report-head">
      <h1
        className={`run-report-word run-report-word-${tone}`}
        id="run-report-title"
      >
        {state
          ? RUN_VERDICT_WORD[state]
          : isError
            ? ""
            : t("ui.runReport.loading")}
      </h1>
      {counts ? (
        <p className="run-report-counts">
          {t("ui.runReport.flowsPassedOf", {
            passed: counts.passed,
            total: counts.total,
          })}
        </p>
      ) : null}
      {state === "gate-error" ? (
        <p role="alert" className="run-report-counts">
          {verdictText("ui.runVerdict.gateErrorBody")}
        </p>
      ) : null}
      {isError ? (
        <p role="alert" className="run-report-counts">
          {t("ui.runReport.loadError")}
        </p>
      ) : null}
    </header>
  );
}

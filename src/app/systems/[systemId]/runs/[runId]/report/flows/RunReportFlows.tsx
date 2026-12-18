import Link from "next/link";
import { APP_PATHS } from "../../../../../../paths";
import type { FlowReport } from "../../../../../../../apiTypes";
import { useRunReportText } from "../i18n/run-report.translation";
import { REPORT_SUBPAGES, withSearch } from "./report-links";
import "./run-report-flows.css";

const FLOW_CLASS = "run-report-flow";
const FAILED_FLOW_CLASS = "run-report-flow run-report-flow-failed";

export type RunReportFlowsProps = {
  systemId: string;
  runId: string;
  flows: FlowReport[];
  failed: boolean;
  failedCount: number;
  passedCount: number;
  /** Query string of the page, kept on each flow link. */
  search: string;
};

/** The flows list. Each row dives into one flow. A NO-GO list counts the failed flows. */
export function RunReportFlows({
  systemId,
  runId,
  flows,
  failed,
  failedCount,
  passedCount,
  search,
}: RunReportFlowsProps) {
  const t = useRunReportText();
  return (
    <section className="run-report-flows">
      <h2 className="run-report-label">
        {failed
          ? t("ui.runReport.flowsFailedHeading", { count: failedCount })
          : t("ui.runReport.flowsHeading", { count: passedCount })}
      </h2>
      <ol>
        {flows.map((flow) => {
          const isFailed = flow.verdict === "failed";
          const className = isFailed ? FAILED_FLOW_CLASS : FLOW_CLASS;
          const cells = (
            <>
              <span>{flow.flow_name}</span>
              <span>
                {isFailed
                  ? t("ui.runReport.flowFailed")
                  : t("ui.runReport.flowPassed")}
              </span>
              <span>
                {t("ui.runReport.stepsOf", {
                  passed: flow.steps_passed,
                  total: flow.steps_total,
                })}
              </span>
            </>
          );
          return (
            <li key={flow.flow_id}>
              {REPORT_SUBPAGES.flow ? (
                <Link
                  className={className}
                  href={withSearch(
                    APP_PATHS.systemRunFlow(systemId, runId, flow.flow_id),
                    search,
                  )}
                >
                  {cells}
                </Link>
              ) : (
                <div className={className}>{cells}</div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

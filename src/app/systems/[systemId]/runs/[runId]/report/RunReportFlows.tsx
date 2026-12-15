import Link from "next/link";
import { APP_PATHS } from "../../../../../paths";
import type { FlowReport } from "../../../../../../apiTypes";
import { useRunReportText } from "./run-report.translation";
import { withSearch } from "./report-links";
import "./run-report-flows.css";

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
          return (
            <li key={flow.flow_id}>
              <Link
                className={`run-report-flow${isFailed ? " run-report-flow-failed" : ""}`}
                href={withSearch(
                  APP_PATHS.systemRunFlow(systemId, runId, flow.flow_id),
                  search,
                )}
              >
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
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

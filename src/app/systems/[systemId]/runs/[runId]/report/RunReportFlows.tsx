import Link from "next/link";
import { APP_PATHS } from "../../../../../paths";
import type { FlowReport } from "../../../../../../apiTypes";
import { useRunReportText } from "./run-report.translation";
import "./run-report-flows.css";

export type RunReportFlowsProps = {
  systemId: string;
  runId: string;
  flows: FlowReport[];
  failed: boolean;
  failedCount: number;
  passedCount: number;
};

/** The flows list. Each row dives into one flow. A NO-GO list counts the failed flows. */
export function RunReportFlows({
  systemId,
  runId,
  flows,
  failed,
  failedCount,
  passedCount,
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
                href={APP_PATHS.systemRunFlow(systemId, runId, flow.flow_id)}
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

import Link from "next/link";
import type { ReactNode } from "react";
import { APP_PATHS } from "../../../../../../paths";
import type { ArtifactRow } from "../../../../../../../components/RunArtifacts/artifact-rows";
import { AppHeader } from "../../../../../../AppHeader/AppHeader";
import type { FlowReport } from "../../../../../../../apiTypes";
import { withSearch } from "./report-links";
import { formatDurationMs } from "../../../../../../../components/ReportSurface/timing/runTiming";
import { type FlowPageModel, flowTimeMs } from "./model/flow-page-model";
import { FlowEvidence } from "./detail/FlowEvidence";
import { FlowSteps } from "./detail/FlowSteps";
import { useFlowPageText } from "./text/flow-page.translation";
import "../run-report-page.css";
import "../report-rtl.css";
import "../chrome/run-report-actions.css";
import "./run-report-flows.css";
import "./detail/flow-page.css";

/** Seam: a later change underlines hoverable phrases in the agent text. Plain text for now. */
function renderAgentText(text: string): ReactNode {
  return text;
}

export type FlowViewProps = {
  systemId: string;
  runId: string;
  /** The verdict of the flow: failed (red) or passed (green). */
  result: FlowReport["verdict"];
  model: FlowPageModel;
  /** Files and planned files of this flow. */
  artifacts?: ArtifactRow[];
  /** Query string of the page (for example sha=...), kept on the report and flow links. */
  search: string;
};

/**
 * One flow of the run report: the verdict, what happened, the steps and the evidence.
 * @param props the run, the verdict and the flow model
 * @returns the flow page body
 */
export function FlowView({
  systemId,
  runId,
  result,
  model,
  artifacts,
  search,
}: FlowViewProps) {
  const t = useFlowPageText();
  const { flow, index, total, evidenceStep, evidenceStepNumber, next } = model;
  const failed = result === "failed";
  const time = flowTimeMs(model);
  const evidence = evidenceStep?.evidence ?? [];
  const reportHref = withSearch(
    APP_PATHS.systemRunReport(systemId, runId),
    search,
  );
  const nextHref = next
    ? withSearch(APP_PATHS.systemRunFlow(systemId, runId, next.flow_id), search)
    : null;

  return (
    <section className="run-report-page" aria-labelledby="flow-page-title">
      <AppHeader />
      <div className="run-report-rule-heavy" />
      <nav
        className="flow-page-crumb"
        aria-label={t("ui.flowPage.breadcrumbLabel")}
      >
        <Link href={reportHref}>{t("ui.flowPage.reportCrumb")}</Link>
        {" › "}
        {t("ui.flowPage.crumb", { flow: flow.flow_name, index, total })}
      </nav>
      <header className="run-report-head">
        <h1
          className={`run-report-word run-report-word-${failed ? "no-go" : "go"}`}
          id="flow-page-title"
        >
          {failed ? t("ui.flowPage.failed") : t("ui.flowPage.passed")}
        </h1>
        <p className="run-report-counts">
          {[
            t("ui.flowPage.stepsPassed", {
              passed: flow.steps_passed,
              total: flow.steps_total,
            }),
            failed && evidenceStepNumber > 0
              ? t("ui.flowPage.failedAtStep", {
                  step: String(evidenceStepNumber).padStart(2, "0"),
                })
              : null,
            typeof time === "number" ? formatDurationMs(time) : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </header>
      <div className="flow-page-main">
        <section>
          <h2 className="run-report-label">{t("ui.flowPage.whatHappened")}</h2>
          <div className="flow-page-text">
            {flow.agent_text
              ? renderAgentText(flow.agent_text)
              : t("ui.flowPage.noText")}
          </div>
          <FlowSteps steps={flow.steps} />
        </section>
        <FlowEvidence
          stepNumber={evidenceStepNumber}
          failed={failed}
          evidence={evidence}
          artifacts={artifacts}
        />
      </div>
      <nav
        className="run-report-actions flow-page-actions"
        aria-label={t("ui.flowPage.actionsLabel")}
      >
        <Link className="run-report-action" href={reportHref}>
          {t("ui.flowPage.backToReport")}
        </Link>
        {next && nextHref ? (
          <Link
            className={`run-report-action run-report-action-${failed ? "no-go" : "go"}`}
            href={nextHref}
          >
            {t(failed ? "ui.flowPage.nextFailing" : "ui.flowPage.next", {
              name: next.flow_name,
            })}
          </Link>
        ) : null}
      </nav>
    </section>
  );
}

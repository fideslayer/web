import Link from "next/link";
import type { ReactNode } from "react";
import { APP_PATHS } from "../../../../../../paths";
import { AppHeader } from "../../../../../../AppHeader/AppHeader";
import type { FlowReport } from "../../../../../../../apiTypes";
import { withSearch } from "./report-links";
import {
  type FlowPageModel,
  flowTimeMs,
  toSecondsText,
} from "./flow-page-model";
import { FlowSteps } from "./FlowSteps";
import { useFlowPageText } from "./flow-page.translation";
import "../run-report-page.css";
import "../chrome/run-report-actions.css";
import "./run-report-flows.css";
import "./flow-page.css";

/** Seam: a later change underlines hoverable phrases in the agent text. Plain text for now. */
function renderAgentText(text: string): ReactNode {
  return text;
}

/** Evidence strings become links only for web URLs, so no javascript: link reaches the page. */
function isWebUrl(value: string): boolean {
  return /^https?:\/\//.test(value);
}

export type FlowViewProps = {
  systemId: string;
  runId: string;
  /** The verdict of the flow: failed (red) or passed (green). */
  result: FlowReport["verdict"];
  model: FlowPageModel;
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
  search,
}: FlowViewProps) {
  const t = useFlowPageText();
  const { flow, index, total, evidenceStep, next } = model;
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
          {t("ui.flowPage.stepsPassed", {
            passed: flow.steps_passed,
            total: flow.steps_total,
          })}
          {typeof time === "number"
            ? ` · ${t("ui.flowPage.seconds", { seconds: toSecondsText(time) })}`
            : null}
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
        <section
          className="run-report-evidence flow-page-evidence"
          aria-labelledby="flow-page-evidence-title"
        >
          <h2 className="run-report-label" id="flow-page-evidence-title">
            {t("ui.flowPage.evidenceLabel")}
          </h2>
          {evidence.length > 0 ? (
            <ul>
              {evidence.map((item) => (
                <li key={item}>
                  {isWebUrl(item) ? (
                    <a href={item} target="_blank" rel="noreferrer">
                      {item}
                      <span className="run-report-sr-only">
                        {` (${t("ui.flowPage.opensNewTab")})`}
                      </span>
                    </a>
                  ) : (
                    <span>{item}</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="run-report-muted">{t("ui.flowPage.noEvidence")}</p>
          )}
        </section>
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

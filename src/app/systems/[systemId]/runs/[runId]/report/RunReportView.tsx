import Link from "next/link";
import type { ReactNode } from "react";
import { APP_PATHS } from "../../../../../paths";
import { AppHeader } from "../../../../../AppHeader/AppHeader";
import type { ArtifactReference } from "../../../../../../apiTypes";
import {
  RUN_VERDICT_WORD,
  type RunVerdictState,
  verdictTone,
} from "../verdict/run-verdict-state";
import { useTranslation } from "../../../../../../i18n";
import type { RunReport } from "./run-report-query";
import { RunReportFlows } from "./RunReportFlows";
import { useRunReportText } from "./run-report.translation";
import "./run-report-page.css";
import "./run-report-flows.css";

/** Seam: a later change underlines evidence phrases in the summary. Plain text for now. */
function renderSummary(text: string): ReactNode {
  return text;
}

export type RunReportViewProps = {
  systemId: string;
  runId: string;
  state: RunVerdictState | null;
  report: RunReport | undefined;
  manifest: ArtifactReference[];
  prUrl: string | null;
  /** Query string of the page, kept on the back-to-verdict link. */
  search: string;
  isError: boolean;
};

/**
 * One template for GO and NO-GO: the verdict, the summary, the evidence and the flows.
 * @param props the verdict state, the report and the evidence links
 * @returns the run report page body
 */
export function RunReportView(props: RunReportViewProps) {
  const { systemId, runId, state, report, manifest, prUrl, search, isError } =
    props;
  const { t: gateText } = useTranslation();
  const t = useRunReportText();
  const tone = verdictTone(state);
  const flows = report?.flows ?? [];
  const passed = flows.filter((flow) => flow.verdict === "passed").length;
  const verdictHref = `${APP_PATHS.systemRunVerdict(systemId, runId)}${search ? `?${search}` : ""}`;

  return (
    <section
      className="run-report-page"
      aria-labelledby="run-report-title"
      aria-busy={!state && !isError}
    >
      <AppHeader />
      <div className="run-report-rule-heavy" />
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
        {report ? (
          <p className="run-report-counts">
            {t("ui.runReport.flowsPassedOf", { passed, total: flows.length })}
          </p>
        ) : null}
        {isError ? (
          <p role="alert" className="run-report-counts">
            {t("ui.runReport.loadError")}
          </p>
        ) : null}
      </header>
      <div className="run-report-main">
        <section className="run-report-summary">
          <h2 className="run-report-label">{t("ui.runReport.summaryLabel")}</h2>
          <div className="run-report-summary-text">
            {report?.summary
              ? renderSummary(report.summary)
              : t("ui.runReport.empty")}
          </div>
        </section>
        <aside className="run-report-evidence">
          <h2 className="run-report-label">
            {t("ui.runReport.evidenceLabel")}
          </h2>
          {manifest.length > 0 ? (
            <ul>
              {manifest.map((artifact) => (
                <li key={artifact.artifact_id}>
                  <a
                    href={artifact.url ?? undefined}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {artifact.label}
                    <span className="run-report-sr-only">
                      {` (${t("ui.runReport.opensNewTab")})`}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="run-report-muted">{t("ui.runReport.noEvidence")}</p>
          )}
        </aside>
      </div>
      <RunReportFlows
        systemId={systemId}
        runId={runId}
        flows={flows}
        failed={state === "no-go"}
        failedCount={report?.failedFlowIds.length ?? 0}
        passedCount={passed}
      />
      <nav className="run-report-actions">
        {prUrl ? (
          <a
            className={`run-report-action run-report-action-${tone}`}
            href={prUrl}
          >
            {gateText("ui.enforcementOff.backToPr")}
          </a>
        ) : null}
        <Link className="run-report-action" href={verdictHref}>
          {t("ui.runReport.backToVerdict")}
        </Link>
        <Link
          className="run-report-action"
          href={APP_PATHS.systemRunMetadata(systemId, runId)}
        >
          {t("ui.runReport.forNerds")}
        </Link>
      </nav>
    </section>
  );
}

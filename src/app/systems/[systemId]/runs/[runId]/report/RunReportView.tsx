import type { ArtifactReference } from "../../../../../../apiTypes";
import {
  artifactRows,
  type ArtifactList,
} from "../../../../../../components/RunArtifacts/artifact-rows";
import { AppHeader } from "../../../../../AppHeader/AppHeader";
import type { RunVerdictState } from "../verdict/run-verdict-state";
import { RunReportActions } from "./chrome/RunReportActions";
import { RunReportHeader } from "./chrome/RunReportHeader";
import { RunReportFlows } from "./flows/RunReportFlows";
import { useRunReportText } from "./i18n/run-report.translation";
import type { RunReport } from "./query/run-report-query";
import { SummaryText } from "./evidence/SummaryText";
import { RunReportEvidence } from "./RunReportEvidence";
import "./run-report-page.css";
import "./report-rtl.css";

export type RunReportViewProps = {
  systemId: string;
  runId: string;
  state: RunVerdictState | null;
  report: RunReport | undefined;
  manifest: ArtifactReference[];
  prUrl: string | null;
  /** Files and planned files of every Run of the report. Default: the manifest of this Run. */
  artifacts?: ArtifactList;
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
  const t = useRunReportText();
  const flows = report?.flows ?? [];
  const passed = flows.filter((flow) => flow.verdict === "passed").length;
  // The header shows the verdict word, which is empty only on a load error.
  const hasTitle = state !== null || !isError;

  return (
    <section
      className="run-report-page"
      aria-labelledby={hasTitle ? "run-report-title" : undefined}
      aria-label={hasTitle ? undefined : t("ui.runReport.title")}
      aria-busy={!state && !isError}
    >
      <AppHeader />
      <div className="run-report-rule-heavy" />
      <RunReportHeader
        state={state}
        isError={isError}
        counts={report ? { passed, total: flows.length } : null}
      />
      <div className="run-report-main">
        <section className="run-report-summary">
          <h2 className="run-report-label">{t("ui.runReport.summaryLabel")}</h2>
          <div className="run-report-summary-text">
            {report?.summary ? (
              <SummaryText
                failedFlowIds={report.failedFlowIds}
                flows={flows}
                logs={report.logs ?? []}
                manifest={manifest}
                runId={runId}
                spans={report.summarySpans}
                summary={report.summary}
                systemId={systemId}
              />
            ) : (
              t("ui.runReport.empty")
            )}
          </div>
        </section>
        <RunReportEvidence
          {...(props.artifacts ?? {
            rows: artifactRows([{ runId, manifest }]),
          })}
        />
      </div>
      <RunReportFlows
        systemId={systemId}
        runId={runId}
        flows={flows}
        failed={state === "no-go"}
        failedCount={report?.failedFlowIds.length ?? 0}
        passedCount={passed}
        search={search}
      />
      <RunReportActions
        systemId={systemId}
        runId={runId}
        state={state}
        prUrl={prUrl}
        search={search}
      />
    </section>
  );
}

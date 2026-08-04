import type { Evidence, Run } from "../../api";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { deriveReportAnswerEntries, deriveReportAnswerEntriesFromAnswers, deriveReportAnswerReviewSummary } from "../ReportSurface/reportAnswers";
import { ReportAnswers } from "../ReportSurface/ReportSections";
import { AgentReportReviewSummary } from "./AgentReportReviewSummary";
import "../ReportSurface/report-result.css";

export function RunLinks({
  langsmithTraceHref,
  langsmithTracePending,
  playwrightTraceViewerHref,
}: {
  langsmithTraceHref: string | null | false | undefined;
  langsmithTracePending: boolean;
  playwrightTraceViewerHref: string | null;
}) {
  if (!langsmithTraceHref && !langsmithTracePending && !playwrightTraceViewerHref) return null;

  return (
    <section>
      <h2>
        <HelpLabel help="Run links open trace tools and replay artifacts used to verify the Report. They are for investigation and evidence review, not a separate decision path.">Run links</HelpLabel>
      </h2>
      <div className="quick-links">
        {langsmithTraceHref && (
          <a href={langsmithTraceHref} target="_blank" rel="noreferrer">
            Open LangSmith trace
          </a>
        )}
        {langsmithTracePending && <span className="pending-link">LangSmith trace pending</span>}
        {playwrightTraceViewerHref && (
          <a href={playwrightTraceViewerHref} target="_blank" rel="noreferrer">
            Open Playwright trace
          </a>
        )}
      </div>
    </section>
  );
}

export function AgentVerdict({ run }: { run: Run }) {
  if (typeof run.agent_result !== "number") return null;

  return (
    <section>
      <h2>
        <HelpLabel help="Agent result summarizes the machine verdict for this run. It is evidence for the human decision, but reviewers can still pass, block, or request an exception.">Agent result</HelpLabel>
      </h2>
      <p>
        The agent scored <span className="decision agent-score">{run.agent_result.toFixed(2)}</span>
        {run.agent_summary && <> — “{run.agent_summary}”</>}
      </p>
    </section>
  );
}

export function AgentReport({
  answers = null,
  evidence = null,
  report = null,
}: {
  answers?: Run["report_answers"] | null;
  evidence?: Evidence | null;
  report?: string | null;
}) {
  const reportText = report ?? evidence?.run.report ?? null;
  const answerEntries = evidence ? deriveReportAnswerEntries(evidence) : deriveReportAnswerEntriesFromAnswers(answers);
  const hasStructuredAnswers = answerEntries.length > 0;
  if (!reportText && !hasStructuredAnswers) return null;
  const summary = deriveReportAnswerReviewSummary(answerEntries);

  return (
    <section>
      <h2>
        <HelpLabel help="Agent report is the run output: structured answers to the pre-run Report questions plus optional debug text. It is what reviewers read before deciding.">Agent report</HelpLabel>
      </h2>
      {hasStructuredAnswers ? <AgentReportReviewSummary summary={summary} /> : null}
      {hasStructuredAnswers ? <ReportAnswers defaultOpen entries={answerEntries} /> : null}
      {!hasStructuredAnswers && reportText ? <p className="report">{reportText}</p> : null}
      {reportText && hasStructuredAnswers ? (
        <details className="report-disclosure">
          <summary>
            <HelpLabel help="Debug/runtime report is the raw adapter-written report text. It is kept for developer investigation when the structured answers are not enough.">Debug/runtime report</HelpLabel>
          </summary>
          <p className="report">{reportText}</p>
        </details>
      ) : null}
    </section>
  );
}

export function ContainerSnapshot({ snapshot }: { snapshot: Evidence["manager"]["current"] }) {
  if (!snapshot) return null;

  return (
    <section>
      <h2>
        <HelpLabel help="Container snapshot shows the runtime container image, command, status, and exit details so developers can debug infrastructure failures without exposing logs as the main review surface.">Container snapshot</HelpLabel>
      </h2>
      <p className="report">
        container: {snapshot.name}
        {"\n"}
        image: {snapshot.image}
        {"\n"}
        status: {snapshot.status}
        {snapshot.running ? " (running)" : ""}
        {"\n"}
        command: {snapshot.command_line}
        {"\n"}
        exit code: {snapshot.exit_code ?? "n/a"}
        {"\n"}
        started: {snapshot.started_at}
        {snapshot.finished_at ? `\nfinished: ${snapshot.finished_at}` : ""}
      </p>
    </section>
  );
}

export function LangSmithSection({ langsmith, langsmithTraceHref }: { langsmith: Evidence["langsmith"]; langsmithTraceHref: string | null | false | undefined }) {
  if (!langsmith) return null;

  return (
    <section>
      <h2>
        <HelpLabel help="LangSmith is an optional remote trace export for developers. It helps debug agent behavior, but the validation decision should come from the Report and Evidence Bundle.">LangSmith</HelpLabel>
      </h2>
      <p className="report">
        tracing: {langsmith.enabled ? "enabled" : "disabled"}
        {"\n"}
        project: {langsmith.project}
        {langsmith.endpoint ? `\nendpoint: ${langsmith.endpoint}` : ""}
        {langsmithTraceHref ? (
          <>
            {"\n"}
            <a href={langsmithTraceHref} target="_blank" rel="noreferrer">
              Open LangSmith trace
            </a>
          </>
        ) : langsmith.url ? (
          <>\ntrace link pending; refresh after the run posts to LangSmith</>
        ) : null}
      </p>
    </section>
  );
}

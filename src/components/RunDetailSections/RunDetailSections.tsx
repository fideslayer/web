import type { Evidence, Run } from "../../api";
import { deriveReportAnswerEntries, deriveReportAnswerEntriesFromAnswers, deriveReportAnswerReviewSummary } from "../DogfoodResultSurface/reportAnswers";
import { ReportAnswers } from "../DogfoodResultSurface/DogfoodResultSections";
import { AgentReportReviewSummary } from "./AgentReportReviewSummary";
import "../DogfoodResultSurface/dogfood-result.css";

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
      <h2>Run links</h2>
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
      <h2>Agent result</h2>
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
      <h2>Agent report</h2>
      {hasStructuredAnswers ? <AgentReportReviewSummary summary={summary} /> : null}
      {hasStructuredAnswers ? <ReportAnswers defaultOpen entries={answerEntries} /> : null}
      {!hasStructuredAnswers && reportText ? <p className="report">{reportText}</p> : null}
      {reportText && hasStructuredAnswers ? (
        <details className="dogfood-disclosure">
          <summary>Debug/runtime report</summary>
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
      <h2>Container snapshot</h2>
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

export function LangSmithSection({
  langsmith,
  langsmithTraceHref,
}: {
  langsmith: Evidence["langsmith"];
  langsmithTraceHref: string | null | false | undefined;
}) {
  if (!langsmith) return null;

  return (
    <section>
      <h2>LangSmith</h2>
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

export function LogsSection({ logs }: { logs: string[] }) {
  if (logs.length === 0) return null;

  return (
    <section>
      <h2>Logs</h2>
      <p className="report">{logs.join("\n")}</p>
    </section>
  );
}

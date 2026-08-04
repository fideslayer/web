import type { Flow, ReleaseCheck, Run } from "../../api";
import { APP_PATHS } from "../../app/paths";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";
import { ReleaseRunProgress } from "./ReleaseRunProgress";
import { ReleaseSynthesisCard } from "./ReleaseSynthesisCard";
import "./release-review.css";
export interface ReleaseQuestion { id: string; title: string; detail: string; action: string; }
export function ReleaseReview({ flows, releaseChecks, runs }: { flows: Flow[]; releaseChecks: ReleaseCheck[]; runs: Run[] }) {
  const releaseCheck = releaseChecks[0] ?? null;
  const visibleRuns = runs.filter((run) => !run.archived_at && (!releaseCheck || releaseCheck.run_ids.includes(run.id)));
  const rows = visibleRuns.map((run) => toRow(run, flows.find((flow) => flow.id === run.flow_id)));
  const questions = questionCards(rows);
  const reportState = releaseReportState(rows, questions);
  const confidence = averageConfidence(rows);
  const passed = rows.filter((row) => row.outcome === "PASS").length;
  const blockers = rows.filter((row) => row.outcome === "BLOCKED").length;
  const synthesis = releaseCheck?.synthesis ?? null;
  return (
    <section className="release-review">
      <header className="release-hero">
        <div>
          <p className="eyebrow">Validation Review</p>
          <h1><HelpLabel help="The Validation Report groups multiple Flow Run Reports for one change and Environment. It explains coverage, blockers, open questions, and Evidence so a human can decide.">Validation report</HelpLabel></h1>
          <p className="muted">Validation report for one change and environment; the human decides what to ship.</p>
        </div>
        <span className={`release-verdict ${reportState.toLowerCase().replaceAll(" ", "-")}`}>{reportState}</span>
      </header>
      <section className="release-check-card">
        <p className="eyebrow"><HelpLabel help="A Validation is the parent review object that groups the Runs started for selected Flows through the unified trigger endpoint.">Validation</HelpLabel></p>
        <strong>{releaseCheck ? releaseCheckTitle(releaseCheck) : "Projected from active runs"}</strong>
        <span>{releaseCheck ? `${releaseCheck.environment_key} · ${releaseCheck.flow_ids.length} flows · ${releaseCheck.run_ids.length} runs` : "Create a Validation to persist this Run Set."}</span>
      </section>
      <ReleaseRunProgress
        releaseCheck={releaseCheck}
        rows={rows.map((row) => ({ flowName: row.flowName, runId: row.runId, status: row.status }))}
      />
      <div className="release-grid">
        <section className="decision-card">
          <p className="eyebrow"><HelpLabel help="The summary reduces the run set into one reviewer-facing state. It highlights whether the Validation Report is ready, needs review, or has blockers.">Report summary</HelpLabel></p>
          <h2>{reportState}</h2>
          <div className="confidence-bar" aria-label={`Confidence ${confidence}%`}>
            <span style={{ width: `${confidence}%` }} />
          </div>
          <p>{reportReason(reportState, passed, rows.length, blockers, questions.length)}</p>
        </section>
        <section className="release-summary-card">
          <SummaryMetric help="Flow coverage tells how many configured product journeys produced passing Report output for this change." label="Flow coverage" value={`${passed}/${rows.length || 0} passed`} />
          <SummaryMetric help="Blockers are findings that should stop or delay a clean validation recommendation until a human resolves them." label="Blockers" value={`${blockers} blocking`} />
          <SummaryMetric help="Uncertainty is tracked as question cards so ambiguous or incomplete findings become explicit follow-up work." label="Uncertainty" value={`${questions.length} question cards`} />
          <SummaryMetric help="The Evidence Bundle is the durable proof reviewers can inspect: answers, timelines, traces, and screenshots." label="Evidence bundle" value={`${artifactCount(rows)} artifacts`} />
        </section>
      </div>
      <ReleaseSynthesisCard synthesis={synthesis} />
      <section className="flow-coverage-card">
        <div className="section-heading-row">
          <h2><HelpLabel help="Flow coverage lists each Flow Run included in this Validation and links to the per-run Report for drill-down Evidence.">Flow coverage</HelpLabel></h2>
          <span>Run set projection</span>
        </div>
        {rows.length === 0 ? <p className="muted">No active runs yet. Start a Run setup bundle to review validation coverage.</p> : null}
        {rows.map((row) => (
          <a className="coverage-row" href={APP_PATHS.run(row.runId)} key={row.runId}>
            <div>
              <strong>{row.flowName}</strong>
              <p>{row.goal}</p>
            </div>
            <span className={`coverage-status ${row.outcome.toLowerCase()}`}>{row.outcome}</span>
            <span>{row.blocker}</span>
            <span>{row.artifacts} artifacts</span>
            <span>{row.nextStep}</span>
          </a>
        ))}
      </section>
      <aside className="release-side-rail">
        <section>
          <h2><HelpLabel help="Open question cards turn uncertain Report findings into concrete review work before the human validation decision.">Open question cards</HelpLabel></h2>
          {questions.length === 0 ? <p className="muted">No validation questions are open.</p> : null}
          {questions.map((question) => (
            <article className="question-card" key={question.id}>
              <h3>{question.title}</h3>
              <p>{question.detail}</p>
              <button type="button">{question.action}</button>
              <HelpTooltip label={question.action}>Use this action to move the unresolved Report question toward a named owner or missing Evidence.</HelpTooltip>
              <button className="secondary" type="button">Add report note</button>
              <HelpTooltip label="Add report note">Add human context without changing the underlying Evidence captured by the agent.</HelpTooltip>
            </article>
          ))}
        </section>
        <section className="evidence-bundle-card">
          <h2><HelpLabel help="The Evidence Bundle is what lets a reviewer verify the Validation Report instead of trusting agent prose alone.">Evidence bundle</HelpLabel></h2>
          <ul>
            <li>Report answers</li>
            <li>Run timelines</li>
            <li>Playwright traces</li>
            <li>Before/after screenshots</li>
          </ul>
          <p><HelpLabel help="Dev Mode exposes raw traces and logs for debugging only. They are hidden by default so non-technical reviewers focus on Report, Evidence, and decisions.">Dev logs hidden by default</HelpLabel>. Enable User Dev Mode only for runtime debugging.</p>
        </section>
      </aside>
    </section>
  );
}
interface CoverageRow {
  artifacts: number; blocker: string; confidence: number; flowName: string; goal: string;
  nextStep: string; outcome: "PASS" | "REVIEW" | "BLOCKED"; runId: string; status: Run["status"];
}
function SummaryMetric({ help, label, value }: { help: string; label: string; value: string }) {
  return <div><span><HelpLabel help={help}>{label}</HelpLabel></span><strong>{value}</strong></div>;
}
function toRow(run: Run, flow?: Flow): CoverageRow {
  const outcome = run.review_decision === "pass" || run.status === "done" ? "PASS" : run.status === "blocked" || run.review_decision === "block" ? "BLOCKED" : "REVIEW";
  return {
    artifacts: run.status === "done" ? 4 : run.status === "blocked" ? 2 : 1,
    blocker: run.blocked_bucket?.replaceAll("_", " ") ?? (outcome === "BLOCKED" ? "Needs owner" : "0 blockers"),
    confidence: Math.round((run.confidence ?? run.agent_result ?? 0.5) * 100),
    flowName: flow?.name ?? run.flow_id.slice(0, 8),
    goal: flow?.goal ?? "Review run output and evidence.",
    nextStep: outcome === "PASS" ? "Report ready" : outcome === "BLOCKED" ? "Resolve blocker" : "Question card",
    outcome,
    runId: run.id,
    status: run.status,
  };
}
function questionCards(rows: CoverageRow[]): ReleaseQuestion[] {
  return rows.filter((row) => row.outcome !== "PASS").map((row) => ({
    id: row.runId,
    title: `${row.flowName} needs human review`,
    detail: row.outcome === "BLOCKED" ? `${row.blocker} is blocking this validation.` : "Evidence is partial or the run is still in progress.",
    action: row.outcome === "BLOCKED" ? "Assign fix" : "Request evidence",
  }));
}
function releaseReportState(rows: CoverageRow[], questions: ReleaseQuestion[]) {
  if (rows.some((row) => row.outcome === "BLOCKED")) return "BLOCKERS FOUND";
  if (questions.length > 0 || rows.length === 0) return "NEEDS REVIEW";
  return "REPORT READY";
}
function averageConfidence(rows: CoverageRow[]) {
  return rows.length === 0 ? 0 : Math.round(rows.reduce((sum, row) => sum + row.confidence, 0) / rows.length);
}
function artifactCount(rows: CoverageRow[]) { return rows.reduce((sum, row) => sum + row.artifacts, 0); }
function reportReason(reportState: string, passed: number, total: number, blockers: number, questions: number) {
  if (reportState === "REPORT READY") return "Required flows produced report evidence for a human to review.";
  if (reportState === "BLOCKERS FOUND") return `${blockers} blocking issue is present in the report.`;
  return `${passed}/${total} flows passed; ${questions} open question cards need human review.`;
}
function releaseCheckTitle(check: ReleaseCheck) {
  const summary = check.change_context.summary;
  return typeof summary === "string" && summary.trim() ? summary : check.id;
}

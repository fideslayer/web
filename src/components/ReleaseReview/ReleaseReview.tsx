import type { Flow, Run } from "../../api";
import { APP_PATHS } from "../../app/paths";
import "./release-review.css";
export interface ReleaseQuestion {
  id: string;
  title: string;
  detail: string;
  action: string;
}
export function ReleaseReview({ flows, runs }: { flows: Flow[]; runs: Run[] }) {
  const visibleRuns = runs.filter((run) => !run.archived_at);
  const rows = visibleRuns.map((run) => toRow(run, flows.find((flow) => flow.id === run.flow_id)));
  const questions = questionCards(rows);
  const recommendation = releaseRecommendation(rows, questions);
  const confidence = averageConfidence(rows);
  const passed = rows.filter((row) => row.outcome === "PASS").length;
  const blockers = rows.filter((row) => row.outcome === "BLOCKED").length;
  return (
    <section className="release-review">
      <header className="release-hero">
        <div>
          <p className="eyebrow">Release Review</p>
          <h1>Human decision</h1>
          <p className="muted">One decision page for the current environment run set.</p>
        </div>
        <span className={`release-verdict ${recommendation.toLowerCase()}`}>{recommendation}</span>
      </header>
      <div className="release-grid">
        <section className="decision-card">
          <p className="eyebrow">Recommendation</p>
          <h2>{recommendation === "GO" ? "GO" : recommendation === "NO-GO" ? "NO-GO" : "Review before release"}</h2>
          <div className="confidence-bar" aria-label={`Confidence ${confidence}%`}>
            <span style={{ width: `${confidence}%` }} />
          </div>
          <p>{decisionReason(recommendation, passed, rows.length, blockers, questions.length)}</p>
        </section>

        <section className="release-summary-card">
          <SummaryMetric label="Flow coverage" value={`${passed}/${rows.length || 0} passed`} />
          <SummaryMetric label="Blockers" value={`${blockers} blocking`} />
          <SummaryMetric label="Uncertainty" value={`${questions.length} question cards`} />
          <SummaryMetric label="Evidence bundle" value={`${artifactCount(rows)} artifacts`} />
        </section>
      </div>
      <section className="flow-coverage-card">
        <div className="section-heading-row">
          <h2>Flow coverage</h2>
          <span>Run set projection</span>
        </div>
        {rows.length === 0 ? <p className="muted">No active runs yet. Start a Run setup bundle to review release coverage.</p> : null}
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
          <h2>Open question cards</h2>
          {questions.length === 0 ? <p className="muted">No release-owner questions are open.</p> : null}
          {questions.map((question) => (
            <article className="question-card" key={question.id}>
              <h3>{question.title}</h3>
              <p>{question.detail}</p>
              <button type="button">{question.action}</button>
              <button className="secondary" type="button">Accept risk</button>
            </article>
          ))}
        </section>
        <section className="evidence-bundle-card">
          <h2>Evidence bundle</h2>
          <ul>
            <li>Report answers</li>
            <li>Run timelines</li>
            <li>Playwright traces</li>
            <li>Before/after screenshots</li>
          </ul>
          <p>Dev logs hidden by default. Enable User Dev Mode only for runtime debugging.</p>
        </section>
      </aside>
    </section>
  );
}
interface CoverageRow {
  artifacts: number;
  blocker: string;
  confidence: number;
  flowName: string;
  goal: string;
  nextStep: string;
  outcome: "PASS" | "REVIEW" | "BLOCKED";
  runId: string;
}
function SummaryMetric({ label, value }: { label: string; value: string }) {
  return <div><span>{label}</span><strong>{value}</strong></div>;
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
  };
}
function questionCards(rows: CoverageRow[]): ReleaseQuestion[] {
  return rows.filter((row) => row.outcome !== "PASS").map((row) => ({
    id: row.runId,
    title: `${row.flowName} needs release-owner review`,
    detail: row.outcome === "BLOCKED" ? `${row.blocker} is blocking this release.` : "Evidence is partial or the run is still in progress.",
    action: row.outcome === "BLOCKED" ? "Assign fix" : "Request evidence",
  }));
}
function releaseRecommendation(rows: CoverageRow[], questions: ReleaseQuestion[]) {
  if (rows.some((row) => row.outcome === "BLOCKED")) return "NO-GO";
  if (questions.length > 0 || rows.length === 0) return "REVIEW";
  return "GO";
}
function averageConfidence(rows: CoverageRow[]) {
  if (rows.length === 0) return 0;
  return Math.round(rows.reduce((sum, row) => sum + row.confidence, 0) / rows.length);
}
function artifactCount(rows: CoverageRow[]) {
  return rows.reduce((sum, row) => sum + row.artifacts, 0);
}

function decisionReason(recommendation: string, passed: number, total: number, blockers: number, questions: number) {
  if (recommendation === "GO") return "Required flows passed and evidence is ready for a human release owner.";
  if (recommendation === "NO-GO") return `${blockers} blocking issue must be resolved before release.`;
  return `${passed}/${total} flows passed; ${questions} open question cards need review before Go/No-Go.`;
}

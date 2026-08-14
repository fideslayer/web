import type { Flow, Validation, Run } from "../../api";
import { APP_PATHS } from "../../app/paths";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";
import { ReleaseRunProgress } from "./ReleaseRunProgress";
import { ReleaseSynthesisCard } from "./ReleaseSynthesisCard";
import { useTranslation } from "../../i18n";
import "./release-review.css";
export interface ReleaseQuestion {
  id: string;
  title: string;
  detail: string;
  action: string;
}
export function ReleaseReview({
  flows,
  validations,
  runs,
}: {
  flows: Flow[];
  validations: Validation[];
  runs: Run[];
}) {
  const { t } = useTranslation();
  const validation = validations[0] ?? null;
  const visibleRuns = runs.filter(
    (run) =>
      !run.archived_at && (!validation || validation.run_ids.includes(run.id)),
  );
  const rows = visibleRuns.map((run) =>
    toRow(
      run,
      flows.find((flow) => flow.id === run.flow_id),
    ),
  );
  const questions = questionCards(rows);
  const reportState = releaseReportState(rows, questions);
  const confidence = averageConfidence(rows);
  const passed = rows.filter((row) => row.outcome === "PASS").length;
  const blockers = rows.filter((row) => row.outcome === "BLOCKED").length;
  const synthesis = validation?.synthesis ?? null;
  return (
    <section className="release-review">
      <header className="release-hero">
        <div>
          <p className="eyebrow">{t("wf.setup.review")}</p>
          <h1>
            <HelpLabel help={t("ui.report.evidenceDetails")}>
              {t("wf.setup.report")}
            </HelpLabel>
          </h1>
          <p className="muted">{t("wf.setup.reviewDescription")}</p>
        </div>
        <span
          className={`release-verdict ${reportState.toLowerCase().replaceAll(" ", "-")}`}
        >
          {reportState}
        </span>
      </header>
      <section className="release-check-card">
        <p className="eyebrow">
          <HelpLabel help={t("ui.report.runContext")}>
            {t("wf.setup.review")}
          </HelpLabel>
        </p>
        <strong>
          {validation
            ? validationTitle(validation)
            : t("ui.report.confidenceLoading")}
        </strong>
        <span>
          {validation
            ? `${validation.environment_key} · ${validation.flow_ids.length} ${t("wf.setup.flows")} · ${validation.run_ids.length} ${t("ui.runs.title")}`
            : t("wf.setup.reviewDescription")}
        </span>
      </section>
      <ReleaseRunProgress
        validation={validation}
        rows={rows.map((row) => ({
          flowName: row.flowName,
          runId: row.runId,
          status: row.status,
        }))}
      />
      <div className="release-grid">
        <section className="decision-card">
          <p className="eyebrow">
            <HelpLabel help={t("ui.report.confidence")}>
              {t("wf.setup.summary")}
            </HelpLabel>
          </p>
          <h2>{reportState}</h2>
          <div
            className="confidence-bar"
            role="progressbar"
            aria-label={`Confidence ${confidence}%`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={confidence}
          >
            <span style={{ width: `${confidence}%` }} />
          </div>
          <p>
            {reportReason(
              reportState,
              passed,
              rows.length,
              blockers,
              questions.length,
            )}
          </p>
        </section>
        <section className="release-summary-card">
          <SummaryMetric
            help={t("ui.report.evidenceDetails")}
            label={t("wf.setup.flows")}
            value={`${passed}/${rows.length || 0} passed`}
          />
          <SummaryMetric
            help={t("ui.report.headlineBlocked")}
            label={t("wf.detail.reason")}
            value={`${blockers} blocking`}
          />
          <SummaryMetric
            help={t("ui.report.headlineIncomplete")}
            label={t("wf.setup.report")}
            value={`${questions.length} question cards`}
          />
          <SummaryMetric
            help={t("ui.report.requiredEvidence")}
            label={t("wf.detail.agentReport")}
            value={`${artifactCount(rows)} artifacts`}
          />
        </section>
      </div>
      <ReleaseSynthesisCard synthesis={synthesis} />
      <section className="flow-coverage-card">
        <div className="section-heading-row">
          <h2>
            <HelpLabel help={t("ui.report.evidenceDetails")}>
              {t("wf.setup.flows")}
            </HelpLabel>
          </h2>
          <span>{t("ui.report.runContext")}</span>
        </div>
        {rows.length === 0 ? (
          <p className="muted">{t("wf.detail.noChanges")}</p>
        ) : null}
        {rows.map((row) => (
          <a
            className="coverage-row"
            href={APP_PATHS.run(row.runId)}
            key={row.runId}
          >
            <div>
              <strong>{row.flowName}</strong>
              <p>Skill: {row.skill}</p>
            </div>
            <span className={`coverage-status ${row.outcome.toLowerCase()}`}>
              {row.outcome}
            </span>
            <span>{row.blocker}</span>
            <span>
              {row.artifacts} {t("ui.report.requiredEvidence")}
            </span>
            <span>{row.nextStep}</span>
          </a>
        ))}
      </section>
      <aside className="release-side-rail">
        <section>
          <h2>
            <HelpLabel help={t("ui.report.why")}>
              {t("wf.setup.report")}
            </HelpLabel>
          </h2>
          {questions.length === 0 ? (
            <p className="muted">{t("ui.report.headlineIncomplete")}</p>
          ) : null}
          {questions.map((question) => (
            <article className="question-card" key={question.id}>
              <h3>{question.title}</h3>
              <p>{question.detail}</p>
              <button type="button">{question.action}</button>
              <HelpTooltip label={question.action}>
                {t("ui.report.why")}
              </HelpTooltip>
              <button className="secondary" type="button">
                {t("ui.review.note")}
              </button>
              <HelpTooltip label={t("ui.review.note")}>
                {t("ui.report.evidenceDetails")}
              </HelpTooltip>
            </article>
          ))}
        </section>
        <section className="evidence-bundle-card">
          <h2>
            <HelpLabel help={t("ui.report.requiredEvidence")}>
              {t("wf.detail.agentReport")}
            </HelpLabel>
          </h2>
          <ul>
            <li>{t("wf.detail.agentReport")}</li>
            <li>{t("ui.report.runContext")}</li>
            <li>{t("ui.report.evidenceDetails")}</li>
            <li>{t("ui.report.requiredEvidence")}</li>
          </ul>
          <p>
            <HelpLabel help={t("ui.report.evidenceDetails")}>
              {t("ui.report.evidenceDetails")}
            </HelpLabel>{" "}
            <span className="muted">{t("ui.report.manualActions")}</span>
          </p>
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
  skill: string;
  nextStep: string;
  outcome: "PASS" | "REVIEW" | "BLOCKED";
  runId: string;
  status: Run["status"];
}
function SummaryMetric({
  help,
  label,
  value,
}: {
  help: string;
  label: string;
  value: string;
}) {
  return (
    <div>
      <span>
        <HelpLabel help={help}>{label}</HelpLabel>
      </span>
      <strong>{value}</strong>
    </div>
  );
}
function toRow(run: Run, flow?: Flow): CoverageRow {
  const outcome =
    run.review_decision === "pass" || run.status === "done"
      ? "PASS"
      : run.status === "blocked" || run.review_decision === "block"
        ? "BLOCKED"
        : "REVIEW";
  return {
    artifacts: run.status === "done" ? 4 : run.status === "blocked" ? 2 : 1,
    blocker:
      run.blocked_bucket?.replaceAll("_", " ") ??
      (outcome === "BLOCKED" ? "Needs owner" : "0 blockers"),
    confidence: Math.round((run.confidence ?? run.agent_result ?? 0.5) * 100),
    flowName: flow?.name ?? run.flow_id.slice(0, 8),
    skill: flow?.skill ?? "Review run output and evidence.",
    nextStep:
      outcome === "PASS"
        ? "Report ready"
        : outcome === "BLOCKED"
          ? "Resolve blocker"
          : "Question card",
    outcome,
    runId: run.id,
    status: run.status,
  };
}
function questionCards(rows: CoverageRow[]): ReleaseQuestion[] {
  return rows
    .filter((row) => row.outcome !== "PASS")
    .map((row) => ({
      id: row.runId,
      title: `${row.flowName} needs human review`,
      detail:
        row.outcome === "BLOCKED"
          ? `${row.blocker} is blocking this validation.`
          : "Evidence is partial or the run is still in progress.",
      action: row.outcome === "BLOCKED" ? "Assign fix" : "Request evidence",
    }));
}
function releaseReportState(rows: CoverageRow[], questions: ReleaseQuestion[]) {
  if (rows.some((row) => row.outcome === "BLOCKED")) return "BLOCKERS FOUND";
  if (questions.length > 0 || rows.length === 0) return "NEEDS REVIEW";
  return "REPORT READY";
}
function averageConfidence(rows: CoverageRow[]) {
  return rows.length === 0
    ? 0
    : Math.round(
        rows.reduce((sum, row) => sum + row.confidence, 0) / rows.length,
      );
}
function artifactCount(rows: CoverageRow[]) {
  return rows.reduce((sum, row) => sum + row.artifacts, 0);
}
function reportReason(
  reportState: string,
  passed: number,
  total: number,
  blockers: number,
  questions: number,
) {
  if (reportState === "REPORT READY")
    return "Required flows produced report evidence for a human to review.";
  if (reportState === "BLOCKERS FOUND")
    return `${blockers} blocking issue is present in the report.`;
  return `${passed}/${total} flows passed; ${questions} open question cards need human review.`;
}
function validationTitle(check: Validation) {
  const summary = check.change_context.summary;
  return typeof summary === "string" && summary.trim() ? summary : check.id;
}

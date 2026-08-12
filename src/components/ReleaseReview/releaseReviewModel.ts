import type { Flow, Run, Validation } from "../../api";
import type { ReleaseQuestion } from "./ReleaseReview";

export interface CoverageRow {
  artifacts: number;
  blocker: string;
  confidence: number;
  flowName: string;
  goal: string;
  nextStep: string;
  outcome: "PASS" | "REVIEW" | "BLOCKED";
  runId: string;
  status: Run["status"];
}

export function toCoverageRow(run: Run, flow?: Flow): CoverageRow {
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
    goal: flow?.goal ?? "Review run output and evidence.",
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

export function questionCards(rows: CoverageRow[]): ReleaseQuestion[] {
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

export function releaseReportState(
  rows: CoverageRow[],
  questions: ReleaseQuestion[],
) {
  if (rows.some((row) => row.outcome === "BLOCKED")) return "BLOCKERS FOUND";
  if (questions.length > 0 || rows.length === 0) return "NEEDS REVIEW";
  return "REPORT READY";
}

export function averageConfidence(rows: CoverageRow[]) {
  return rows.length === 0
    ? 0
    : Math.round(
        rows.reduce((sum, row) => sum + row.confidence, 0) / rows.length,
      );
}

export function artifactCount(rows: CoverageRow[]) {
  return rows.reduce((sum, row) => sum + row.artifacts, 0);
}

export function reportReason(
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

export function validationTitle(check: Validation) {
  const summary = check.change_context.summary;
  return typeof summary === "string" && summary.trim() ? summary : check.id;
}

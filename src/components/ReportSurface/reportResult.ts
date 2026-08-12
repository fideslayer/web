import type { Evidence, Flow, Run } from "../../api";

export type ReportResultState =
  | "ready_for_decision"
  | "blocked_before_report"
  | "evidence_incomplete"
  | "needs_investigation"
  | "needs_retry"
  | "released_or_accepted"
  | "blocked_release";

export type ReviewDecision = "pass" | "block" | "exception";

export interface EvidenceReadinessItem {
  key: string;
  label: string;
  status: "ready" | "warning" | "blocked" | "missing";
  requirement: "required" | "conditional" | "optional";
  reason: string | null;
  url: string | null;
}

export function deriveReportResultState(evidence: Evidence): ReportResultState {
  const { run } = evidence;
  if (run.review_decision === "pass" || run.review_decision === "exception")
    return "released_or_accepted";
  if (run.review_decision === "block") return "blocked_release";
  if (
    !run.report &&
    (run.status === "blocked" ||
      run.status === "failed" ||
      run.status === "stopped")
  )
    return "blocked_before_report";
  if (
    run.status === "blocked" ||
    run.status === "failed" ||
    run.status === "stopped"
  )
    return "needs_retry";
  if (hasIncompleteEvidence(evidence)) return "evidence_incomplete";
  if (requiresInvestigation(evidence)) return "needs_investigation";
  return "ready_for_decision";
}

export function deriveEvidenceReadiness(
  evidence: Evidence,
): EvidenceReadinessItem[] {
  const summary = evidence.artifact_summary.map((item) => ({
    key: item.kind,
    label: item.label,
    status: item.status,
    requirement: item.requirement,
    reason: item.reason,
    url: item.url,
  }));

  return [
    {
      key: "report",
      label: "Final Report",
      status: evidence.run.report ? "ready" : "missing",
      requirement: "required",
      reason: evidence.run.report
        ? null
        : "The run has not produced a final Report yet.",
      url: null,
    },
    {
      key: "trace-health",
      label: "Trace health",
      status: traceStatusToReadiness(evidence.trace.trace_status),
      requirement: "conditional",
      reason: evidence.trace.trace_status_reason,
      url: null,
    },
    ...summary,
  ];
}

export function deriveRetryGuidance(evidence: Evidence): string | null {
  const failure = evidence.manager.last_result?.failure;
  if (failure?.reason)
    return `Retry after resolving runtime failure: ${failure.reason}.`;
  if (evidence.run.blocked_bucket)
    return `Review ${evidence.run.blocked_bucket.split("_").join(" ")} before retrying.`;
  if (hasIncompleteEvidence(evidence))
    return "Retry after restoring missing required evidence capture.";
  if (evidence.run.status === "stopped")
    return "Start a fresh run when the environment is ready.";
  return null;
}

export function requiresReleaseDecisionNote(decision: ReviewDecision) {
  return decision === "block" || decision === "exception";
}

export function reportStatusCopy(state: ReportResultState) {
  switch (state) {
    case "ready_for_decision":
      return "Ready for decision";
    case "blocked_before_report":
      return "Blocked before Report";
    case "evidence_incomplete":
      return "Evidence incomplete";
    case "needs_investigation":
      return "Investigate before validation clears";
    case "needs_retry":
      return "Needs retry";
    case "released_or_accepted":
      return "Accepted by reviewer";
    case "blocked_release":
      return "Blocked validation";
  }
}

export function reportContext(flow: Flow | null, run: Run) {
  const template = runReportTemplate(flow);
  return {
    change: template?.change ?? fallbackRunChange(run),
    environment:
      template?.environment ??
      run.environment_key ??
      flow?.site_url ??
      "Unknown environment",
    goal: flow?.goal ?? "Unknown run goal",
  };
}

function runReportTemplate(flow: Flow | null) {
  const template = flow?.report_template;
  if (!template || template.mode !== "run_run") return null;
  const change =
    typeof template.change === "string" && template.change.trim()
      ? template.change
      : null;
  const environment =
    typeof template.environment === "string" && template.environment.trim()
      ? template.environment
      : null;
  if (!change && !environment) return null;
  return { change, environment };
}

function fallbackRunChange(_run: Run) {
  return "Manual validation run";
}

function hasIncompleteEvidence(evidence: Evidence) {
  return (
    evidence.artifact_status !== "ready" ||
    evidence.trace.trace_status === "unavailable" ||
    !evidence.run.report ||
    evidence.artifact_summary.some(
      (item) => item.requirement !== "optional" && item.status !== "ready",
    )
  );
}

function requiresInvestigation(evidence: Evidence) {
  return (
    evidence.parent_review.verdict !== "pass" ||
    evidence.parent_review.recommended_action !== "no_action" ||
    evidence.comparison.verdict === "inconclusive" ||
    evidence.comparison.verdict === "regressed" ||
    evidence.comparison.comparison_status !== "complete" ||
    evidence.comparison.recommended_action !== "no_action"
  );
}

function traceStatusToReadiness(
  status: Evidence["trace"]["trace_status"],
): EvidenceReadinessItem["status"] {
  if (status === "available") return "ready";
  if (status === "partial") return "warning";
  return "missing";
}

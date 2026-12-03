import type { Evidence, Flow, Run } from "../../api";
import type { TranslationKey } from "../../i18n";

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
  labelKey: TranslationKey | null;
  status: "ready" | "warning" | "blocked" | "missing";
  requirement: "required" | "conditional" | "optional";
  reason: string | null;
  reasonKey: TranslationKey | null;
  url: string | null;
}

export interface RetryGuidance {
  key: TranslationKey;
  variables?: Record<string, string>;
}

// A row shows its translated key when set, else its data text.
export function readinessLabel(
  item: Pick<EvidenceReadinessItem, "label" | "labelKey">,
  translate: (key: TranslationKey) => string,
) {
  return item.labelKey ? translate(item.labelKey) : item.label;
}

export function readinessReason(
  item: Pick<EvidenceReadinessItem, "reason" | "reasonKey">,
  translate: (key: TranslationKey) => string,
) {
  return item.reasonKey ? translate(item.reasonKey) : item.reason;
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
    labelKey: null,
    status: item.status,
    requirement: item.requirement,
    reason: item.reason,
    reasonKey: null,
    url: item.url,
  }));

  return [
    {
      key: "report",
      label: "",
      labelKey: "ui.report.finalReport",
      status: evidence.run.report ? "ready" : "missing",
      requirement: "required",
      reason: null,
      reasonKey: evidence.run.report ? null : "ui.report.noFinalYet",
      url: null,
    },
    {
      key: "trace-health",
      label: "",
      labelKey: "ui.report.traceHealth",
      status: traceStatusToReadiness(evidence.trace.trace_status),
      requirement: "conditional",
      reason: evidence.trace.trace_status_reason,
      reasonKey: null,
      url: null,
    },
    ...summary,
  ];
}

export function deriveRetryGuidance(evidence: Evidence): RetryGuidance | null {
  const failure = evidence.manager.last_result?.failure;
  if (failure?.reason)
    return {
      key: "ui.report.retryRuntimeFailure",
      variables: { reason: failure.reason },
    };
  if (evidence.run.blocked_bucket)
    return {
      key: "ui.report.reviewBlockedRun",
      variables: { bucket: evidence.run.blocked_bucket.split("_").join(" ") },
    };
  if (hasIncompleteEvidence(evidence))
    return { key: "ui.report.retryEvidence" };
  if (evidence.run.status === "stopped")
    return { key: "ui.report.startFreshRun" };
  return null;
}

export function requiresReleaseDecisionNote(decision: ReviewDecision) {
  return decision === "block" || decision === "exception";
}

export function reportStatusCopy(state: ReportResultState): TranslationKey {
  switch (state) {
    case "ready_for_decision":
      return "ui.report.statusReady";
    case "blocked_before_report":
      return "ui.report.statusBlocked";
    case "evidence_incomplete":
      return "ui.report.statusIncomplete";
    case "needs_investigation":
      return "ui.report.statusInvestigate";
    case "needs_retry":
      return "ui.report.statusRetry";
    case "released_or_accepted":
      return "ui.report.statusAccepted";
    case "blocked_release":
      return "ui.report.statusBlockedValidation";
  }
}

// Null environment or goal means the caller shows its own "unknown" text.
export function reportContext(flow: Flow | null, run: Run) {
  return {
    change: fallbackRunChange(run),
    environment: run.environment_key ?? null,
    goal: flow?.instructions ?? null,
  };
}

function fallbackRunChange(_run: Run): TranslationKey {
  return "ui.report.manualRun";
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

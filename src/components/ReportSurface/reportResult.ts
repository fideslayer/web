export {
  deriveEvidenceReadiness,
  deriveReportResultState,
  deriveRetryGuidance,
  reportContext,
  reportStatusCopy,
  requiresReleaseDecisionNote,
} from "./reportResultHelpers";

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

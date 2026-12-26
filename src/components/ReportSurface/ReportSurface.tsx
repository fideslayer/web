import type { Evidence, Flow } from "../../api";
import { useTranslation } from "../../i18n";
import type { TranslationKey } from "../../i18n";
import {
  deriveReportResultState,
  deriveEvidenceReadiness,
  deriveRetryGuidance,
  reportContext,
  reportStatusCopy,
  type ReviewDecision,
} from "./reportResult";
import { deriveReportAnswerEntries } from "./answers/reportAnswers";
import { deriveRunTiming } from "./timing/runTiming";
import { DecisionMetrics } from "./decision-panels/DecisionMetrics";
import { ReleaseDecisionPanel } from "./decision-panels/ReleaseDecisionPanel"; // screenshot-policy: nonvisual-query-rewire
import {
  EvidenceBundleChecklist,
  ReportAnswers,
} from "./sections/ReportSections";
import { ReportDetails } from "./details/ReportDetails";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";
import { useApproverLine } from "../CoverageVerdict/use-approver-line";
import "./report-result.css";

interface ReportSurfaceProps {
  evidence: Evidence;
  flow: Flow | null;
  note: string;
  setNote: (note: string) => void;
  onDecide: (decision: ReviewDecision) => void;
  onRetry: (() => void) | null;
  retryError: string | null;
  retrying: boolean;
  error: string | null;
}

export function ReportSurface({
  evidence,
  flow,
  note,
  setNote,
  onDecide,
  onRetry,
  retryError,
  retrying,
  error,
}: ReportSurfaceProps) {
  const { t } = useTranslation();
  const state = deriveReportResultState(evidence);
  const context = reportContext(flow, evidence.run);
  const approver = useApproverLine(evidence);
  const readiness = deriveEvidenceReadiness(evidence);
  const guidance = deriveRetryGuidance(evidence);
  const timing = deriveRunTiming(evidence.run);
  const reviewEvidence = readiness.filter(
    (item) => item.requirement !== "optional",
  );
  const canManualRetry = Boolean(
    onRetry &&
    evidence.run.status !== "running" &&
    evidence.run.status !== "initializing",
  );

  return (
    <section className={`report-result ${state}`}>
      <div className="decision-hero">
        <div>
          <p className="eyebrow">{t("ui.report.runReport")}</p>
          <h2>
            <HelpLabel help="The Report is the run output a human reviews before deciding whether the change is safe. It summarizes answers, Evidence, blockers, and uncertainty; it does not ship automatically.">
              {t(reportHeadline(state))}
            </HelpLabel>
          </h2>
        </div>
        <ReportResultStateBadge state={state} />
      </div>
      <DecisionMetrics
        confidence={evidence.run.confidence}
        duration={timing.duration}
        reviewEvidence={reviewEvidence}
        runtimeStatus={evidence.run.status}
      />
      <ReportDetails context={context} timing={timing} />
      {guidance && <p className="retry-guidance">{guidance}</p>}
      {canManualRetry ? (
        <div
          className="manual-run-actions"
          aria-label={t("ui.report.manualActions")}
        >
          <div>
            <strong>
              <HelpLabel help={t("ui.report.needEvidencePass")}>
                {t("ui.report.needEvidencePass")}
              </HelpLabel>
            </strong>
            <p>{t("ui.report.retryDescription")}</p>
            {retryError ? <p className="error">{retryError}</p> : null}
          </div>
          <button
            className="secondary"
            disabled={retrying}
            onClick={() => {
              onRetry?.();
            }}
          >
            {retrying ? `${t("ui.report.rerun")}…` : t("ui.report.rerun")}
          </button>
          <HelpTooltip label={t("ui.report.rerun")}>
            {t("ui.report.retryDescription")}
          </HelpTooltip>
        </div>
      ) : null}
      <ReportAnswers entries={deriveReportAnswerEntries(evidence)} />
      <EvidenceBundleChecklist items={readiness} />
      <ReleaseDecisionPanel
        decision={evidence.run.review_decision}
        error={error}
        note={note}
        reviewedAt={evidence.run.reviewed_at ? timing.reviewed : null}
        reviewNote={evidence.run.review_note}
        reviewerLine={approver}
        setNote={setNote}
        onDecide={onDecide}
      />
    </section>
  );
}

function ReportResultStateBadge({
  state,
}: {
  state: ReturnType<typeof deriveReportResultState>;
}) {
  return (
    <span className={`report-state ${state}`}>{reportStatusCopy(state)}</span>
  );
}

function reportHeadline(
  state: ReturnType<typeof deriveReportResultState>,
): TranslationKey {
  if (state === "ready_for_decision" || state === "released_or_accepted")
    return "ui.report.headlineReady";
  if (state === "evidence_incomplete") return "ui.report.headlineIncomplete";
  if (state === "needs_investigation") return "ui.report.headlineInvestigate";
  if (state === "blocked_release" || state === "blocked_before_report")
    return "ui.report.headlineBlocked";
  return "ui.report.headlineProgress";
}

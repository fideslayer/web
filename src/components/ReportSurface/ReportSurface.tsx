import type { Evidence, Flow } from "../../api";
import { useTranslation } from "../../i18n";
import type { TranslationKey } from "../../i18nTranslations";
import {
  deriveReportResultState,
  deriveEvidenceReadiness,
  deriveRetryGuidance,
  reportContext,
  reportStatusCopy,
  type ReviewDecision,
} from "./reportResult";
import { deriveReportAnswerEntries } from "./reportAnswers";
import { deriveRunTiming } from "./runTiming";
import { DecisionMetrics } from "./DecisionMetrics";
import { EvidenceBundleChecklist, ReleaseDecisionPanel, ReportAnswers } from "./ReportSections";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";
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

export function ReportSurface({ evidence, flow, note, setNote, onDecide, onRetry, retryError, retrying, error }: ReportSurfaceProps) {
  const { t } = useTranslation();
  const state = deriveReportResultState(evidence);
  const context = reportContext(flow, evidence.run);
  const readiness = deriveEvidenceReadiness(evidence);
  const guidance = deriveRetryGuidance(evidence);
  const timing = deriveRunTiming(evidence.run);
  const reviewEvidence = readiness.filter((item) => item.requirement !== "optional");
  const canManualRetry = Boolean(onRetry && evidence.run.status !== "running" && evidence.run.status !== "initializing");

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
      <DecisionMetrics confidence={evidence.run.confidence} duration={timing.duration} reviewEvidence={reviewEvidence} runtimeStatus={evidence.run.status} />
      <details className="report-disclosure">
        <summary><HelpLabel help={t("ui.report.runContext")}>{t("ui.report.runContext")}</HelpLabel></summary>
        <dl className="report-context-grid">
          <dt><HelpLabel help={t("ui.report.change")}>{t("ui.report.change")}</HelpLabel></dt>
          <dd>{context.change}</dd>
          <dt><HelpLabel help={t("ui.report.environment")}>{t("ui.report.environment")}</HelpLabel></dt>
          <dd>{context.environment}</dd>
          <dt><HelpLabel help={t("ui.report.goal")}>{t("ui.report.goal")}</HelpLabel></dt>
          <dd>{context.goal}</dd>
        </dl>
      </details>
      <details className="report-disclosure">
        <summary><HelpLabel help={t("ui.report.runTiming")}>{t("ui.report.runTiming")}</HelpLabel></summary>
        <dl className="report-context-grid">
          <dt>{t("ui.report.started")}</dt>
          <dd>{timing.started}</dd>
          <dt>{t("ui.report.finished")}</dt>
          <dd>{timing.finished}</dd>
          <dt>{t("ui.report.reviewed")}</dt>
          <dd>{timing.reviewed}</dd>
        </dl>
      </details>
      {guidance && <p className="retry-guidance">{guidance}</p>}
      {canManualRetry ? (
        <div className="manual-run-actions" aria-label={t("ui.report.manualActions")}>
          <div>
            <strong><HelpLabel help={t("ui.report.needEvidencePass")}>{t("ui.report.needEvidencePass")}</HelpLabel></strong>
            <p>{t("ui.report.retryDescription")}</p>
            {retryError ? <p className="error">{retryError}</p> : null}
          </div>
          <button className="secondary" disabled={retrying} onClick={() => { onRetry?.(); }}>
            {retrying ? `${t("ui.report.rerun")}…` : t("ui.report.rerun")}
          </button>
          <HelpTooltip label="Re-run manually">Start another evidence collection pass for the same Flow and Environment when the Report lacks enough proof for a decision.</HelpTooltip>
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
        setNote={setNote}
        onDecide={onDecide}
      />
    </section>
  );
}

function ReportResultStateBadge({ state }: { state: ReturnType<typeof deriveReportResultState> }) {
  return <span className={`report-state ${state}`}>{reportStatusCopy(state)}</span>;
}

function reportHeadline(state: ReturnType<typeof deriveReportResultState>): TranslationKey {
  if (state === "ready_for_decision" || state === "released_or_accepted") return "ui.report.headlineReady";
  if (state === "evidence_incomplete") return "ui.report.headlineIncomplete";
  if (state === "needs_investigation") return "ui.report.headlineInvestigate";
  if (state === "blocked_release" || state === "blocked_before_report") return "ui.report.headlineBlocked";
  return "ui.report.headlineProgress";
}

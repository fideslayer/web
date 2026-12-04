import type { Evidence } from "../../api";
import { useTranslation } from "../../i18n";
import type { EvidenceReadinessItem } from "./reportResult";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import {
  formatScore,
  requiredEvidenceMetric,
  runRuntimeLabel,
  type EvidenceMetric,
} from "./decisionMetricValues";

interface DecisionMetricsProps {
  confidence: number | null;
  duration: string;
  reviewEvidence: EvidenceReadinessItem[];
  runtimeStatus: Evidence["run"]["status"];
}

export function DecisionMetrics({
  confidence,
  duration,
  reviewEvidence,
  runtimeStatus,
}: DecisionMetricsProps) {
  const { t } = useTranslation();
  const readyReviewEvidence = reviewEvidence.filter(
    (item) => item.status === "ready",
  ).length;
  const evidenceMetric = requiredEvidenceMetric(reviewEvidence);

  return (
    <div className="decision-metrics">
      <ConfidenceMetric confidence={confidence} />
      <RequiredEvidenceMetric
        metric={evidenceMetric}
        ready={readyReviewEvidence}
        total={reviewEvidence.length}
      />
      <MetricCard
        help={t("ui.report.help.duration")}
        label={t("ui.report.runTiming")}
        value={duration}
      />
      <MetricCard
        help={t("ui.report.help.runtime")}
        label={t("ui.report.runtime")}
        value={runRuntimeLabel(runtimeStatus, t)}
      />
    </div>
  );
}

function MetricCard({
  help,
  label,
  value,
}: {
  help: string;
  label: string;
  value: string;
}) {
  return (
    <div className="decision-metric">
      <span>
        <HelpLabel help={help}>{label}</HelpLabel>
      </span>
      <strong>{value}</strong>
    </div>
  );
}

function ConfidenceMetric({ confidence }: { confidence: number | null }) {
  const { t } = useTranslation();
  const percent =
    typeof confidence === "number" ? Math.round(confidence * 100) : 0;

  return (
    <div className="decision-metric confidence-metric">
      <div className="trust-bar" aria-hidden="true">
        <span style={{ height: `${String(percent)}%` }} />
      </div>
      <span>
        <HelpLabel help={t("ui.report.help.confidence")}>
          {t("ui.report.confidence")}
        </HelpLabel>
      </span>
      <strong>
        <ConfidenceValue confidence={confidence} />
      </strong>
    </div>
  );
}

function RequiredEvidenceMetric({
  metric,
  ready,
  total,
}: {
  metric: EvidenceMetric;
  ready: number;
  total: number;
}) {
  const { t } = useTranslation();
  const percentLabel = String(metric.percent);

  return (
    <div className="decision-metric required-evidence-metric">
      <span>
        <HelpLabel help={t("ui.report.help.requiredEvidence")}>
          {t("ui.report.requiredEvidence")}
        </HelpLabel>
      </span>
      <strong>
        {String(ready)}/{String(total)}
      </strong>
      <div
        className={`required-evidence-progress ${metric.tone}`}
        role="progressbar"
        aria-label={t("ui.report.requiredEvidenceReadiness")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={metric.percent}
      >
        <span style={{ width: `${percentLabel}%` }} />
      </div>
    </div>
  );
}

function ConfidenceValue({ confidence }: { confidence: number | null }) {
  const { t } = useTranslation();
  if (typeof confidence === "number") return <>{formatScore(confidence)}</>;

  return (
    <span
      className="confidence-loading"
      role="status"
      aria-label={t("ui.report.confidenceLoading")}
    >
      <span aria-hidden="true" />
    </span>
  );
}

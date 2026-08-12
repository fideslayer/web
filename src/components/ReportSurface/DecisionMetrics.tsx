import type { Evidence } from "../../api";
import { useTranslation } from "../../i18n";
import type { EvidenceReadinessItem } from "./reportResult";
import {
  ConfidenceMetric,
  MetricCard,
  RequiredEvidenceMetric,
  RuntimeMetric,
} from "./DecisionMetricCards";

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

  return (
    <div className="decision-metrics">
      <ConfidenceMetric confidence={confidence} />
      <RequiredEvidenceMetric
        ready={readyReviewEvidence}
        total={reviewEvidence.length}
        reviewEvidence={reviewEvidence}
      />
      <MetricCard
        help={t("ui.report.runTiming")}
        label={t("ui.report.runTiming")}
        value={duration}
      />
      <RuntimeMetric runtimeStatus={runtimeStatus} />
    </div>
  );
}

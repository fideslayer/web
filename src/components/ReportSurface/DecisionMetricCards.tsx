import type { Evidence } from "../../api";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import {
  formatScore,
  requiredEvidenceMetric,
  runRuntimeLabel,
} from "./decisionMetricUtils";
import type { EvidenceReadinessItem } from "./reportResult";

export function MetricCard({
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

export function ConfidenceMetric({
  confidence,
}: {
  confidence: number | null;
}) {
  const { t } = useTranslation();
  const percent =
    typeof confidence === "number" ? Math.round(confidence * 100) : 0;

  return (
    <div className="decision-metric confidence-metric">
      <div className="trust-bar" aria-hidden="true">
        <span style={{ height: `${String(percent)}%` }} />
      </div>
      <span>
        <HelpLabel help={t("ui.report.confidence")}>
          {t("ui.report.confidence")}
        </HelpLabel>
      </span>
      <strong>
        <ConfidenceValue confidence={confidence} />
      </strong>
    </div>
  );
}

export function RequiredEvidenceMetric({
  ready,
  total,
  reviewEvidence,
}: {
  ready: number;
  total: number;
  reviewEvidence: EvidenceReadinessItem[];
}) {
  const { t } = useTranslation();
  const metric = requiredEvidenceMetric(reviewEvidence);

  return (
    <div className="decision-metric required-evidence-metric">
      <span>
        <HelpLabel help={t("ui.report.requiredEvidence")}>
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
        <span style={{ width: `${String(metric.percent)}%` }} />
      </div>
    </div>
  );
}

export function RuntimeMetric({
  runtimeStatus,
}: {
  runtimeStatus: Evidence["run"]["status"];
}) {
  const { t } = useTranslation();

  return (
    <MetricCard
      help={t("ui.report.runContext")}
      label={t("ui.report.runContext")}
      value={runRuntimeLabel(runtimeStatus)}
    />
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

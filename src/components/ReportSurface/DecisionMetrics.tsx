import type { Evidence } from "../../api";
import type { EvidenceReadinessItem } from "./reportResult";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

interface DecisionMetricsProps {
  confidence: number | null;
  duration: string;
  reviewEvidence: EvidenceReadinessItem[];
  runtimeStatus: Evidence["run"]["status"];
}

export function DecisionMetrics({ confidence, duration, reviewEvidence, runtimeStatus }: DecisionMetricsProps) {
  const readyReviewEvidence = reviewEvidence.filter((item) => item.status === "ready").length;
  const evidenceMetric = requiredEvidenceMetric(reviewEvidence);

  return (
    <div className="decision-metrics">
      <ConfidenceMetric confidence={confidence} />
      <RequiredEvidenceMetric metric={evidenceMetric} ready={readyReviewEvidence} total={reviewEvidence.length} />
      <MetricCard help="Duration helps reviewers understand whether the Run had enough time to inspect the journey and whether unusually short output should be questioned." label="Duration" value={duration} />
      <MetricCard help="Runtime status tells whether the agent finished normally, is still collecting Evidence, or failed before producing a complete Report." label="Runtime" value={runRuntimeLabel(runtimeStatus)} />
    </div>
  );
}

function MetricCard({ help, label, value }: { help: string; label: string; value: string }) {
  return (
    <div className="decision-metric">
      <span><HelpLabel help={help}>{label}</HelpLabel></span>
      <strong>{value}</strong>
    </div>
  );
}

function ConfidenceMetric({ confidence }: { confidence: number | null }) {
  const percent = typeof confidence === "number" ? Math.round(confidence * 100) : 0;

  return (
    <div className="decision-metric confidence-metric">
      <div className="trust-bar" aria-hidden="true">
        <span style={{ height: `${String(percent)}%` }} />
      </div>
      <span><HelpLabel help="Confidence is the agent's estimate of how strongly the collected Evidence supports the Report. It is a signal for review, not an automatic decision.">Confidence</HelpLabel></span>
      <strong><ConfidenceValue confidence={confidence} /></strong>
    </div>
  );
}

function RequiredEvidenceMetric({ metric, ready, total }: { metric: EvidenceMetric; ready: number; total: number }) {
  const percentLabel = String(metric.percent);

  return (
    <div className="decision-metric required-evidence-metric">
      <span><HelpLabel help="Required Evidence counts the must-have proof configured for this Report. Missing required Evidence should prevent a clean pass.">Required evidence</HelpLabel></span>
      <strong>{String(ready)}/{String(total)}</strong>
      <div
        className={`required-evidence-progress ${metric.tone}`}
        role="progressbar"
        aria-label="Required evidence readiness"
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
  if (typeof confidence === "number") return <>{formatScore(confidence)}</>;

  return (
    <span className="confidence-loading" role="status" aria-label="Confidence loading">
      <span aria-hidden="true" />
    </span>
  );
}

interface EvidenceMetric {
  percent: number;
  tone: "ready" | "warning" | "blocked";
}

function requiredEvidenceMetric(items: EvidenceReadinessItem[]): EvidenceMetric {
  const total = items.length;
  const ready = items.filter((item) => item.status === "ready").length;
  const blocked = items.some((item) => item.status === "blocked" || item.status === "missing");
  const warning = items.some((item) => item.status === "warning");
  const percent = total === 0 ? 0 : Math.round((ready / total) * 100);
  if (blocked) return { percent, tone: "blocked" };
  if (warning) return { percent, tone: "warning" };
  return { percent, tone: "ready" };
}

function formatScore(score: number | null) {
  return typeof score === "number" ? `${Math.round(score * 100)}%` : "";
}

function runRuntimeLabel(status: Evidence["run"]["status"]) {
  if (status === "done") return "Done";
  if (status === "running" || status === "initializing") return "Running";
  return status;
}

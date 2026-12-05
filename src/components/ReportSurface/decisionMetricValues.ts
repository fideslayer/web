import type { Evidence } from "../../api";
import type { TranslationKey } from "../../i18n";
import type { EvidenceReadinessItem } from "./reportResult";

export interface EvidenceMetric {
  percent: number;
  tone: "ready" | "warning" | "blocked";
}

export function requiredEvidenceMetric(
  items: EvidenceReadinessItem[],
): EvidenceMetric {
  const total = items.length;
  const ready = items.filter((item) => item.status === "ready").length;
  const blocked = items.some(
    (item) => item.status === "blocked" || item.status === "missing",
  );
  const warning = items.some((item) => item.status === "warning");
  const percent = total === 0 ? 0 : Math.round((ready / total) * 100);
  if (blocked) return { percent, tone: "blocked" };
  if (warning) return { percent, tone: "warning" };
  return { percent, tone: "ready" };
}

export function formatScore(score: number | null) {
  return typeof score === "number" ? `${Math.round(score * 100)}%` : "";
}

const runtimeStatusLabels: Record<Evidence["run"]["status"], TranslationKey> = {
  ready: "ui.report.runtimeReady",
  initializing: "ui.report.runtimeRunning",
  running: "ui.report.runtimeRunning",
  done: "ui.report.runtimeDone",
  blocked: "ui.report.runtimeBlocked",
  stopped: "ui.report.runtimeStopped",
  failed: "ui.report.runtimeFailed",
};

export function runRuntimeLabel(
  status: Evidence["run"]["status"],
  t: (key: TranslationKey) => string,
) {
  return t(runtimeStatusLabels[status]);
}

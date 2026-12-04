import type { Validation, Run } from "../../api";
import { AlertCircle, CheckCircle2, LoaderCircle } from "lucide-react";
import { useTranslation } from "../../i18n";
import "./release-run-progress.css";

interface Props {
  validation: Validation | null;
  rows: RunProgressRow[];
}

interface RunProgressRow {
  flowName: string;
  runId: string;
  status: Run["status"];
}

export function ReleaseRunProgress({ validation, rows }: Props) {
  const { t } = useTranslation();
  const runningCount = rows.filter(
    (row) => row.status === "initializing" || row.status === "running",
  ).length;
  const readyForReport = rows.filter((row) => row.status === "done").length;
  const blockedCount = rows.filter(
    (row) =>
      row.status === "blocked" ||
      row.status === "failed" ||
      row.status === "stopped",
  ).length;
  const total = validation?.run_ids.length ?? rows.length;
  const percent = total > 0 ? Math.round((readyForReport / total) * 100) : 0;

  return (
    <section
      aria-label={t("ui.report.headlineProgress")}
      className="grouped-run-progress"
    >
      <div className="section-heading-row progress-heading">
        <div>
          <p className="eyebrow">{t("ui.report.headlineProgress")}</p>
          <h2>{t("ui.report.runReport")}</h2>
        </div>
        <span>
          {readyForReport}/{total || 0} {t("ui.report.headlineReady")}
        </span>
      </div>
      <div
        className="progress-meter"
        role="progressbar"
        aria-label={t("ui.release.runsReadyAria", { percent: String(percent) })}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      <div className="progress-metrics">
        <ProgressMetric
          label={t("ui.coverage.state.running")}
          value={runningCount}
        />
        <ProgressMetric
          label={t("ui.report.headlineReady")}
          value={readyForReport}
        />
        <ProgressMetric
          label={t("ui.report.headlineBlocked")}
          value={blockedCount}
        />
      </div>
      {rows.length === 0 ? (
        <p className="muted">{t("ui.env.addPrompt")}</p>
      ) : null}
      <ol className="progress-run-list">
        {rows.map((row) => (
          <li className={progressClass(row.status)} key={row.runId}>
            <span>{progressIcon(row.status)}</span>
            <div>
              <strong>{row.flowName}</strong>
              <p>{progressCopy(row.status, t)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ProgressMetric({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function progressClass(status: Run["status"]) {
  if (status === "done") return "ready";
  if (status === "blocked" || status === "failed" || status === "stopped")
    return "blocked";
  return "running";
}

function progressIcon(status: Run["status"]) {
  if (status === "done") return <CheckCircle2 size={16} strokeWidth={2.2} />;
  if (status === "blocked" || status === "failed" || status === "stopped")
    return <AlertCircle size={16} strokeWidth={2.2} />;
  return <LoaderCircle size={16} strokeWidth={2.2} />;
}

function progressCopy(
  status: Run["status"],
  t: ReturnType<typeof useTranslation>["t"],
) {
  if (status === "done") return t("ui.coverage.reasonReady");
  if (status === "blocked") return t("ui.coverage.reasonBlocked");
  if (status === "failed") return t("ui.report.headlineBlocked");
  if (status === "stopped") return t("ui.review.stopRun");
  if (status === "initializing") return t("ui.report.headlineProgress");
  return t("ui.coverage.reasonRunning");
}

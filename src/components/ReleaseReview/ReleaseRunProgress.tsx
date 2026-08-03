import type { ReleaseCheck, Run } from "../../api";
import "./release-run-progress.css";

interface Props {
  releaseCheck: ReleaseCheck | null;
  rows: RunProgressRow[];
}

interface RunProgressRow {
  flowName: string;
  runId: string;
  status: Run["status"];
}

export function ReleaseRunProgress({ releaseCheck, rows }: Props) {
  const runningCount = rows.filter((row) => row.status === "initializing" || row.status === "running").length;
  const readyForReport = rows.filter((row) => row.status === "done").length;
  const blockedCount = rows.filter((row) => row.status === "blocked" || row.status === "failed" || row.status === "stopped").length;
  const total = releaseCheck?.run_ids.length ?? rows.length;
  const percent = total > 0 ? Math.round((readyForReport / total) * 100) : 0;

  return (
    <section aria-label="Grouped run progress" className="grouped-run-progress">
      <div className="section-heading-row progress-heading">
        <div>
          <p className="eyebrow">Grouped run progress</p>
          <h2>Flow Runs before final report</h2>
        </div>
        <span>{readyForReport}/{total || 0} report-ready</span>
      </div>
      <div className="progress-meter" aria-label={`${percent}% of Flow Runs report-ready`}>
        <span style={{ width: `${percent}%` }} />
      </div>
      <div className="progress-metrics">
        <ProgressMetric label="Running" value={runningCount} />
        <ProgressMetric label="Ready for report" value={readyForReport} />
        <ProgressMetric label="Needs attention" value={blockedCount} />
      </div>
      {rows.length === 0 ? <p className="muted">Start a grouped Release Check to see each Flow Run move toward report readiness.</p> : null}
      <ol className="progress-run-list">
        {rows.map((row) => (
          <li className={progressClass(row.status)} key={row.runId}>
            <span>{progressIcon(row.status)}</span>
            <div>
              <strong>{row.flowName}</strong>
              <p>{progressCopy(row.status)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ProgressMetric({ label, value }: { label: string; value: number }) {
  return <div><span>{label}</span><strong>{value}</strong></div>;
}

function progressClass(status: Run["status"]) {
  if (status === "done") return "ready";
  if (status === "blocked" || status === "failed" || status === "stopped") return "blocked";
  return "running";
}

function progressIcon(status: Run["status"]) {
  if (status === "done") return "✓";
  if (status === "blocked" || status === "failed" || status === "stopped") return "!";
  return "…";
}

function progressCopy(status: Run["status"]) {
  if (status === "done") return "Report evidence is ready for the release summary.";
  if (status === "blocked") return "Blocked before the report could be trusted.";
  if (status === "failed") return "Runtime failed and needs owner attention.";
  if (status === "stopped") return "Stopped by a reviewer before report readiness.";
  if (status === "initializing") return "Queued and starting the agent runtime.";
  return "Agent is running checks and collecting evidence.";
}

import type { Evidence } from "../../api";
import "./run-progress-card.css";

type PhaseState = "complete" | "active" | "pending" | "blocked";

interface RunProgressPhase {
  key: string;
  label: string;
  detail: string;
  state: PhaseState;
  proof: string | null;
}

export function RunProgressCard({ evidence }: { evidence: Evidence }) {
  const phases = runProgressPhases(evidence);
  const activePhase = phases.find((phase) => phase.state === "active") ?? phases.find((phase) => phase.state === "blocked") ?? phases.at(-1);

  return (
    <section className="run-progress-card" aria-label="Run progress">
      <div className="run-progress-header">
        <div>
          <p className="eyebrow">Live run progress</p>
          <h2>{activePhase?.label ?? "Run progress"}</h2>
          <p>{activePhase?.detail ?? "Waiting for runtime status."}</p>
        </div>
        <span className={`run-progress-state ${runProgressState(evidence)}`}>{runProgressLabel(evidence)}</span>
      </div>
      <ol className="run-progress-steps">
        {phases.map((phase) => (
          <li className={phase.state} key={phase.key}>
            <span aria-hidden="true">{phaseGlyph(phase.state)}</span>
            <div>
              <strong>{phase.label}</strong>
              <small>{phase.detail}</small>
              {phase.proof && <em>{phase.proof}</em>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function runProgressPhases(evidence: Evidence): RunProgressPhase[] {
  const { run } = evidence;
  const terminal = ["done", "blocked", "failed", "stopped"].includes(run.status);
  const blocked = ["blocked", "failed", "stopped"].includes(run.status);
  const hasReport = Boolean(run.report || run.report_answers || typeof run.agent_result === "number");
  const hasEvidence = evidence.artifact_status === "ready" || evidence.artifact_summary.some((item) => item.status === "ready");
  const hasRuntime = Boolean(evidence.manager.current || evidence.manager.last_result || evidence.logs.length > 0);

  return [
    phase("queued", "Queued", "Run created from the selected Flow.", true, run.created_at),
    phase("starting", "Starting agent", "Runtime manager is preparing the agent container.", hasRuntime, evidence.adapter_status.message),
    phase("checks", "Running checks", "Agent is executing the Flow goal against the site URL.", hasRunningChecks(evidence), latestTimelineLabel(evidence)),
    phase("evidence", "Collecting evidence", "Screenshots, traces, logs, and Report answers are being gathered.", hasEvidence, evidence.artifact_status),
    phase("report", terminal ? terminalLabel(run.status) : "Report pending", terminalDetail(run.status, hasReport), hasReport || terminal, run.agent_summary),
  ].map((item, index, items) => decoratePhase(item, index, items, blocked));
}

function phase(key: string, label: string, detail: string, done: boolean, proof: string | null | undefined) {
  return { key, label, detail, done, proof: proof ?? null };
}

function decoratePhase(
  item: ReturnType<typeof phase>,
  index: number,
  items: ReturnType<typeof phase>[],
  blocked: boolean,
): RunProgressPhase {
  if (blocked && index === firstIncompleteIndex(items)) return { ...item, state: "blocked" };
  if (item.done) return { ...item, state: "complete" };
  if (index === firstIncompleteIndex(items)) return { ...item, state: "active" };
  return { ...item, state: "pending" };
}

function firstIncompleteIndex(items: ReturnType<typeof phase>[]) {
  const index = items.findIndex((item) => !item.done);
  return index === -1 ? items.length - 1 : index;
}

function hasRunningChecks(evidence: Evidence) {
  return evidence.run.status === "running" || evidence.run_timeline.some((event) => event.source.includes("agent") || event.source === "manager");
}

function latestTimelineLabel(evidence: Evidence) {
  return evidence.run_timeline.at(-1)?.label ?? null;
}

function terminalLabel(status: Evidence["run"]["status"]) {
  if (status === "done") return "Report ready";
  if (status === "blocked") return "Blocked";
  if (status === "failed") return "Failed";
  if (status === "stopped") return "Stopped";
  return "Report pending";
}

function terminalDetail(status: Evidence["run"]["status"], hasReport: boolean) {
  if (status === "done") return "Report and confidence are ready for human Go/No-Go review.";
  if (status === "blocked") return "Run found a release blocker that needs review.";
  if (status === "failed") return "Runtime failed before a complete Report was produced.";
  if (status === "stopped") return "Run was stopped before completion.";
  return hasReport ? "Partial Report is available while the run finishes." : "Waiting for Report and confidence.";
}

function runProgressState(evidence: Evidence) {
  if (["blocked", "failed", "stopped"].includes(evidence.run.status)) return "blocked";
  if (evidence.run.status === "done") return "complete";
  return "active";
}

function runProgressLabel(evidence: Evidence) {
  if (evidence.run.status === "done") return "Report ready";
  if (evidence.run.status === "blocked") return "Blocked";
  if (evidence.run.status === "failed") return "Failed";
  if (evidence.run.status === "stopped") return "Stopped";
  return "Live";
}

function phaseGlyph(state: PhaseState) {
  if (state === "complete") return "✓";
  if (state === "blocked") return "!";
  if (state === "active") return "…";
  return "";
}

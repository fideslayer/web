import type { Evidence, RunProgressItem } from "../../api";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import "./run-progress-card.css";

type PhaseState = RunProgressItem["state"];

export function RunProgressCard({ evidence }: { evidence: Evidence }) {
  const phases = evidence.run_progress;
  const activePhase = phases.find((phase) => phase.state === "active") ?? phases.find((phase) => phase.state === "blocked") ?? phases.at(-1);

  return (
    <section className="run-progress-card" aria-label="Run progress">
      <div className="run-progress-header">
        <div>
          <p className="eyebrow">
            <HelpLabel help="Live progress translates runtime state into reviewer-friendly phases, so users can see whether the agent is starting, collecting evidence, producing a Report, or blocked.">
              Live run progress
            </HelpLabel>
          </p>
          <h2>{activePhase?.label ?? "Run progress"}</h2>
          <p>{activePhase?.detail ?? "Waiting for runtime status."}</p>
        </div>
        <span className={`run-progress-state ${runProgressState(phases)}`}>{runProgressLabel(phases)}</span>
      </div>
      <ol className="run-progress-steps">
        {phases.map((phase) => (
          <li className={phase.state} key={phase.phase}>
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

function runProgressState(phases: RunProgressItem[]) {
  if (phases.some((phase) => phase.state === "blocked")) return "blocked";
  if (phases.at(-1)?.state === "complete") return "complete";
  return "active";
}

function runProgressLabel(phases: RunProgressItem[]) {
  const activePhase = phases.find((phase) => phase.state === "active") ?? phases.find((phase) => phase.state === "blocked") ?? phases.at(-1);
  return activePhase?.label ?? "Live";
}

function phaseGlyph(state: PhaseState) {
  if (state === "complete") return "✓";
  if (state === "blocked") return "!";
  if (state === "active") return "…";
  return "";
}

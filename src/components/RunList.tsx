import type { Flow, Run } from "../api";
import { runStatusLabel } from "../runStatus";

export function RunList({
  flows,
  runs,
  selected,
  onSelect,
  onStart,
}: {
  flows: Flow[];
  runs: Run[];
  selected: string | null;
  onSelect: (id: string) => void;
  onStart: (flowId: string) => void;
}) {
  const flowName = (id: string) => flows.find((f) => f.id === id)?.name ?? id.slice(0, 8);
  return (
    <div className="runs">
      <h2>Runs</h2>
      {runs.length === 0 && <p className="muted">No runs yet.</p>}
      {runs.map((run) => (
        <a
          key={run.id}
          href={runPath(run.id)}
          className={`run-item ${selected === run.id ? "active" : ""}`}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            onSelect(run.id);
          }}
        >
          <span className={`status ${run.status}`}>{runStatusLabel[run.status]}</span>
          <span className="run-name">{flowName(run.flow_id)}</span>
          {run.agent_result && <span className={`decision ${run.agent_result}`}>{run.agent_result}</span>}
          {run.review_decision && <span className={`decision ${run.review_decision}`}>{run.review_decision}</span>}
        </a>
      ))}
      {flows.length > 0 && (
        <div className="rerun">
          <h2>Flows</h2>
          {flows.map((f) => (
            <button key={f.id} className="run-item" onClick={() => onStart(f.id)}>
              ▶ {f.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function runPath(runId: string) {
  return `/runs/${encodeURIComponent(runId)}`;
}

import type { Flow, Run } from "../../api";
import { coverageCounts, deriveCoverageRows, type ChangeCoverageRow, type CoverageState } from "./changeCoverage";
import "./dogfood-change-coverage.css";

export function DogfoodChangeCoverageBoard({
  flows,
  runs,
  onOpenRun,
  onStartRun,
}: {
  flows: Flow[];
  runs: Run[];
  onOpenRun: (runId: string) => void;
  onStartRun: (flowId: string) => void;
}) {
  const rows = deriveCoverageRows(flows, runs);
  if (rows.length === 0) {
    return <section className="coverage-empty"><h2>Dogfood change coverage</h2><p>No changes configured yet. Create a dogfood flow to start coverage.</p></section>;
  }

  return (
    <section className="coverage-board">
      <div className="coverage-heading"><p className="eyebrow">Dogfood coverage</p><h2>Meaningful product changes</h2></div>
      <ReleaseCoverageSummary rows={rows} />
      <ul className="coverage-list">
        {rows.map((row) => <DogfoodChangeRow key={row.flow.id} onOpenRun={onOpenRun} onStartRun={onStartRun} row={row} />)}
      </ul>
    </section>
  );
}

function ReleaseCoverageSummary({ rows }: { rows: ChangeCoverageRow[] }) {
  const counts = coverageCounts(rows);
  const states: CoverageState[] = ["needs_run", "running", "ready_for_decision", "blocked", "stale", "accepted"];
  return <div className="coverage-summary">{states.map((state) => <span key={state}>{state}: <strong>{counts[state]}</strong></span>)}</div>;
}

function DogfoodChangeRow({
  row,
  onOpenRun,
  onStartRun,
}: {
  row: ChangeCoverageRow;
  onOpenRun: (runId: string) => void;
  onStartRun: (flowId: string) => void;
}) {
  return (
    <li className={`coverage-row ${row.state}`}>
      <div className="coverage-row-main">
        <span className={`coverage-state ${row.state}`}>{row.state.replaceAll("_", " ")}</span>
        <strong>{row.flow.name}</strong>
        <p>{row.reason}</p>
      </div>
      <dl className="coverage-detail">
        <dt>Environment</dt><dd>{row.flow.target_url || "Missing"}</dd>
        <dt>Goal</dt><dd>{row.flow.goal || "Missing"}</dd>
        <dt>Latest run</dt><dd>{row.latestRun?.id ?? "None"}</dd>
      </dl>
      <CoverageActionButton row={row} onOpenRun={onOpenRun} onStartRun={onStartRun} />
    </li>
  );
}

function CoverageActionButton({ row, onOpenRun, onStartRun }: { row: ChangeCoverageRow; onOpenRun: (runId: string) => void; onStartRun: (flowId: string) => void }) {
  if (row.action === "start") return <button onClick={() => { onStartRun(row.flow.id); }}>Start dogfood run</button>;
  if (row.action === "retry") return <button className="secondary" onClick={() => { onStartRun(row.flow.id); }}>Retry coverage</button>;
  if (row.latestRun && row.action === "open_result") {
    const runId = row.latestRun.id;
    return <button className="secondary" onClick={() => { onOpenRun(runId); }}>Open result</button>;
  }
  return null;
}

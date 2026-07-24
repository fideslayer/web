import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import type { Flow, Run } from "./api";
import { FlowForm } from "./components/FlowForm";
import { RunDetail } from "./components/RunDetail";
import { RunList } from "./components/RunList";

export default function App() {
  const [flows, setFlows] = useState<Flow[]>([]);
  const [runs, setRuns] = useState<Run[]>([]);
  const [selectedRun, setSelectedRun] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [f, r] = await Promise.all([api.listFlows(), api.listRuns()]);
      setFlows(f);
      setRuns(r);
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }, []);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 2000);
    return () => clearInterval(t);
  }, [refresh]);

  return (
    <div className="layout">
      <aside>
        <h1>Flow Check</h1>
        <p className="tag">one flow → one run → one evidence bundle → one review</p>
        {error && <div className="error">{error}</div>}
        <FlowForm
          onCreated={async (flow) => {
            const run = await api.startRun(flow.id);
            setSelectedRun(run.id);
            refresh();
          }}
        />
        <RunList
          flows={flows}
          runs={runs}
          selected={selectedRun}
          onSelect={setSelectedRun}
          onStart={async (flowId) => {
            const run = await api.startRun(flowId);
            setSelectedRun(run.id);
            refresh();
          }}
        />
      </aside>
      <main>
        {selectedRun ? (
          <RunDetail runId={selectedRun} onChanged={refresh} />
        ) : (
          <div className="empty">Define a flow and start a run to see evidence here.</div>
        )}
      </main>
    </div>
  );
}

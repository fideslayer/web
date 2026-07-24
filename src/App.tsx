import { useCallback, useEffect, useState } from "react";
import { api, Evidence, Flow, Run } from "./api";

const runStatusLabel: Record<Run["status"], string> = {
  initializing: "Initializing…",
  running: "Running",
  done: "Done",
  blocked: "Blocked",
  stopped: "Stopped",
  failed: "Failed",
};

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

function FlowForm({ onCreated }: { onCreated: (flow: Flow) => void }) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [goal, setGoal] = useState("");
  const [authHint, setAuthHint] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        try {
          const flow = await api.createFlow({
            name: name || goal.slice(0, 40),
            target_url: url,
            goal,
            auth_hint: authHint || null,
          });
          setName("");
          setUrl("");
          setGoal("");
          setAuthHint("");
          onCreated(flow);
        } catch (err) {
          setError(String(err));
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2>New flow</h2>
      <input placeholder="Name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
      <input
        placeholder="Target URL (preview/staging)"
        value={url}
        required
        onChange={(e) => setUrl(e.target.value)}
      />
      <textarea
        placeholder="Goal in plain language, e.g. “Sign up and reach the dashboard”"
        value={goal}
        required
        rows={3}
        onChange={(e) => setGoal(e.target.value)}
      />
      <input
        placeholder="Auth hint (optional)"
        value={authHint}
        onChange={(e) => setAuthHint(e.target.value)}
      />
      {error && <div className="error">{error}</div>}
      <button disabled={busy} type="submit">
        {busy ? "Starting…" : "Create flow + run agent"}
      </button>
    </form>
  );
}

function RunList({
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
        <button
          key={run.id}
          className={`run-item ${selected === run.id ? "active" : ""}`}
          onClick={() => onSelect(run.id)}
        >
          <span className={`status ${run.status}`}>{runStatusLabel[run.status]}</span>
          <span className="run-name">{flowName(run.flow_id)}</span>
          {run.agent_result && <span className={`decision ${run.agent_result}`}>{run.agent_result}</span>}
          {run.review_decision && <span className={`decision ${run.review_decision}`}>{run.review_decision}</span>}
        </button>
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

function RunDetail({ runId, onChanged }: { runId: string; onChanged: () => void }) {
  const [evidence, setEvidence] = useState<Evidence | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setEvidence(await api.getEvidence(runId));
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }, [runId]);

  useEffect(() => {
    load();
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
  }, [load]);

  if (error) return <div className="error">{error}</div>;
  if (!evidence) return <div className="empty">Loading…</div>;

  const { run, logs, manager } = evidence;
  const snapshot = manager.current ?? manager.last_result?.container ?? null;
  const finalReason = manager.last_result?.final_reason ?? null;

  const decide = async (decision: "pass" | "exception") => {
    try {
      await api.review(run.id, decision, note);
      await load();
      onChanged();
    } catch (e) {
      setError(String(e));
    }
  };

  return (
    <div className="detail">
      <header>
        <span className={`status big ${run.status}`}>{runStatusLabel[run.status]}</span>
        {run.confidence != null && (
          <span className="confidence">
            confidence <strong>{run.confidence.toFixed(2)}</strong>
          </span>
        )}
        {run.agent_result && (
          <span className={`decision ${run.agent_result}`}>agent: {run.agent_result}</span>
        )}
        {run.blocked_bucket && <span className="bucket">{run.blocked_bucket.replaceAll("_", " ")}</span>}
        {finalReason && <span className="bucket">{finalReason}</span>}
        {(run.status === "running" || run.status === "initializing") && (
          <button className="danger" onClick={() => api.stopRun(run.id).then(onChanged)}>
            {run.status === "initializing" ? "Stop startup" : "Stop run"}
          </button>
        )}
      </header>

      {run.status === "initializing" && (
        <p className="startup-hint">Preparing the agent container. The run will begin when the runtime is ready.</p>
      )}

      {run.agent_result && (
        <section>
          <h2>Agent verdict</h2>
          <p>
            The agent reported <span className={`decision ${run.agent_result}`}>{run.agent_result}</span>
            {run.agent_summary && <> — “{run.agent_summary}”</>}
          </p>
        </section>
      )}

      {run.report && (
        <section>
          <h2>Agent report</h2>
          <p className="report">{run.report}</p>
        </section>
      )}

      {snapshot && (
        <section>
          <h2>Container snapshot</h2>
          <p className="report">
            container: {snapshot.name}
            {"\n"}
            image: {snapshot.image}
            {"\n"}
            status: {snapshot.status}
            {snapshot.running ? " (running)" : ""}
            {"\n"}
            command: {snapshot.command_line}
            {"\n"}
            exit code: {snapshot.exit_code ?? "n/a"}
            {"\n"}
            started: {snapshot.started_at}
            {snapshot.finished_at ? `\nfinished: ${snapshot.finished_at}` : ""}
          </p>
        </section>
      )}

      {logs.length > 0 && (
        <section>
          <h2>Logs</h2>
          <p className="report">{logs.join("\n")}</p>
        </section>
      )}

      {run.status !== "running" && (
        <section className="review">
          <h2>Human review</h2>
          {run.review_decision ? (
            <p>
              Marked <span className={`decision ${run.review_decision}`}>{run.review_decision}</span>
              {run.review_note && <> — “{run.review_note}”</>}
              {run.reviewed_at && <> at {run.reviewed_at}</>}
            </p>
          ) : (
            <>
              <textarea
                placeholder="Review note (optional)"
                value={note}
                rows={2}
                onChange={(e) => setNote(e.target.value)}
              />
              <div className="actions">
                <button className="pass" onClick={() => decide("pass")}>
                  Pass
                </button>
                <button className="exception" onClick={() => decide("exception")}>
                  Exception
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}

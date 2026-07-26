import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import type { Evidence } from "../api";
import { runStatusLabel } from "../runStatus";
import { isLangSmithTraceUrl, playwrightViewerHref, RunArtifacts } from "./RunDetailArtifacts";
import { RunRuntimeFailure } from "./RunRuntimeFailure";

export function RunDetail({ runId, onChanged }: { runId: string; onChanged: () => void }) {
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
  const runtimeFailure = manager.last_result?.failure ?? null;
  const playwrightTrace = evidence.artifacts.find((artifact) => artifact.kind === "playwright-trace");
  const playwrightTraceViewerHref = playwrightTrace?.url ? playwrightViewerHref(playwrightTrace.url) : null;
  const langsmithTraceHref = evidence.langsmith?.url && isLangSmithTraceUrl(evidence.langsmith.url) ? evidence.langsmith.url : null;
  const langsmithTracePending = Boolean(evidence.langsmith?.url && !langsmithTraceHref);

  const decide = async (decision: "pass" | "exception") => {
    try {
      await api.review(run.id, decision, note);
      await load();
      onChanged();
    } catch (e) {
      setError(String(e));
    }
  };

  const setArchived = async (archive: boolean) => {
    try {
      await (archive ? api.archiveRun(run.id) : api.unarchiveRun(run.id));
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
        {run.agent_result && <span className={`decision ${run.agent_result}`}>agent: {run.agent_result}</span>}
        {run.blocked_bucket && <span className="bucket">{run.blocked_bucket.replaceAll("_", " ")}</span>}
        {finalReason && <span className="bucket">{finalReason}</span>}
        {(run.status === "running" || run.status === "initializing") && (
          <button className="danger" onClick={() => api.stopRun(run.id).then(onChanged)}>
            {run.status === "initializing" ? "Stop startup" : "Stop run"}
          </button>
        )}
        <button className="secondary" onClick={() => setArchived(!run.archived_at)}>{run.archived_at ? "Restore run" : "Archive run"}</button>
      </header>
      {run.archived_at && <p className="archived-note">Archived at {run.archived_at}</p>}
      {run.status === "initializing" && (
        <p className="startup-hint">Preparing the agent container. The run will begin when the runtime is ready.</p>
      )}
      <RunRuntimeFailure failure={runtimeFailure} />
      {(langsmithTraceHref || langsmithTracePending || playwrightTraceViewerHref) && (
        <section>
          <h2>Run links</h2>
          <div className="quick-links">
            {langsmithTraceHref && (
              <a href={langsmithTraceHref} target="_blank" rel="noreferrer">
                Open LangSmith trace
              </a>
            )}
            {langsmithTracePending && <span className="pending-link">LangSmith trace pending</span>}
            {playwrightTraceViewerHref && (
              <a href={playwrightTraceViewerHref} target="_blank" rel="noreferrer">
                Open Playwright trace
              </a>
            )}
          </div>
        </section>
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
      <RunArtifacts artifacts={evidence.artifacts} missingPlaywrightTraceReason={runtimeFailure?.browser_trace_reason} />
      <RunArtifacts artifacts={evidence.artifacts} missingPlaywrightTraceReason={runtimeFailure?.browser_trace_reason} />
      {evidence.langsmith && (
        <section>
          <h2>LangSmith</h2>
          <p className="report">
            tracing: {evidence.langsmith.enabled ? "enabled" : "disabled"}
            {"\n"}
            project: {evidence.langsmith.project}
            {evidence.langsmith.endpoint ? `\nendpoint: ${evidence.langsmith.endpoint}` : ""}
            {langsmithTraceHref ? (
              <>
                {"\n"}
                <a href={langsmithTraceHref} target="_blank" rel="noreferrer">
                  Open LangSmith trace
                </a>
              </>
            ) : evidence.langsmith.url ? (
              <>\ntrace link pending; refresh after the run posts to LangSmith</>
            ) : null}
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

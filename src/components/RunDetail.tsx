import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import type { Evidence } from "../api";
import { runStatusLabel } from "../runStatus";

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
  const playwrightTrace = evidence.artifacts.find((artifact) => artifact.kind === "playwright-trace");
  const playwrightTraceViewerHref = playwrightTrace?.url ? playwrightViewerHref(playwrightTrace.url) : null;
  const screenshots = evidence.artifacts.filter((artifact) => artifact.kind === "screenshot");
  const otherArtifacts = evidence.artifacts.filter((artifact) => artifact.kind !== "playwright-trace" && artifact.kind !== "screenshot");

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
        {run.agent_result && <span className={`decision ${run.agent_result}`}>agent: {run.agent_result}</span>}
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

      {(evidence.langsmith?.url || playwrightTraceViewerHref) && (
        <section>
          <h2>Run links</h2>
          <div className="quick-links">
            {evidence.langsmith?.url && (
              <a href={evidence.langsmith.url} target="_blank" rel="noreferrer">
                Open LangSmith
              </a>
            )}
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

      {(playwrightTrace || screenshots.length > 0 || otherArtifacts.length > 0) && (
        <section>
          <h2>Artifacts</h2>
          {playwrightTrace && <PlaywrightTraceArtifact artifact={playwrightTrace} />}
          {screenshots.length > 0 && (
            <div className="shots">
              {screenshots.map((artifact) => {
                const href = artifact.url ? artifactHref(artifact.url) : null;
                return href ? (
                  <a key={artifact.path} href={href} target="_blank" rel="noreferrer">
                    <img src={href} alt={artifact.name} />
                    <span>{artifact.name}</span>
                  </a>
                ) : (
                  <span key={artifact.path}>{artifact.path}</span>
                );
              })}
            </div>
          )}
          {otherArtifacts.length > 0 && (
            <ul className="files">
              {otherArtifacts.map((artifact) => (
                <li key={artifact.path}>
                  {artifact.url ? (
                    <a href={artifactHref(artifact.url)} target="_blank" rel="noreferrer">
                      {artifact.name} ({artifact.kind})
                    </a>
                  ) : (
                    <span>{artifact.name} ({artifact.kind})</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {evidence.langsmith && (
        <section>
          <h2>LangSmith</h2>
          <p className="report">
            tracing: {evidence.langsmith.enabled ? "enabled" : "disabled"}
            {"\n"}
            project: {evidence.langsmith.project}
            {evidence.langsmith.endpoint ? `\nendpoint: ${evidence.langsmith.endpoint}` : ""}
            {evidence.langsmith.url ? (
              <>
                {"\n"}
                <a href={evidence.langsmith.url} target="_blank" rel="noreferrer">
                  Open LangSmith
                </a>
              </>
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

function PlaywrightTraceArtifact({ artifact }: { artifact: Evidence["artifacts"][number] }) {
  if (!artifact.url) {
    return <p className="report">Playwright trace: {artifact.path}</p>;
  }

  const href = artifactHref(artifact.url);
  const viewerHref = playwrightViewerHref(artifact.url);

  return (
    <p className="report">
      Playwright trace: {artifact.name}
      {"\n"}
      <a href={viewerHref} target="_blank" rel="noreferrer">
        Open in Playwright trace viewer
      </a>
      {" · "}
      <a href={href} target="_blank" rel="noreferrer">
        Download trace.zip
      </a>
    </p>
  );
}

function artifactHref(url: string) {
  return url.startsWith("/") ? url : `/${url}`;
}

function playwrightViewerHref(url: string) {
  const href = artifactHref(url);
  const absoluteHref = typeof window === "undefined" ? href : new URL(href, window.location.origin).href;
  return `https://trace.playwright.dev/?trace=${encodeURIComponent(absoluteHref)}`;
}

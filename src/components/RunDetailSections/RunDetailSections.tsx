import type { Evidence, Run } from "../../api";

export function RunLinks({
  langsmithTraceHref,
  langsmithTracePending,
  playwrightTraceViewerHref,
}: {
  langsmithTraceHref: string | null | false | undefined;
  langsmithTracePending: boolean;
  playwrightTraceViewerHref: string | null;
}) {
  if (!langsmithTraceHref && !langsmithTracePending && !playwrightTraceViewerHref) return null;

  return (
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
  );
}

export function AgentVerdict({ run }: { run: Run }) {
  if (typeof run.agent_result !== "number") return null;

  return (
    <section>
      <h2>Agent result</h2>
      <p>
        The agent scored <span className="decision agent-score">{run.agent_result.toFixed(2)}</span>
        {run.agent_summary && <> — “{run.agent_summary}”</>}
      </p>
    </section>
  );
}

export function AgentReport({ answers, report }: { answers: unknown | null; report: string | null }) {
  if (!report && !answers) return null;

  return (
    <section>
      <h2>Agent report</h2>
      {report && <p className="report">{report}</p>}
      {Boolean(answers) && <pre className="report report-json">{JSON.stringify(answers, null, 2)}</pre>}
    </section>
  );
}

export function ContainerSnapshot({ snapshot }: { snapshot: Evidence["manager"]["current"] }) {
  if (!snapshot) return null;

  return (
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
  );
}

export function LangSmithSection({
  langsmith,
  langsmithTraceHref,
}: {
  langsmith: Evidence["langsmith"];
  langsmithTraceHref: string | null | false | undefined;
}) {
  if (!langsmith) return null;

  return (
    <section>
      <h2>LangSmith</h2>
      <p className="report">
        tracing: {langsmith.enabled ? "enabled" : "disabled"}
        {"\n"}
        project: {langsmith.project}
        {langsmith.endpoint ? `\nendpoint: ${langsmith.endpoint}` : ""}
        {langsmithTraceHref ? (
          <>
            {"\n"}
            <a href={langsmithTraceHref} target="_blank" rel="noreferrer">
              Open LangSmith trace
            </a>
          </>
        ) : langsmith.url ? (
          <>\ntrace link pending; refresh after the run posts to LangSmith</>
        ) : null}
      </p>
    </section>
  );
}

export function LogsSection({ logs }: { logs: string[] }) {
  if (logs.length === 0) return null;

  return (
    <section>
      <h2>Logs</h2>
      <p className="report">{logs.join("\n")}</p>
    </section>
  );
}

export function EvidenceCaptureSummary({ summary }: { summary: Evidence["artifact_summary"] }) {
  if (summary.length === 0) return null;

  const missingCount = summary.filter((item) => item.status === "missing").length;

  return (
    <section>
      <h2>Evidence capture</h2>
      <p className={missingCount > 0 ? "capture-state missing" : "capture-state ready"}>
        {missingCount > 0
          ? `${missingCount} expected evidence artifact${missingCount === 1 ? " is" : "s are"} missing.`
          : "All expected evidence artifacts are ready."}
      </p>
      <ul className="capture-list">
        {summary.map((item) => (
          <li key={item.kind} className={`capture-item ${item.status}`}>
            <span>
              <strong>{item.label}</strong>
              {item.reason && <small>{item.reason}</small>}
            </span>
            {item.url ? (
              <a href={artifactHref(item.url)} target="_blank" rel="noreferrer">
                Open
              </a>
            ) : (
              <em>{item.status === "ready" ? "Ready" : "Missing"}</em>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function artifactHref(url: string) {
  if (url.startsWith("http://") || url.startsWith("https://")) return url;

  return url.startsWith("/") ? url : `/${url}`;
}

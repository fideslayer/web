import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import type { Flow, Run, Schedule } from "./api";
import { FlowForm } from "./components/FlowForm";
import { RunDetail } from "./components/RunDetail";
import { RunList } from "./components/RunList";
import { SchedulePanel } from "./components/SchedulePanel";

export default function App() {
  const [flows, setFlows] = useState<Flow[]>([]);
  const [runs, setRuns] = useState<Run[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [currentPath, setCurrentPath] = useState(() => globalThis.location.pathname);
  const [showArchivedRuns, setShowArchivedRuns] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selectedRun = runIdFromPath(currentPath);
  const isNewFlowPage = normalizePath(currentPath) === NEW_FLOW_PATH;

  const refresh = useCallback(async () => {
    try {
      const [f, r, s] = await Promise.all([api.listFlows(), api.listRuns(), api.listSchedules()]);
      setFlows(f);
      setRuns(r);
      setSchedules(s);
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

  useEffect(() => {
    const onPopState = () => setCurrentPath(globalThis.location.pathname);
    globalThis.addEventListener("popstate", onPopState);
    return () => {
      globalThis.removeEventListener("popstate", onPopState);
    };
  }, []);

  const navigate = useCallback((path: string) => {
    if (globalThis.location.pathname !== path) {
      globalThis.history.pushState(null, "", path);
    }
    setCurrentPath(path);
  }, []);

  const selectRun = useCallback((runId: string) => {
    navigate(runPath(runId));
  }, [navigate]);

  const openNewFlowPage = useCallback(() => {
    navigate(NEW_FLOW_PATH);
  }, [navigate]);

  return (
    <div className="layout">
      <aside>
        <a
          href="/"
          className="brand-link"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            navigate("/");
          }}
        >
          <h1>Flow Check</h1>
        </a>
        <p className="tag">one flow → one run → one evidence bundle → one review</p>
        {error && <div className="error">{error}</div>}
        <a
          href={NEW_FLOW_PATH}
          className={`new-flow-link ${isNewFlowPage ? "active" : ""}`}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            openNewFlowPage();
          }}
        >
          + New flow
        </a>
        <RunList
          flows={flows}
          runs={runs}
          showArchived={showArchivedRuns}
          selected={selectedRun}
          onSelect={selectRun}
          onShowArchivedChange={setShowArchivedRuns}
          onStart={async (flowId) => {
            const run = await api.startRun(flowId);
            selectRun(run.id);
            refresh();
          }}
        />
        <SchedulePanel flows={flows} schedules={schedules} onChanged={refresh} />
      </aside>
      <main>
        {isNewFlowPage ? (
          <section className="new-flow-page">
            <div className="page-header">
              <p className="eyebrow">Flow setup</p>
              <h2>Define a new agent run</h2>
              <p className="muted">Give the agent a target URL and a plain-language QA goal. We’ll start the first run as soon as the flow is created.</p>
            </div>
            <FlowForm
              onCreated={async (flow) => {
                const run = await api.startRun(flow.id);
                selectRun(run.id);
                refresh();
              }}
            />
          </section>
        ) : selectedRun ? (
          <RunDetail runId={selectedRun} onChanged={refresh} />
        ) : (
          <div className="empty">
            Select a run to inspect its evidence bundle, or <button className="link-button" onClick={openNewFlowPage}>create a new flow</button>.
          </div>
        )}
      </main>
    </div>
  );
}

const NEW_FLOW_PATH = "/flows/new";

function runIdFromPath(path: string) {
  const match = /^\/runs\/(?<runId>[^/]+)\/?$/.exec(path);
  return match?.groups?.runId ? decodeURIComponent(match.groups.runId) : null;
}

function normalizePath(path: string) {
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

function runPath(runId: string) {
  return `/runs/${encodeURIComponent(runId)}`;
}

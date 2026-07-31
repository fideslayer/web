import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import type { Flow, Run, Schedule } from "./api";
import { DogfoodChangeCoverageBoard } from "./components/DogfoodChangeCoverageBoard";
import { DogfoodRunSetupPage } from "./components/DogfoodRunSetupPage";
import { RunDetail } from "./components/RunDetail";
import { RunList } from "./components/RunList";
import { SchedulePanel } from "./components/SchedulePanel";
import { SettingsPage } from "./components/SettingsPage";
import { useThemeMode } from "./theme";

export default function App() {
  const [flows, setFlows] = useState<Flow[]>([]);
  const [runs, setRuns] = useState<Run[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [currentPath, setCurrentPath] = useState(() => globalThis.location.pathname);
  const [showArchivedRuns, setShowArchivedRuns] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { theme, setTheme } = useThemeMode();
  const selectedRun = runIdFromPath(currentPath);
  const normalizedPath = normalizePath(currentPath);
  const isNewFlowPage = normalizedPath === NEW_FLOW_PATH;
  const isSettingsPage = normalizedPath === SETTINGS_PATH;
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
  const startRun = useCallback(async (flowId: string) => {
    const run = await api.startRun(flowId);
    selectRun(run.id);
    refresh();
  }, [refresh, selectRun]);
  return (
    <div className="layout">
      <aside>
        <a href="/" className="brand-link" onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
          event.preventDefault();
          navigate("/");
        }}>
          <h1>Flow Check</h1>
        </a>
        <p className="tag">one flow → one run → one evidence bundle → one review</p>
        {error && <div className="error">{error}</div>}
        <a href={NEW_FLOW_PATH} className={`new-flow-link ${isNewFlowPage ? "active" : ""}`} onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
          event.preventDefault();
          openNewFlowPage();
        }}>
          + New flow
        </a>
        <a href={SETTINGS_PATH} className={`settings-link ${isSettingsPage ? "active" : ""}`} onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
          event.preventDefault();
          navigate(SETTINGS_PATH);
        }}>
          Settings
        </a>
        <RunList
          flows={flows}
          runs={runs}
          showArchived={showArchivedRuns}
          selected={selectedRun}
          onSelect={selectRun}
          onShowArchivedChange={setShowArchivedRuns}
          onStart={startRun}
        />
        <SchedulePanel flows={flows} schedules={schedules} onChanged={refresh} />
      </aside>
      <main>
        {isSettingsPage ? (
          <SettingsPage theme={theme} onThemeChange={setTheme} />
        ) : isNewFlowPage ? (
          <section className="new-flow-page">
            <div className="page-header">
              <p className="eyebrow">Dogfood setup</p>
              <h2>Start a release-confidence run</h2>
              <p className="muted">Capture the change, environment, flow goal, Report questions, and evidence expectations before runtime starts.</p>
            </div>
            <DogfoodRunSetupPage
              onStarted={async (run) => {
                selectRun(run.id);
                refresh();
              }}
            />
          </section>
        ) : selectedRun ? (
          <RunDetail flow={selectedFlow(flows, runs, selectedRun)} runId={selectedRun} onChanged={refresh} />
        ) : (
          <DogfoodChangeCoverageBoard flows={flows} runs={runs} onOpenRun={selectRun} onStartRun={startRun} />
        )}
      </main>
    </div>
  );
}

const NEW_FLOW_PATH = "/flows/new";
const SETTINGS_PATH = "/settings";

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

function selectedFlow(flows: Flow[], runs: Run[], runId: string) {
  const run = runs.find((candidate) => candidate.id === runId);
  return flows.find((flow) => flow.id === run?.flow_id) ?? null;
}

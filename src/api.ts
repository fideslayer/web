import { managerStart, managerStatus, managerStop } from "./managerClient";
import { readFlows, readRuns, writeFlows, writeRuns } from "./storage";
export type { Evidence, Flow, Run } from "./apiTypes";
import type {
  Evidence,
  Flow,
  ManagerAgentReport,
  ManagerContainerSnapshot,
  ManagerReport,
  ManagerStatusResponse,
  Run,
  StoredRun,
} from "./apiTypes";

function nowIso() {
  return new Date().toISOString();
}

function randomId() {
  const cryptoApi = globalThis.crypto as Crypto & { randomUUID?: () => string } | undefined;
  return cryptoApi?.randomUUID?.() ?? `run_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function mapRun(run: StoredRun): Run {
  const { manager_current: _managerCurrent, manager_last_result: _managerLastResult, ...publicRun } = run;
  return publicRun;
}

function sortNewest<T extends { created_at: string }>(items: T[]) {
  return [...items].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

function describeSnapshot(snapshot: ManagerContainerSnapshot) {
  const exit = snapshot.exit_code == null ? "n/a" : String(snapshot.exit_code);
  return [
    `container ${snapshot.name} (${snapshot.image})`,
    `status: ${snapshot.status}${snapshot.running ? " (running)" : ""}`,
    `command: ${snapshot.command_line}`,
    `exit code: ${exit}`,
    snapshot.finished_at ? `finished: ${snapshot.finished_at}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

function describeReport(result: ManagerReport) {
  return [`final reason: ${result.final_reason}`, describeSnapshot(result.container), result.container.logs_tail.join("\n")]
    .filter((value) => value.trim().length > 0)
    .join("\n\n");
}

function inferRunStatus(snapshot?: ManagerContainerSnapshot | null, result?: ManagerReport | null): Run["status"] {
  if (snapshot?.running) return "running";
  if (result?.final_reason === "stopped") return "stopped";
  if (!snapshot && !result) return "initializing";

  const resolved = result?.container ?? snapshot ?? null;
  if (!resolved) return "initializing";
  if (resolved.exit_code === 0) return "done";
  if (resolved.exit_code != null) return "failed";
  return resolved.status === "created" ? "initializing" : "done";
}

function applyAgentReport(status: Run["status"], agentReport: ManagerAgentReport | null): Run["status"] {
  if (!agentReport || status === "running" || status === "initializing") return status;
  return agentReport.status === "pass" ? "done" : "failed";
}

function mergeFromManager(run: StoredRun, status: ManagerStatusResponse): StoredRun {
  const current = status.current;
  const lastResult = current ? null : status.last_result ?? run.manager_last_result ?? null;
  const source = current ?? lastResult?.container ?? null;
  const report = current ? describeSnapshot(current) : lastResult ? describeReport(lastResult) : run.report;
  const agentReport = status.agent_report ?? null;
  const agentResult = agentReport ? (agentReport.status === "pass" ? "pass" : "failed") : run.agent_result;
  const nextStatus = applyAgentReport(inferRunStatus(source, lastResult), agentReport);

  return {
    ...run,
    status: nextStatus,
    agent_result: agentResult,
    agent_summary: agentReport?.summary ?? run.agent_summary,
    report,
    finished_at: nextStatus !== "running" && run.finished_at === null ? nowIso() : run.finished_at,
    manager_current: current,
    manager_last_result: lastResult,
  };
}

async function refreshFromManager() {
  const runs = readRuns();
  if (runs.length === 0) return;

  try {
    const status = await managerStatus();
    const index = runs.findIndex((run) => run.status === "running");
    if (index === -1) return;

    runs[index] = mergeFromManager(runs[index], status);
    writeRuns(runs);
  } catch {
    // Keep serving the browser-local state when the manager is unavailable.
  }
}

export const api = {
  createFlow: (flow: Omit<Flow, "id" | "created_at">) => {
    const createdFlow: Flow = { ...flow, id: randomId(), created_at: nowIso() };
    writeFlows(sortNewest([...readFlows(), createdFlow]));
    return Promise.resolve(createdFlow);
  },

  listFlows: async () => sortNewest(readFlows()),

  startRun: async (flow_id: string) => {
    const flow = readFlows().find((item) => item.id === flow_id);
    if (!flow) throw new Error(`Unknown flow ${flow_id}`);

    const run: StoredRun = newRun(flow_id);
    writeRuns(sortNewest([...readRuns(), run]));

    try {
      const result = await managerStart({
        name: `startup-run-${run.id.slice(0, 8)}`,
        env: { BRIDGE_STARTUP_TASK_JSON: JSON.stringify(startupTask(flow, run)) },
      });
      return mapRun(updateStartedRun(run.id, result.current));
    } catch (error) {
      return mapRun(markRunFailed(run.id, error));
    }
  },

  listRuns: async () => {
    await refreshFromManager();
    return sortNewest(readRuns()).map(mapRun);
  },

  getEvidence: async (runId: string): Promise<Evidence> => {
    await refreshFromManager();
    const run = readRuns().find((item) => item.id === runId);
    if (!run) throw new Error(`Unknown run ${runId}`);

    return {
      run: mapRun(run),
      logs: run.manager_current?.logs_tail ?? run.manager_last_result?.container.logs_tail ?? [],
      manager: { current: run.manager_current ?? null, last_result: run.manager_last_result ?? null },
    };
  },

  stopRun: async (runId: string) => {
    const runs = readRuns();
    const index = runs.findIndex((item) => item.id === runId);
    if (index === -1) throw new Error(`Unknown run ${runId}`);

    try {
      const result = await managerStop({});
      runs[index] = mergeFromManager(runs[index], stoppedStatus(runs[index], result.result));
    } catch (error) {
      runs[index] = { ...runs[index], status: "stopped", report: errorText(error), finished_at: nowIso() };
    }
    writeRuns(runs);
    return { stopping: true };
  },

  review: async (runId: string, decision: "pass" | "exception", note: string) => {
    const runs = readRuns();
    const index = runs.findIndex((item) => item.id === runId);
    if (index === -1) throw new Error(`Unknown run ${runId}`);

    runs[index] = { ...runs[index], review_decision: decision, review_note: note || null, reviewed_at: nowIso() };
    writeRuns(runs);
    return mapRun(runs[index]);
  },
};

function newRun(flow_id: string): StoredRun {
  return {
    id: randomId(),
    flow_id,
    status: "running",
    confidence: null,
    agent_result: null,
    agent_summary: null,
    report: null,
    blocked_bucket: null,
    review_decision: null,
    review_note: null,
    created_at: nowIso(),
    finished_at: null,
    reviewed_at: null,
    manager_current: null,
    manager_last_result: null,
  };
}

function startupTask(flow: Flow, run: Run) {
  return {
    prompt: flow.goal,
    target_url: flow.target_url,
    auth_hint: flow.auth_hint,
    success_hint: flow.success_hint,
    flow_id: flow.id,
    flow_name: flow.name,
    run_id: run.id,
    artifacts_dir: "/artifacts",
  };
}

function updateStartedRun(runId: string, current: ManagerContainerSnapshot): StoredRun {
  const runs = readRuns();
  const index = runs.findIndex((item) => item.id === runId);
  if (index === -1) throw new Error(`Unknown run ${runId}`);

  runs[index] = mergeFromManager(runs[index], { ok: true, current, last_result: null, agent_report: null });
  writeRuns(runs);
  return runs[index];
}

function markRunFailed(runId: string, error: unknown): StoredRun {
  const runs = readRuns();
  const index = runs.findIndex((item) => item.id === runId);
  if (index === -1) throw error;

  runs[index] = { ...runs[index], status: "failed", report: errorText(error), finished_at: nowIso() };
  writeRuns(runs);
  return runs[index];
}

function stoppedStatus(run: StoredRun, result: ManagerReport): ManagerStatusResponse {
  return {
    ok: true,
    current: null,
    last_result: result,
    agent_report: run.agent_result ? { status: run.agent_result, summary: run.agent_summary, reported_at: "" } : null,
  };
}

function errorText(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

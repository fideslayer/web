import createClient from "openapi-fetch";
import type { components, paths } from "./generated/runtime-agent-manager";

export interface Flow {
  id: string;
  name: string;
  target_url: string;
  goal: string;
  auth_hint?: string | null;
  success_hint?: string | null;
  created_at: string;
}

export interface Run {
  id: string;
  flow_id: string;
  status: "initializing" | "running" | "done" | "blocked" | "stopped" | "failed";
  confidence: number | null;
  agent_result: "pass" | "failed" | null;
  agent_summary: string | null;
  report: string | null;
  blocked_bucket: string | null;
  review_decision: "pass" | "exception" | null;
  review_note: string | null;
  created_at: string;
  finished_at: string | null;
  reviewed_at: string | null;
}

type ManagerContainerSnapshot = components["schemas"]["ContainerStateSnapshot"];
type ManagerReport = components["schemas"]["RuntimeReport"];
type ManagerAgentReport = components["schemas"]["AgentReport"];
type ManagerStatusResponse = components["schemas"]["StatusResponse"];
type ManagerStartRequest = components["schemas"]["StartRequest"];
type ManagerStartResponse = components["schemas"]["StartResponse"];
type ManagerStopRequest = components["schemas"]["StopRequest"];
type ManagerStopResponse = components["schemas"]["StopResponse"];

export interface Evidence {
  run: Run;
  logs: string[];
  manager: {
    current: ManagerContainerSnapshot | null;
    last_result: ManagerReport | null;
  };
}

type StoredRun = Run & {
  manager_current?: ManagerContainerSnapshot | null;
  manager_last_result?: ManagerReport | null;
};

const MANAGER_BASE_URL =
  (typeof window !== "undefined" && (window as Window & { __MANAGER_BASE_URL__?: string }).__MANAGER_BASE_URL__) ||
  "/runtime-agent-manager";
const FLOW_STORAGE_KEY = "startup:web:flows";
const RUN_STORAGE_KEY = "startup:web:runs";

const managerClient = createClient<paths>({ baseUrl: MANAGER_BASE_URL });

function nowIso() {
  return new Date().toISOString();
}

function randomId() {
  const cryptoApi = globalThis.crypto as Crypto & { randomUUID?: () => string } | undefined;
  return cryptoApi?.randomUUID?.() ?? `run_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function isBrowser() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJSON<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T) {
  if (!isBrowser()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function readFlows(): Flow[] {
  return readJSON<Flow[]>(FLOW_STORAGE_KEY, []);
}

function writeFlows(flows: Flow[]) {
  writeJSON(FLOW_STORAGE_KEY, flows);
}

function readRuns(): StoredRun[] {
  return readJSON<StoredRun[]>(RUN_STORAGE_KEY, []);
}

function writeRuns(runs: StoredRun[]) {
  writeJSON(RUN_STORAGE_KEY, runs);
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

function managerErrorText(error: unknown) {
  if (!error || typeof error !== "object") return String(error);
  const record = error as Record<string, unknown>;
  if (typeof record.error === "string" && record.error.trim()) return record.error;
  if (typeof record.message === "string" && record.message.trim()) return record.message;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

async function managerStatus(): Promise<ManagerStatusResponse> {
  const { data, error } = await managerClient.GET("/status");
  if (error) throw new Error(managerErrorText(error));
  if (!data) throw new Error("manager status response was empty");
  return data;
}

async function managerStart(body: ManagerStartRequest): Promise<ManagerStartResponse> {
  const { data, error } = await managerClient.POST("/start", { body });
  if (error) throw new Error(managerErrorText(error));
  if (!data) throw new Error("manager start response was empty");
  return data;
}

async function managerStop(body: ManagerStopRequest): Promise<ManagerStopResponse> {
  const { data, error } = await managerClient.POST("/stop", { body });
  if (error) throw new Error(managerErrorText(error));
  if (!data) throw new Error("manager stop response was empty");
  return data;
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
    const createdFlow: Flow = {
      ...flow,
      id: randomId(),
      created_at: nowIso(),
    };

    writeFlows(sortNewest([...readFlows(), createdFlow]));
    return Promise.resolve(createdFlow);
  },

  listFlows: async () => {
    return sortNewest(readFlows());
  },

  startRun: async (flow_id: string) => {
    const flow = readFlows().find((item) => item.id === flow_id);
    if (!flow) {
      throw new Error(`Unknown flow ${flow_id}`);
    }

    const run: StoredRun = {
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

    writeRuns(sortNewest([...readRuns(), run]));

    const startupTask = {
      prompt: flow.goal,
      target_url: flow.target_url,
      auth_hint: flow.auth_hint,
      success_hint: flow.success_hint,
      flow_id: flow.id,
      flow_name: flow.name,
      run_id: run.id,
      artifacts_dir: "/artifacts",
    };

    try {
      const result = await managerStart({
        name: `startup-run-${run.id.slice(0, 8)}`,
        env: {
          BRIDGE_STARTUP_TASK_JSON: JSON.stringify(startupTask),
        },
      });

      const runs = readRuns();
      const index = runs.findIndex((item) => item.id === run.id);
      if (index !== -1) {
        runs[index] = mergeFromManager(runs[index], {
          ok: true,
          current: result.current,
          last_result: null,
          agent_report: null,
        });
        writeRuns(runs);
        return mapRun(runs[index]);
      }
    } catch (error) {
      const runs = readRuns();
      const index = runs.findIndex((item) => item.id === run.id);
      if (index !== -1) {
        runs[index] = {
          ...runs[index],
          status: "failed",
          report: error instanceof Error ? error.message : String(error),
          finished_at: nowIso(),
        };
        writeRuns(runs);
        return mapRun(runs[index]);
      }
      throw error;
    }

    return mapRun(run);
  },

  listRuns: async () => {
    await refreshFromManager();
    return sortNewest(readRuns()).map(mapRun);
  },

  getEvidence: async (runId: string): Promise<Evidence> => {
    await refreshFromManager();
    const run = readRuns().find((item) => item.id === runId);
    if (!run) {
      throw new Error(`Unknown run ${runId}`);
    }

    return {
      run: mapRun(run),
      logs: run.manager_current?.logs_tail ?? run.manager_last_result?.container.logs_tail ?? [],
      manager: {
        current: run.manager_current ?? null,
        last_result: run.manager_last_result ?? null,
      },
    };
  },

  stopRun: async (runId: string) => {
    const runs = readRuns();
    const index = runs.findIndex((item) => item.id === runId);
    if (index === -1) {
      throw new Error(`Unknown run ${runId}`);
    }

    try {
      const result = await managerStop({});
      runs[index] = mergeFromManager(runs[index], {
        ok: true,
        current: null,
        last_result: result.result,
        agent_report: runs[index].agent_result
          ? { status: runs[index].agent_result, summary: runs[index].agent_summary, reported_at: "" }
          : null,
      });
    } catch (error) {
      runs[index] = {
        ...runs[index],
        status: "stopped",
        report: error instanceof Error ? error.message : String(error),
        finished_at: nowIso(),
      };
    }

    writeRuns(runs);
    return { stopping: true };
  },

  review: async (runId: string, decision: "pass" | "exception", note: string) => {
    const runs = readRuns();
    const index = runs.findIndex((item) => item.id === runId);
    if (index === -1) {
      throw new Error(`Unknown run ${runId}`);
    }

    runs[index] = {
      ...runs[index],
      review_decision: decision,
      review_note: note || null,
      reviewed_at: nowIso(),
    };
    writeRuns(runs);

    return mapRun(runs[index]);
  },
};

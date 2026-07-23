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
  status: "running" | "done" | "blocked" | "stopped" | "failed";
  confidence: number | null;
  report: string | null;
  blocked_bucket: string | null;
  review_decision: "pass" | "exception" | null;
  review_note: string | null;
  created_at: string;
  finished_at: string | null;
  reviewed_at: string | null;
}

export interface ManagerContainerSnapshot {
  container_id: string;
  name: string;
  image: string;
  started_at: string;
  running: boolean;
  status: string;
  exit_code: number | null;
  finished_at: string | null;
  command_line: string;
  logs_tail: string[];
  inspect: unknown;
}

export interface ManagerReport {
  container: ManagerContainerSnapshot;
  final_reason: string;
}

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

type ManagerStatusResponse = {
  ok: boolean;
  current: ManagerContainerSnapshot | null;
  last_result: ManagerReport | null;
};

type ManagerStartResponse = {
  ok: boolean;
  current: ManagerContainerSnapshot;
};

type ManagerStopResponse = {
  ok: boolean;
  result: ManagerReport;
};

type ManagerResultResponse = {
  ok: boolean;
  result: ManagerReport | null;
};

const MANAGER_BASE_URL =
  (typeof window !== "undefined" && (window as Window & { __MANAGER_BASE_URL__?: string }).__MANAGER_BASE_URL__) ||
  "/runtime-agent-manager";
const FLOW_STORAGE_KEY = "startup:web:flows";
const RUN_STORAGE_KEY = "startup:web:runs";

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

function isRunStatus(value: unknown): value is Run["status"] {
  return value === "running" || value === "done" || value === "blocked" || value === "stopped" || value === "failed";
}

function isReviewDecision(value: unknown): value is NonNullable<Run["review_decision"]> {
  return value === "pass" || value === "exception";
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
  const resolved = result?.container ?? snapshot ?? null;
  if (!resolved) return "done";
  if (resolved.exit_code === 0) return "done";
  if (resolved.exit_code != null) return "failed";
  return resolved.status === "created" ? "blocked" : "done";
}

function mergeFromManager(run: StoredRun, status: ManagerStatusResponse): StoredRun {
  const current = status.current ?? run.manager_current ?? null;
  const lastResult = status.last_result ?? run.manager_last_result ?? null;
  const source = current ?? lastResult?.container ?? null;
  const report = current ? describeSnapshot(current) : lastResult ? describeReport(lastResult) : run.report;
  const nextStatus = inferRunStatus(source, lastResult);

  return {
    ...run,
    status: nextStatus,
    confidence: run.confidence,
    report,
    blocked_bucket: run.blocked_bucket,
    review_decision: run.review_decision,
    review_note: run.review_note,
    finished_at: nextStatus !== "running" && run.finished_at === null ? nowIso() : run.finished_at,
    manager_current: current,
    manager_last_result: lastResult,
  };
}

async function managerRequest<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${MANAGER_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload.error ?? `HTTP ${res.status}`);
  }

  return payload as T;
}

async function refreshFromManager() {
  const runs = readRuns();
  if (runs.length === 0) return;

  try {
    const status = await fetch(`${MANAGER_BASE_URL}/status`).then(async (res) => {
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error ?? `HTTP ${res.status}`);
      return payload as ManagerStatusResponse;
    });

    const activeIndex = runs.findIndex((run) => run.status === "running");
    const targetIndex = activeIndex !== -1 ? activeIndex : runs.length - 1;
    if (targetIndex < 0) return;

    runs[targetIndex] = mergeFromManager(runs[targetIndex], status);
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

    try {
      const result = await managerRequest<ManagerStartResponse>("/start", {
        image: undefined,
        name: `startup-run-${run.id.slice(0, 8)}`,
        env: {},
      });

      const runs = readRuns();
      const index = runs.findIndex((item) => item.id === run.id);
      if (index !== -1) {
        runs[index] = mergeFromManager(runs[index], {
          ok: true,
          current: result.current,
          last_result: null,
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
  getEvidence: async (runId: string) => {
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
      const result = await managerRequest<ManagerStopResponse>("/stop", {});
      runs[index] = mergeFromManager(runs[index], {
        ok: true,
        current: null,
        last_result: result.result,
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

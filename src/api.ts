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

export interface Evidence {
  run: Run;
  files: string[];
  screenshots: string[];
}

type StoredRun = Run & {
  bridge_request?: BridgeEnvelope | null;
  bridge_response?: unknown;
  bridge_runtime?: BridgeRuntimeSnapshot | null;
  files?: string[];
  screenshots?: string[];
};

type BridgeEnvelope = {
  id?: string;
  method?: string;
  params?: unknown;
};

type BridgeRuntimeSnapshot = {
  pid: number | null;
  started_at: string;
  command_line: string;
  alive: boolean;
  last_request: unknown;
  last_response: unknown;
  stderr_tail: string[];
};

type BridgeResult = {
  ok: boolean;
  request: BridgeEnvelope;
  response: unknown;
  runtime: BridgeRuntimeSnapshot;
};

const BRIDGE_BASE_URL =
  (typeof window !== "undefined" && (window as Window & { __BRIDGE_BASE_URL__?: string }).__BRIDGE_BASE_URL__) ||
  "/bridge";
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
  const { bridge_request: _bridgeRequest, bridge_response: _bridgeResponse, bridge_runtime: _bridgeRuntime, files: _files, screenshots: _screenshots, ...publicRun } = run;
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

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function extractText(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return null;

  const record = value as Record<string, unknown>;
  for (const key of ["report", "summary", "message", "error", "details"]) {
    const candidate = record[key];
    if (typeof candidate === "string" && candidate.trim().length > 0) {
      return candidate;
    }
  }

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function mergeFromBridge(run: StoredRun, payload: unknown): StoredRun {
  const envelope = payload as BridgeResult | null;
  const response = envelope?.response;
  const runtime = envelope?.runtime;
  const responseRecord = response && typeof response === "object" ? (response as Record<string, unknown>) : null;

  const statusFromResponse = responseRecord ? responseRecord.status : undefined;
  const status = isRunStatus(statusFromResponse)
    ? statusFromResponse
    : runtime?.alive === false
      ? "done"
      : run.status;

  return {
    ...run,
    status,
    confidence:
      responseRecord && typeof responseRecord.confidence === "number"
        ? responseRecord.confidence
        : run.confidence,
    report:
      extractText(response) ??
      extractText(runtime?.last_response) ??
      run.report,
    blocked_bucket:
      responseRecord && typeof responseRecord.blocked_bucket === "string"
        ? responseRecord.blocked_bucket
        : run.blocked_bucket,
    review_decision:
      responseRecord && isReviewDecision(responseRecord.review_decision)
        ? responseRecord.review_decision
        : run.review_decision,
    review_note:
      responseRecord && typeof responseRecord.review_note === "string"
        ? responseRecord.review_note
        : run.review_note,
    finished_at:
      status !== "running" && run.finished_at === null ? nowIso() : run.finished_at,
    bridge_request: envelope?.request ?? run.bridge_request ?? null,
    bridge_response: response ?? run.bridge_response,
    bridge_runtime: runtime ?? run.bridge_runtime ?? null,
    files:
      responseRecord && isStringArray(responseRecord.files)
        ? responseRecord.files
        : run.files ?? [],
    screenshots:
      responseRecord && isStringArray(responseRecord.screenshots)
        ? responseRecord.screenshots
        : run.screenshots ?? [],
  };
}

async function bridgeRequest<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BRIDGE_BASE_URL}${path}`, {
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

async function syncRunsFromBridge() {
  const runs = readRuns();
  const trackedRuns = runs.filter((run) => run.status === "running" && run.bridge_request?.id);
  if (trackedRuns.length === 0) return;

  try {
    const status = await bridgeRequest<{ ok: boolean; runtime: BridgeRuntimeSnapshot }>("/status");
    const request = status.runtime.last_request as BridgeEnvelope | null;
    if (!request?.id) return;

    const index = runs.findIndex((run) => run.bridge_request?.id === request.id);
    if (index === -1) return;

    runs[index] = mergeFromBridge(runs[index], status);
    writeRuns(runs);
  } catch {
    // The bridge service is optional while we are running in one-container mode.
    // If it is not reachable, keep serving the locally stored run state.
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
      files: [],
      screenshots: [],
    };

    writeRuns(sortNewest([...readRuns(), run]));

    try {
      const result = await bridgeRequest<BridgeResult>("/start", {
        flow,
        flow_id,
        run_id: run.id,
      });

      const runs = readRuns();
      const index = runs.findIndex((item) => item.id === run.id);
      if (index !== -1) {
        runs[index] = mergeFromBridge(runs[index], result);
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
    await syncRunsFromBridge();
    return sortNewest(readRuns()).map(mapRun);
  },
  getEvidence: async (runId: string) => {
    await syncRunsFromBridge();
    const run = readRuns().find((item) => item.id === runId);
    if (!run) {
      throw new Error(`Unknown run ${runId}`);
    }

    return {
      run: mapRun(run),
      files: run.files ?? [],
      screenshots: run.screenshots ?? [],
    };
  },
  stopRun: async (runId: string) => {
    const runs = readRuns();
    const index = runs.findIndex((item) => item.id === runId);
    if (index === -1) {
      throw new Error(`Unknown run ${runId}`);
    }

    try {
      await bridgeRequest<{ ok: boolean }>("/stop", { run_id: runId });
    } catch {
      // Keep the local state update below even if the bridge is unavailable.
    }

    runs[index] = {
      ...runs[index],
      status: "stopped",
      finished_at: nowIso(),
    };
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

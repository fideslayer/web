import type { Flow, StoredRun } from "./apiTypes";

const FLOW_STORAGE_KEY = "startup:web:flows";
const RUN_STORAGE_KEY = "startup:web:runs";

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

export function readFlows(): Flow[] {
  return readJSON<Flow[]>(FLOW_STORAGE_KEY, []);
}

export function writeFlows(flows: Flow[]) {
  writeJSON(FLOW_STORAGE_KEY, flows);
}

export function readRuns(): StoredRun[] {
  return readJSON<StoredRun[]>(RUN_STORAGE_KEY, []);
}

export function writeRuns(runs: StoredRun[]) {
  writeJSON(RUN_STORAGE_KEY, runs);
}

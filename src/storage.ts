import type { Flow, StoredRun } from "./apiTypes";
import { LOCAL_STORAGE_KEYS } from "./localStorageKeys";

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
  return readJSON<Flow[]>(LOCAL_STORAGE_KEYS.flows, []);
}

export function writeFlows(flows: Flow[]) {
  writeJSON(LOCAL_STORAGE_KEYS.flows, flows);
}

export function readRuns(): StoredRun[] {
  return readJSON<StoredRun[]>(LOCAL_STORAGE_KEYS.runs, []);
}

export function writeRuns(runs: StoredRun[]) {
  writeJSON(LOCAL_STORAGE_KEYS.runs, runs);
}

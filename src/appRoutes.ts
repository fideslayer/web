import type { Flow, Run } from "./api";

export const NEW_FLOW_PATH = "/flows/new";
export const SCHEDULES_PATH = "/schedules";
export const SETTINGS_PATH = "/settings";

export function runIdFromPath(path: string) {
  const match = /^\/runs\/(?<runId>[^/]+)\/?$/.exec(path);
  return match?.groups?.runId ? decodeURIComponent(match.groups.runId) : null;
}

export function normalizePath(path: string) {
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

export function runPath(runId: string) {
  return `/runs/${encodeURIComponent(runId)}`;
}

export function selectedFlow(flows: Flow[], runs: Run[], runId: string) {
  const run = runs.find((candidate) => candidate.id === runId);
  return flows.find((flow) => flow.id === run?.flow_id) ?? null;
}

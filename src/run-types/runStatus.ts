import type { Run } from "../api";

export const runStatusLabel: Record<Run["status"], string> = {
  ready: "Ready to run",
  initializing: "Initializing…",
  running: "Running",
  done: "Done",
  blocked: "Blocked",
  stopped: "Stopped",
  failed: "Failed",
};

/** The run ended without a finished report. */
export function endedEarly(status: Run["status"]) {
  return status === "failed" || status === "blocked" || status === "stopped";
}

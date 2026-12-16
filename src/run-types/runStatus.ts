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

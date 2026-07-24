import type { Run } from "./api";

export const runStatusLabel: Record<Run["status"], string> = {
  initializing: "Initializing…",
  running: "Running",
  done: "Done",
  blocked: "Blocked",
  stopped: "Stopped",
  failed: "Failed",
};

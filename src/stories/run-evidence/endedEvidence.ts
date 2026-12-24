import type { Evidence } from "../../apiTypes";
import { runningEvidence } from "./runningEvidence";

export const failedEvidence: Evidence = {
  ...runningEvidence,
  run: { ...runningEvidence.run, status: "failed" as const },
  run_progress: runningEvidence.run_progress.map((phase) => {
    if (phase.phase === "collecting_evidence")
      return { ...phase, state: "blocked" as const };
    if (phase.phase === "report_ready")
      return {
        ...phase,
        state: "complete" as const,
        label: "Failed",
        detail: "Run failed before a full report was captured.",
      };
    return phase;
  }),
};

export const doneWithoutEvidence: Evidence = {
  ...runningEvidence,
  run: { ...runningEvidence.run, status: "done" as const },
  run_progress: runningEvidence.run_progress.map((phase) => {
    if (phase.phase === "collecting_evidence")
      return { ...phase, state: "active" as const };
    if (phase.phase === "report_ready")
      return {
        ...phase,
        state: "complete" as const,
        label: "Report ready",
        detail: "Report and confidence are ready for human Go/No-Go review.",
      };
    return phase;
  }),
};

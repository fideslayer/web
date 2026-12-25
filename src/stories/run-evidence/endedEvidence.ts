import type { Evidence, RunProgressItem } from "../../apiTypes";
import { runningEvidence } from "./runningEvidence";

type Phase = RunProgressItem["phase"];

// What the registry sends for a run that ended. Phases that are not named are complete.
function endedEvidence(
  status: Evidence["run"]["status"],
  phases: Partial<Record<Phase, Partial<RunProgressItem>>>,
): Evidence {
  return {
    ...runningEvidence,
    run: { ...runningEvidence.run, status },
    run_progress: runningEvidence.run_progress.map((item) => ({
      ...item,
      ...phases[item.phase],
    })),
  };
}

const reportReady = {
  state: "complete",
  label: "Report ready",
  detail: "Report and confidence are ready for human Go/No-Go review.",
} as const;

export const doneEvidence = endedEvidence("done", {
  report_ready: reportReady,
});

export const doneWithoutEvidence = endedEvidence("done", {
  collecting_evidence: { state: "pending" },
  report_ready: reportReady,
});

export const failedEvidence = endedEvidence("failed", {
  collecting_evidence: { state: "blocked" },
  report_ready: {
    state: "blocked",
    label: "Failed",
    detail: "Runtime failed before a complete Report was produced.",
  },
});

export const blockedEvidence = endedEvidence("blocked", {
  report_ready: {
    state: "blocked",
    label: "Blocked",
    detail: "Run found a release blocker that needs review.",
  },
});

export const stoppedEvidence = endedEvidence("stopped", {
  starting_agent: { state: "blocked", proof: null },
  running_checks: { state: "pending", proof: null },
  collecting_evidence: { state: "pending" },
  report_ready: {
    state: "blocked",
    label: "Stopped",
    detail: "Run was stopped before completion.",
  },
});

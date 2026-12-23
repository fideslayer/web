import type { RunProgressItem } from "../../apiTypes";

export const readyRunProgress: RunProgressItem[] = [
  progress(
    "queued",
    "Queued",
    "Run created from the selected Flow.",
    "complete",
    "2026-07-26T09:15:00Z",
  ),
  progress(
    "starting_agent",
    "Starting agent",
    "Runtime manager is preparing the agent container.",
    "complete",
    "exited",
  ),
  progress(
    "running_checks",
    "Running checks",
    "Agent is executing the Flow goal against the site URL.",
    "complete",
    "Navigating to preview login",
  ),
  progress(
    "collecting_evidence",
    "Collecting evidence",
    "Screenshots, traces, logs, and Report answers are being gathered.",
    "complete",
    "3/3 required evidence items ready",
  ),
  progress(
    "report_ready",
    "Report ready",
    "Report and confidence are ready for human review.",
    "complete",
    "The login flow reached the dashboard and loaded account data.",
  ),
];

export const runningRunProgress: RunProgressItem[] = [
  progress(
    "queued",
    "Queued",
    "Run created from the selected Flow.",
    "complete",
    "2026-07-26T09:10:00Z",
  ),
  progress(
    "starting_agent",
    "Starting agent",
    "Runtime manager is preparing the agent container.",
    "complete",
    "running",
  ),
  progress(
    "running_checks",
    "Running checks",
    "Agent is executing the Flow goal against the site URL.",
    "complete",
    "Opening checkout preview",
  ),
  progress(
    "collecting_evidence",
    "Collecting evidence",
    "Screenshots, traces, logs, and Report answers are being gathered.",
    "complete",
    "0/1 required evidence items ready",
  ),
  progress(
    "report_ready",
    "Report pending",
    "Waiting for Report and confidence.",
    "active",
    null,
  ),
];

export function progress(
  phase: RunProgressItem["phase"],
  label: string,
  detail: string,
  state: RunProgressItem["state"],
  proof: string | null,
): RunProgressItem {
  return { phase, label, detail, state, proof };
}

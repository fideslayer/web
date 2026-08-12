import type { Flow, Run } from "../../api";
import type { ReportResultState } from "./reportResult";

export function reportStatusCopy(state: ReportResultState) {
  switch (state) {
    case "ready_for_decision":
      return "Ready for decision";
    case "blocked_before_report":
      return "Blocked before Report";
    case "evidence_incomplete":
      return "Evidence incomplete";
    case "needs_investigation":
      return "Investigate before validation clears";
    case "needs_retry":
      return "Needs retry";
    case "released_or_accepted":
      return "Accepted by reviewer";
    case "blocked_release":
      return "Blocked validation";
  }
}

export function reportContext(flow: Flow | null, run: Run) {
  const template = runReportTemplate(flow);
  return {
    change: template?.change ?? fallbackRunChange(run),
    environment:
      template?.environment ??
      run.environment_key ??
      flow?.site_url ??
      "Unknown environment",
    goal: flow?.goal ?? "Unknown run goal",
  };
}

function runReportTemplate(flow: Flow | null) {
  const template = flow?.report_template;
  if (!template || template.mode !== "run_run") return null;
  const change =
    typeof template.change === "string" && template.change.trim()
      ? template.change
      : null;
  const environment =
    typeof template.environment === "string" && template.environment.trim()
      ? template.environment
      : null;
  if (!change && !environment) return null;
  return { change, environment };
}

function fallbackRunChange(run: Run) {
  return run.trigger === "scheduled"
    ? `Scheduled run${run.scheduled_for ? ` for ${run.scheduled_for}` : ""}`
    : "Manual validation run";
}

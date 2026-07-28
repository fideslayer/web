import type { Flow, Run } from "../../api";

export type CoverageState = "needs_run" | "running" | "ready_for_decision" | "blocked" | "stale" | "accepted";
type CoverageAction = "start" | "retry" | "open_result" | "none";

export interface ChangeCoverageRow {
  flow: Flow;
  latestRun: Run | null;
  state: CoverageState;
  action: CoverageAction;
  reason: string;
}

export function deriveCoverageRows(flows: Flow[], runs: Run[]): ChangeCoverageRow[] {
  return flows.map((flow) => {
    const latestRun = latestRunForFlow(flow, runs);
    const state = deriveChangeCoverageState(flow, latestRun);
    return {
      flow,
      latestRun,
      state,
      action: deriveCoveragePrimaryAction(state),
      reason: coverageReason(flow, latestRun, state),
    };
  });
}

export function coverageCounts(rows: ChangeCoverageRow[]) {
  return rows.reduce<Record<CoverageState, number>>(
    (counts, row) => ({ ...counts, [row.state]: counts[row.state] + 1 }),
    { accepted: 0, blocked: 0, needs_run: 0, ready_for_decision: 0, running: 0, stale: 0 },
  );
}

function deriveChangeCoverageState(flow: Flow, run: Run | null): CoverageState {
  if (!flow.target_url.trim() || !flow.goal.trim()) return "blocked";
  if (!run) return "needs_run";
  if (run.status === "initializing" || run.status === "running") return "running";
  if (run.review_decision === "pass" || run.review_decision === "exception") return "accepted";
  if (run.status === "blocked" || run.status === "failed" || !run.report) return "blocked";
  if (Date.parse(run.created_at) < Date.parse(flow.created_at)) return "stale";
  return "ready_for_decision";
}

function deriveCoveragePrimaryAction(state: CoverageState): CoverageAction {
  if (state === "needs_run") return "start";
  if (state === "blocked" || state === "stale") return "retry";
  if (state === "ready_for_decision" || state === "accepted" || state === "running") return "open_result";
  return "none";
}

function latestRunForFlow(flow: Flow, runs: Run[]) {
  return runs
    .filter((run) => run.flow_id === flow.id)
    .sort((left, right) => Date.parse(right.created_at) - Date.parse(left.created_at))[0] ?? null;
}

function coverageReason(flow: Flow, run: Run | null, state: CoverageState) {
  if (!flow.target_url.trim()) return "Missing integrated environment URL.";
  if (!flow.goal.trim()) return "Missing dogfood flow goal.";
  if (!run) return "No dogfood run covers this change yet.";
  if (state === "running") return "Latest dogfood run is still active.";
  if (state === "accepted") return `Human decision recorded: ${run.review_decision}.`;
  if (state === "stale") return "Latest Report predates the current change context.";
  if (state === "blocked") return run.blocked_bucket?.split("_").join(" ") ?? "Latest run lacks trustworthy Report evidence.";
  return "Latest Report is ready for human review.";
}

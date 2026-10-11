import type { Flow, Run } from "../../api";
import type { TranslationKey } from "../../i18n";

export type CoverageState =
  | "needs_run"
  | "running"
  | "ready_for_decision"
  | "blocked"
  | "stale"
  | "accepted";
export const COVERAGE_STATES: CoverageState[] = [
  "needs_run",
  "running",
  "ready_for_decision",
  "blocked",
  "stale",
  "accepted",
];
export type CoverageStateFilter = "all" | CoverageState;
type CoverageAction = "start" | "retry" | "open_result" | "none";

export interface ChangeCoverageRow {
  flow: Flow;
  latestRun: Run | null;
  state: CoverageState;
  action: CoverageAction;
  reason: TranslationMessage;
}

interface TranslationMessage {
  key: TranslationKey;
  variables?: Record<string, string>;
}

export function deriveCoverageRows(
  flows: Flow[],
  runs: Run[],
): ChangeCoverageRow[] {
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
    {
      accepted: 0,
      blocked: 0,
      needs_run: 0,
      ready_for_decision: 0,
      running: 0,
      stale: 0,
    },
  );
}

export function filterCoverageRows(
  rows: ChangeCoverageRow[],
  state: CoverageStateFilter,
) {
  if (state === "all") return rows;
  return rows.filter((row) => row.state === state);
}

export function isCoverageStateFilter(
  value: string | null,
): value is CoverageStateFilter {
  return value === "all" || COVERAGE_STATES.some((state) => state === value);
}

function deriveChangeCoverageState(flow: Flow, run: Run | null): CoverageState {
  if (!flow.instructions.trim()) return "blocked";
  if (!run) return "needs_run";
  if (run.status === "initializing" || run.status === "running")
    return "running";
  if (run.review_decision === "pass" || run.review_decision === "exception")
    return "accepted";
  if (run.status === "blocked" || run.status === "failed" || !run.report)
    return "blocked";
  if (Date.parse(run.created_at) < Date.parse(flow.created_at)) return "stale";
  return "ready_for_decision";
}

function deriveCoveragePrimaryAction(state: CoverageState): CoverageAction {
  if (state === "needs_run") return "start";
  if (state === "blocked" || state === "stale") return "retry";
  if (
    state === "ready_for_decision" ||
    state === "accepted" ||
    state === "running"
  )
    return "open_result";
  return "none";
}

function latestRunForFlow(flow: Flow, runs: Run[]) {
  return (
    runs
      .filter((run) => run.flow_id === flow.id)
      .sort(
        (left, right) =>
          Date.parse(right.created_at) - Date.parse(left.created_at),
      )[0] ?? null
  );
}

function coverageReason(
  flow: Flow,
  run: Run | null,
  state: CoverageState,
): TranslationMessage {
  if (!flow.instructions.trim())
    return { key: "ui.coverage.reasonMissingGoal" };
  if (!run) return { key: "ui.coverage.reasonNoRun" };
  if (state === "running") return { key: "ui.coverage.reasonRunning" };
  if (state === "accepted")
    return {
      key: "ui.coverage.reasonAccepted",
      variables: { decision: run.review_decision ?? "" },
    };
  if (state === "stale") return { key: "ui.coverage.reasonStale" };
  if (state === "blocked" && !run.blocked_bucket)
    return { key: "ui.coverage.reasonBlocked" };
  if (state === "blocked")
    return {
      key: "ui.coverage.reasonBlocked",
      variables: { decision: run.blocked_bucket?.split("_").join(" ") ?? "" },
    };
  return { key: "ui.coverage.reasonReady" };
}

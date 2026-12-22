import { describe, expect, it } from "vitest";
import type { Flow, Run } from "../../../../../../api";
import { filterSystemRuns } from "./runHistory";
import { DEFAULT_SYSTEM_RUN_HISTORY_FILTERS } from "../filters/historyFilterState";

function makeRun({
  created_at,
  environment_key,
  flow_id,
  id,
  review_decision,
  status,
}: Pick<
  Run,
  | "created_at"
  | "environment_key"
  | "flow_id"
  | "id"
  | "review_decision"
  | "status"
>): Run {
  return {
    agent_result: 0.5,
    agent_summary: null,
    archived_at: null,
    blocked_bucket: null,
    confidence: null,
    created_at,
    execution_target: null,
    environment_key,
    finished_at: null,
    flow_id,
    id,
    report: null,
    report_answers: null,
    review_decision,
    review_note: null,
    reviewed_at: null,
    status,
  };
}

const runs: Run[] = [
  makeRun({
    created_at: "2026-08-18T10:00:00Z",
    environment_key: "staging",
    flow_id: "checkout",
    id: "run-checkout-ready",
    review_decision: null,
    status: "ready",
  }),
  makeRun({
    created_at: "2026-08-19T10:00:00Z",
    environment_key: "production",
    flow_id: "login",
    id: "run-login-done",
    review_decision: "pass",
    status: "done",
  }),
];

const flows: Flow[] = [
  {
    created_at: "2026-08-18T09:00:00Z",
    id: "checkout",
    name: "Checkout coverage",
    report_ids: [],
    instructions: "Validate checkout",
    system_id: "payments",
  },
  {
    created_at: "2026-08-19T09:00:00Z",
    id: "login",
    name: "Login regression coverage",
    report_ids: [],
    instructions: "Validate login",
    system_id: "payments",
  },
];

describe("filterSystemRuns", () => {
  it("includes Runs created within an inclusive UTC calendar-date range", () => {
    expect(
      filterSystemRuns(runs, {
        ...DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
        createdAfter: "2026-08-19",
        createdBefore: "2026-08-19",
      }),
    ).toEqual([runs[1]]);
  });

  it("filters a System's runs by Environment, Flow, and status before sorting newest first", () => {
    expect(
      filterSystemRuns(runs, {
        ...DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
        environmentKey: "production",
        flowId: "login",
        status: "done",
      }),
    ).toEqual([runs[1]]);
  });

  it("matches a run ID and can sort oldest first", () => {
    expect(
      filterSystemRuns(runs, {
        ...DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
        query: "checkout-ready",
        sort: "oldest",
      }),
    ).toEqual([runs[0]]);
  });

  it("matches the user-visible Flow name as well as the persistent Run ID", () => {
    expect(
      filterSystemRuns(
        runs,
        {
          ...DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
          query: "regression",
        },
        flows,
      ),
    ).toEqual([runs[1]]);
  });

  it("filters reviewed and unreviewed Runs by the final human decision", () => {
    expect(
      filterSystemRuns(runs, {
        ...DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
        reviewDecision: "pass",
      }),
    ).toEqual([runs[1]]);

    expect(
      filterSystemRuns(runs, {
        ...DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
        reviewDecision: "unreviewed",
      }),
    ).toEqual([runs[0]]);
  });
});

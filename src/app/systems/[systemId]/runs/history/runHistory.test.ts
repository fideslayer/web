import { describe, expect, it } from "vitest";
import type { Run } from "../../../../../api";
import { filterSystemRuns } from "./runHistory";

const runs: Run[] = [
  {
    agent_result: 0.5,
    agent_summary: null,
    archived_at: null,
    blocked_bucket: null,
    confidence: null,
    created_at: "2026-08-18T10:00:00Z",
    execution_target: null,
    finished_at: null,
    flow_id: "checkout",
    id: "run-checkout-ready",
    report: null,
    report_answers: null,
    review_decision: null,
    review_note: null,
    reviewed_at: null,
    status: "ready",
  },
  {
    agent_result: 0.9,
    agent_summary: null,
    archived_at: null,
    blocked_bucket: null,
    confidence: null,
    created_at: "2026-08-19T10:00:00Z",
    execution_target: null,
    finished_at: null,
    flow_id: "login",
    id: "run-login-done",
    report: null,
    report_answers: null,
    review_decision: "pass",
    review_note: null,
    reviewed_at: null,
    status: "done",
  },
];

describe("filterSystemRuns", () => {
  it("filters a System's runs by Flow and status before sorting newest first", () => {
    expect(
      filterSystemRuns(runs, {
        flowId: "login",
        query: "",
        sort: "newest",
        status: "done",
      }),
    ).toEqual([runs[1]]);
  });

  it("matches a run ID and can sort oldest first", () => {
    expect(
      filterSystemRuns(runs, {
        flowId: "all",
        query: "checkout-ready",
        sort: "oldest",
        status: "all",
      }),
    ).toEqual([runs[0]]);
  });
});

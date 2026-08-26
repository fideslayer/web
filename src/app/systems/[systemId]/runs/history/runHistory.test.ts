import { describe, expect, it } from "vitest";
import type { Run } from "../../../../../api";
import {
  filterSystemRuns,
  parseSystemRunHistoryFilters,
  serializeSystemRunHistoryFilters,
} from "./runHistory";

const runs: Run[] = [
  {
    agent_result: 0.5,
    agent_summary: null,
    archived_at: null,
    blocked_bucket: null,
    confidence: null,
    created_at: "2026-08-18T10:00:00Z",
    execution_target: null,
    environment_key: "staging",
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
    environment_key: "production",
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
  it("filters a System's runs by Environment, Flow, and status before sorting newest first", () => {
    expect(
      filterSystemRuns(runs, {
        environmentKey: "production",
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
        environmentKey: "all",
        flowId: "all",
        query: "checkout-ready",
        sort: "oldest",
        status: "all",
      }),
    ).toEqual([runs[0]]);
  });
});

describe("System Run History filter search parameters", () => {
  it("reads only supported filters and falls back safely for invalid values", () => {
    expect(
      parseSystemRunHistoryFilters(
        new URLSearchParams(
          "environment=production&flow=login&query=checkout&status=done&sort=oldest&unexpected=value",
        ),
      ),
    ).toEqual({
      environmentKey: "production",
      flowId: "login",
      query: "checkout",
      sort: "oldest",
      status: "done",
    });

    expect(
      parseSystemRunHistoryFilters(
        new URLSearchParams("status=unknown&sort=sideways"),
      ),
    ).toEqual({
      environmentKey: "all",
      flowId: "all",
      query: "",
      sort: "newest",
      status: "all",
    });
  });

  it("omits defaults to keep shareable history links focused", () => {
    expect(
      serializeSystemRunHistoryFilters({
        environmentKey: "production",
        flowId: "login",
        query: "checkout",
        sort: "oldest",
        status: "done",
      }).toString(),
    ).toBe(
      "environment=production&flow=login&query=checkout&status=done&sort=oldest",
    );

    expect(
      serializeSystemRunHistoryFilters({
        environmentKey: "all",
        flowId: "all",
        query: "",
        sort: "newest",
        status: "all",
      }).toString(),
    ).toBe("");
  });
});

import { describe, expect, it } from "vitest";
import type { Run } from "../../../../../api";
import { filterSystemRuns } from "./runHistory";
import {
  DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
  parseSystemRunHistoryFilters,
  serializeSystemRunHistoryFilters,
} from "./historyFilterState";

function makeRun({
  created_at,
  environment_key,
  flow_id,
  id,
  status,
}: Pick<
  Run,
  "created_at" | "environment_key" | "flow_id" | "id" | "status"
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
    review_decision: null,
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
    status: "ready",
  }),
  makeRun({
    created_at: "2026-08-19T10:00:00Z",
    environment_key: "production",
    flow_id: "login",
    id: "run-login-done",
    status: "done",
  }),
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
});

describe("System Run History filter search parameters", () => {
  it("reads only supported filters and falls back safely for invalid values", () => {
    expect(
      parseSystemRunHistoryFilters(
        new URLSearchParams(
          "created_after=2026-08-18&created_before=2026-08-19&environment=production&flow=login&query=checkout&status=done&sort=oldest&unexpected=value",
        ),
      ),
    ).toEqual({
      createdAfter: "2026-08-18",
      createdBefore: "2026-08-19",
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
      createdAfter: "",
      createdBefore: "",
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
        createdAfter: "2026-08-18",
        createdBefore: "2026-08-19",
        environmentKey: "production",
        flowId: "login",
        query: "checkout",
        sort: "oldest",
        status: "done",
      }).toString(),
    ).toBe(
      "created_after=2026-08-18&created_before=2026-08-19&environment=production&flow=login&query=checkout&status=done&sort=oldest",
    );

    expect(
      serializeSystemRunHistoryFilters(
        DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
      ).toString(),
    ).toBe("");
  });
});

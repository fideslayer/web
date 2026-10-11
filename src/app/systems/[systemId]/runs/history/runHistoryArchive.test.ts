import { describe, expect, it } from "vitest";
import type { Run } from "../../../../../api";
import {
  DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
  hasActiveSystemRunHistoryFilters,
  parseSystemRunHistoryFilters,
  serializeSystemRunHistoryFilters,
} from "./historyFilterState";
import { filterSystemRuns } from "./runHistory";
import { buildRunHistoryCsv } from "./runHistoryExport";

const current: Run = {
  id: "current-run",
  flow_id: "checkout",
  status: "done",
  archived_at: null,
  created_at: "2026-10-01T10:00:00Z",
  agent_result: null,
  agent_summary: null,
  blocked_bucket: null,
  confidence: null,
  environment_key: "staging",
  execution_target: null,
  finished_at: null,
  report: null,
  report_answers: null,
  review_decision: null,
  review_note: null,
  reviewed_at: null,
};
const archived: Run = {
  ...current,
  id: "archived-run",
  status: "failed",
  archived_at: "2026-10-02T10:00:00Z",
  created_at: "2026-10-02T09:00:00Z",
};
const runs = [current, archived];

describe("Run History archive views", () => {
  it("preserves all evidence in the default view without mutating input", () => {
    expect(filterSystemRuns(runs, DEFAULT_SYSTEM_RUN_HISTORY_FILTERS)).toEqual([
      archived,
      current,
    ]);
    expect(runs).toEqual([current, archived]);
  });

  it.each(["unarchived", "archived"] as const)(
    "filters %s evidence before export and preserves shareable filters",
    (archive) => {
      const filters = { ...DEFAULT_SYSTEM_RUN_HISTORY_FILTERS, archive };
      const result = filterSystemRuns(runs, filters);
      const expected = archive === "archived" ? archived : current;
      expect(result).toEqual([expected]);
      expect(buildRunHistoryCsv(result, [])).toContain(expected.id);
      expect(buildRunHistoryCsv(result, [])).not.toContain(
        archive === "archived" ? current.id : archived.id,
      );
      expect(
        parseSystemRunHistoryFilters(serializeSystemRunHistoryFilters(filters)),
      ).toEqual(filters);
      expect(hasActiveSystemRunHistoryFilters(filters)).toBe(true);
    },
  );

  it("combines archive, attention, search, date, environment, and review filters", () => {
    const filters = {
      ...DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
      archive: "archived" as const,
      attentionOnly: true,
      query: "archived-run",
      createdAfter: "2026-10-02",
      environmentKey: "staging",
      reviewDecision: "unreviewed" as const,
      status: "failed" as const,
      flowId: "checkout",
    };
    expect(filterSystemRuns(runs, filters)).toEqual([archived]);
    expect(
      filterSystemRuns(runs, { ...filters, archive: "unarchived" }),
    ).toEqual([]);
    expect(filterSystemRuns([], filters)).toEqual([]);
  });

  it("keeps older links compatible and rejects unknown archive values independently", () => {
    for (const archive of ["", "archive=invalid&", "archive=&"]) {
      expect(
        parseSystemRunHistoryFilters(
          new URLSearchParams(`${archive}status=failed`),
        ),
      ).toEqual({
        ...DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
        status: "failed",
      });
    }
    expect(
      serializeSystemRunHistoryFilters(DEFAULT_SYSTEM_RUN_HISTORY_FILTERS).has(
        "archive",
      ),
    ).toBe(false);
    expect(
      hasActiveSystemRunHistoryFilters(DEFAULT_SYSTEM_RUN_HISTORY_FILTERS),
    ).toBe(false);
  });
});

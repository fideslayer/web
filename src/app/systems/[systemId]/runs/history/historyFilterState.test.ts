import { describe, expect, it } from "vitest";
import {
  DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
  parseSystemRunHistoryFilters,
  serializeSystemRunHistoryFilters,
} from "./historyFilterState";
import { hasInvalidSystemRunHistoryDateRange } from "./runHistoryDateRange";

describe("System Run History filter search parameters", () => {
  it("reads only supported filters and falls back safely for invalid values", () => {
    expect(
      parseSystemRunHistoryFilters(
        new URLSearchParams(
          "attention=1&created_after=2026-08-18&created_before=2026-08-19&environment=production&flow=login&page=2&query=checkout&review=pass&status=done&sort=oldest&unexpected=value",
        ),
      ),
    ).toEqual({
      archive: "all",
      attentionOnly: true,
      createdAfter: "2026-08-18",
      createdBefore: "2026-08-19",
      environmentKey: "production",
      flowId: "login",
      page: 2,
      query: "checkout",
      reviewDecision: "pass",
      sort: "oldest",
      status: "done",
    });

    expect(
      parseSystemRunHistoryFilters(
        new URLSearchParams("status=unknown&sort=sideways"),
      ),
    ).toEqual(DEFAULT_SYSTEM_RUN_HISTORY_FILTERS);
  });

  it("omits defaults to keep shareable history links focused", () => {
    expect(
      serializeSystemRunHistoryFilters({
        archive: "all",
        attentionOnly: true,
        createdAfter: "2026-08-18",
        createdBefore: "2026-08-19",
        environmentKey: "production",
        flowId: "login",
        page: 2,
        query: "checkout",
        reviewDecision: "pass",
        sort: "oldest",
        status: "done",
      }).toString(),
    ).toBe(
      "attention=1&created_after=2026-08-18&created_before=2026-08-19&environment=production&flow=login&page=2&query=checkout&review=pass&status=done&sort=oldest",
    );

    expect(
      serializeSystemRunHistoryFilters(
        DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
      ).toString(),
    ).toBe("");
  });

  it("rejects an end date before the selected start date", () => {
    expect(
      hasInvalidSystemRunHistoryDateRange("2026-08-20", "2026-08-19"),
    ).toBe(true);
    expect(
      hasInvalidSystemRunHistoryDateRange("2026-08-19", "2026-08-19"),
    ).toBe(false);
    expect(hasInvalidSystemRunHistoryDateRange("2026-08-19", "")).toBe(false);
  });
});

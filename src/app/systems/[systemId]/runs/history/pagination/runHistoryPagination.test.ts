import { describe, expect, it } from "vitest";
import {
  normalizeRunHistoryPage,
  paginateRunHistory,
  runHistoryPageCount,
} from "./runHistoryPagination";

describe("System Run history pagination", () => {
  it("uses ten Runs per page and preserves their filtered order", () => {
    const runs = Array.from({ length: 21 }, (_, index) => `run-${index + 1}`);

    expect(runHistoryPageCount(runs.length)).toBe(3);
    expect(paginateRunHistory(runs, 2)).toEqual(runs.slice(10, 20));
  });

  it("keeps a stale page query usable after filtering reduces the result set", () => {
    expect(normalizeRunHistoryPage(3, 1)).toBe(1);
    expect(paginateRunHistory(["run-1"], 3)).toEqual(["run-1"]);
  });
});

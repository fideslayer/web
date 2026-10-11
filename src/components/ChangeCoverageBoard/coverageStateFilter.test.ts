import { describe, expect, it } from "vitest";
import { flows } from "../../stories/sampleData";
import {
  deriveCoverageRows,
  filterCoverageRows,
  isCoverageStateFilter,
} from "./changeCoverage";

const rows = deriveCoverageRows(
  [
    { ...flows[0], instructions: "Check checkout" },
    { ...flows[0], id: "blocked-one", instructions: "" },
    { ...flows[0], id: "blocked-two", instructions: "" },
  ],
  [],
);

describe("coverage state filtering", () => {
  it("keeps every coverage row for the all-states filter", () => {
    expect(filterCoverageRows(rows, "all")).toBe(rows);
  });

  it("returns only rows in the selected coverage state", () => {
    expect(filterCoverageRows(rows, "blocked")).toEqual([rows[1], rows[2]]);
  });

  it("accepts only supported coverage-state selections", () => {
    expect(isCoverageStateFilter("all")).toBe(true);
    expect(isCoverageStateFilter("ready_for_decision")).toBe(true);
    expect(isCoverageStateFilter("unexpected")).toBe(false);
    expect(isCoverageStateFilter(null)).toBe(false);
  });
});

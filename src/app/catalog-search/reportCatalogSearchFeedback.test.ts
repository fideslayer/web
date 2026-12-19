import { describe, expect, it } from "vitest";
import { reportCatalogSearchFeedback } from "./reportCatalogSearchFeedback";

describe("report catalog search feedback", () => {
  it("shows a clear action only for a matching active search", () => {
    expect(
      reportCatalogSearchFeedback({
        filteredCount: 1,
        query: "checkout",
        totalCount: 2,
      }),
    ).toMatchObject({
      hasActiveQuery: true,
      hasMatches: true,
      showClearSearchAction: true,
      showControls: true,
    });
  });

  it("retains the empty-search recovery without duplicating its clear action", () => {
    expect(
      reportCatalogSearchFeedback({
        filteredCount: 0,
        query: "missing",
        totalCount: 2,
      }),
    ).toMatchObject({
      hasActiveQuery: true,
      hasMatches: false,
      showClearSearchAction: false,
      showControls: true,
    });
    expect(
      reportCatalogSearchFeedback({
        filteredCount: 2,
        query: " ",
        totalCount: 2,
      }),
    ).toMatchObject({
      hasActiveQuery: false,
      hasMatches: true,
      showClearSearchAction: false,
      showControls: true,
    });
  });

  it("hides search feedback when the catalogue is empty", () => {
    expect(
      reportCatalogSearchFeedback({
        filteredCount: 0,
        query: "",
        totalCount: 0,
      }).showControls,
    ).toBe(false);
  });
});

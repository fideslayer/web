import { describe, expect, it } from "vitest";
import { selectedReportIdFromSearch } from "./flowCreationSearch";

describe("selectedReportIdFromSearch", () => {
  it("accepts one non-empty report ID", () => {
    expect(
      selectedReportIdFromSearch(new URLSearchParams("report=report-checkout")),
    ).toBe("report-checkout");
  });

  it("ignores empty and oversized report IDs", () => {
    expect(
      selectedReportIdFromSearch(new URLSearchParams("report=%20%20")),
    ).toBe(undefined);
    expect(
      selectedReportIdFromSearch(
        new URLSearchParams(`report=${"x".repeat(129)}`),
      ),
    ).toBe(undefined);
  });
});

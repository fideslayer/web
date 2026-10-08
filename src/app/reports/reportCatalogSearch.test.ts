import { describe, expect, it } from "vitest";
import type { SystemReport } from "../../apiTypes";
import {
  filterWorkspaceReports,
  reportCatalogSearchFromSearchParameters,
  serializeReportCatalogSearch,
} from "./reportCatalogSearch";

const reports: SystemReport[] = [
  {
    created_at: "2026-08-25T09:00:00Z",
    description: "Covers checkout evidence and customer payment confirmation.",
    id: "checkout",
    name: "Checkout validation",
    template: { blocks: [{ id: "evidence", type: "evidence" }] },
    updated_at: "2026-08-25T09:00:00Z",
    system_id: "system-a",
  },
  {
    created_at: "2026-08-25T09:00:00Z",
    description: null,
    id: "accessibility",
    name: "Accessibility review",
    template: { blocks: [] },
    updated_at: "2026-08-25T09:00:00Z",
    system_id: "system-a",
  },
];

describe("workspace report catalog filters", () => {
  it("composes name and description search with template readiness", () => {
    expect(
      filterWorkspaceReports(reports, { query: "payment", template: "all" }),
    ).toEqual([reports[0]]);
    expect(
      filterWorkspaceReports(reports, {
        query: "ACCESSIBILITY",
        template: "all",
      }),
    ).toEqual([reports[1]]);
    expect(
      filterWorkspaceReports(reports, { query: "", template: "configured" }),
    ).toEqual([reports[0]]);
    expect(
      filterWorkspaceReports(reports, { query: "", template: "missing" }),
    ).toEqual([reports[1]]);
    expect(
      filterWorkspaceReports(reports, {
        query: "checkout",
        template: "missing",
      }),
    ).toEqual([]);
  });

  it("accepts bounded, validated URL state and omits default filters", () => {
    expect(
      reportCatalogSearchFromSearchParameters(
        new URLSearchParams("query=%20checkout%20&template=configured"),
      ),
    ).toEqual({ query: "checkout", template: "configured" });
    expect(
      reportCatalogSearchFromSearchParameters(
        new URLSearchParams(`query=${"x".repeat(201)}`),
      ),
    ).toEqual({ query: "", template: "all" });
    expect(
      reportCatalogSearchFromSearchParameters(
        new URLSearchParams("template=invalid"),
      ),
    ).toEqual({ query: "", template: "all" });
    expect(
      serializeReportCatalogSearch({
        query: " checkout ",
        template: "configured",
      }).toString(),
    ).toBe("query=checkout&template=configured");
    expect(
      serializeReportCatalogSearch({ query: " ", template: "all" }).toString(),
    ).toBe("");
  });
});

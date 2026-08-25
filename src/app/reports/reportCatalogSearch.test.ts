import { describe, expect, it } from "vitest";
import type { WorkspaceReport } from "../../apiTypes";
import {
  filterWorkspaceReports,
  reportCatalogSearchFromSearchParameters,
  serializeReportCatalogSearch,
} from "./reportCatalogSearch";

const reports: WorkspaceReport[] = [
  {
    created_at: "2026-08-25T09:00:00Z",
    description: "Covers checkout evidence and customer payment confirmation.",
    id: "checkout",
    name: "Checkout validation",
    template: {},
    updated_at: "2026-08-25T09:00:00Z",
    workspace_id: "workspace-a",
  },
  {
    created_at: "2026-08-25T09:00:00Z",
    description: null,
    id: "accessibility",
    name: "Accessibility review",
    template: {},
    updated_at: "2026-08-25T09:00:00Z",
    workspace_id: "workspace-a",
  },
];

describe("workspace report catalog search", () => {
  it("matches report names and descriptions without changing saved report order", () => {
    expect(filterWorkspaceReports(reports, "payment")).toEqual([reports[0]]);
    expect(filterWorkspaceReports(reports, "ACCESSIBILITY")).toEqual([
      reports[1],
    ]);
    expect(filterWorkspaceReports(reports, "")).toEqual(reports);
  });

  it("accepts bounded URL state and omits an empty search from shareable links", () => {
    expect(
      reportCatalogSearchFromSearchParameters(
        new URLSearchParams("query=%20checkout%20"),
      ),
    ).toBe("checkout");
    expect(
      reportCatalogSearchFromSearchParameters(
        new URLSearchParams(`query=${"x".repeat(201)}`),
      ),
    ).toBe("");
    expect(serializeReportCatalogSearch(" checkout ").toString()).toBe(
      "query=checkout",
    );
    expect(serializeReportCatalogSearch(" ").toString()).toBe("");
  });
});

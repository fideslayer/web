import { describe, expect, it } from "vitest";
import type { SystemReport } from "../../../../../apiTypes";
import {
  activeUnusedReportsFilterFromSearchParameters,
  filterUnusedSystemReports,
  filterSystemReports,
  reportCatalogSearchFromSearchParameters,
  serializeReportCatalogSearch,
  unusedReportsFilterFromSearchParameters,
} from "./reportCatalogSearch";

const reports: SystemReport[] = [
  {
    created_at: "2026-08-26T00:00:00Z",
    description: "Covers checkout evidence and customer payment confirmation.",
    id: "checkout",
    name: "Checkout validation",
    system_id: "storefront",
    template: {},
    updated_at: "2026-08-26T00:00:00Z",
  },
  {
    created_at: "2026-08-26T00:00:00Z",
    description: null,
    id: "accessibility",
    name: "Accessibility review",
    system_id: "storefront",
    template: {},
    updated_at: "2026-08-26T00:00:00Z",
  },
];

describe("System Report catalog search", () => {
  it("matches Report names and descriptions without changing saved Report order", () => {
    expect(filterSystemReports(reports, "payment")).toEqual([reports[0]]);
    expect(filterSystemReports(reports, "ACCESSIBILITY")).toEqual([reports[1]]);
    expect(filterSystemReports(reports, "")).toEqual(reports);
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
    expect(serializeReportCatalogSearch("checkout", true).toString()).toBe(
      "query=checkout&usage=unused",
    );
    expect(serializeReportCatalogSearch(" ").toString()).toBe("");
  });

  it("filters Reports unused by a Flow and validates the shareable usage filter", () => {
    const flows = [
      {
        created_at: "2026-08-26T00:00:00Z",
        id: "checkout-flow",
        instructions: "Check checkout evidence.",
        name: "Checkout flow",
        report_ids: ["checkout"],
        system_id: "storefront",
      },
    ];

    expect(filterUnusedSystemReports(reports, flows)).toEqual([reports[1]]);
    expect(
      unusedReportsFilterFromSearchParameters(
        new URLSearchParams("usage=unused"),
      ),
    ).toBe(true);
    expect(
      unusedReportsFilterFromSearchParameters(new URLSearchParams("usage=all")),
    ).toBe(false);
    expect(
      activeUnusedReportsFilterFromSearchParameters(
        new URLSearchParams("usage=unused"),
        false,
      ),
    ).toBe(false);
  });
});

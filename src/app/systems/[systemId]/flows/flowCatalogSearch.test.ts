import { describe, expect, it } from "vitest";
import type { Flow } from "../../../../apiTypes";
import {
  filterSystemFlows,
  flowCatalogSearchFromSearchParameters,
  serializeFlowCatalogSearch,
} from "./flowCatalogSearch";

const flows: Flow[] = [
  {
    id: "checkout",
    name: "Checkout smoke test",
    instructions: "Confirm payment and order confirmation evidence.",
    system_id: "storefront",
    report_ids: [],
    created_at: "2026-08-26T00:00:00Z",
  },
  {
    id: "accessibility",
    name: "Accessibility review",
    instructions: "Review keyboard and screen-reader evidence.",
    system_id: "storefront",
    report_ids: [],
    created_at: "2026-08-26T00:00:00Z",
  },
];

describe("System Flow catalog search", () => {
  it("matches Flow names and instructions without changing saved Flow order", () => {
    expect(filterSystemFlows(flows, "payment")).toEqual([flows[0]]);
    expect(filterSystemFlows(flows, "ACCESSIBILITY")).toEqual([flows[1]]);
    expect(filterSystemFlows(flows, "")).toEqual(flows);
  });

  it("accepts bounded URL state and omits an empty search from shareable links", () => {
    expect(
      flowCatalogSearchFromSearchParameters(
        new URLSearchParams("query=%20checkout%20"),
      ),
    ).toBe("checkout");
    expect(
      flowCatalogSearchFromSearchParameters(
        new URLSearchParams(`query=${"x".repeat(201)}`),
      ),
    ).toBe("");
    expect(serializeFlowCatalogSearch(" checkout ").toString()).toBe(
      "query=checkout",
    );
    expect(serializeFlowCatalogSearch(" ").toString()).toBe("");
  });
});

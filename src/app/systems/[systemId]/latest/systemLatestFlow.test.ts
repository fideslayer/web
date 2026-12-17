import { describe, expect, it } from "vitest";
import type { Flow } from "../../../../api";
import { latestSystemFlow } from "./systemLatestFlow";

const flows: Flow[] = [
  {
    id: "older-storefront",
    name: "Storefront baseline",
    system_id: "storefront",
    instructions: "Check storefront",
    report_ids: [],
    created_at: "2026-08-20T10:00:00Z",
  },
  {
    id: "newer-storefront",
    name: "Storefront release",
    system_id: "storefront",
    instructions: "Check storefront release",
    report_ids: [],
    created_at: "2026-08-22T10:00:00Z",
  },
  {
    id: "payments-flow",
    name: "Payments",
    system_id: "payments",
    instructions: "Check payments",
    report_ids: [],
    created_at: "2026-08-23T10:00:00Z",
  },
];

describe("latestSystemFlow", () => {
  it("returns the newest Flow belonging to the selected System", () => {
    expect(latestSystemFlow(flows, "storefront")?.id).toBe("newer-storefront");
  });

  it("returns no summary when the System has no configured Flows", () => {
    expect(latestSystemFlow(flows, "inventory")).toBeUndefined();
  });
});

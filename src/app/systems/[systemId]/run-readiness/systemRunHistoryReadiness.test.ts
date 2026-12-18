import { describe, expect, it } from "vitest";
import { systemRunHistoryCount } from "./systemRunHistoryReadiness";

describe("systemRunHistoryCount", () => {
  it("counts only Runs started from Flows in the current System", () => {
    expect(
      systemRunHistoryCount(
        [
          { id: "checkout", system_id: "storefront" },
          { id: "search", system_id: "storefront" },
          { id: "admin", system_id: "backoffice" },
        ],
        [{ flow_id: "checkout" }, { flow_id: "search" }, { flow_id: "admin" }],
        "storefront",
      ),
    ).toBe(2);
  });

  it("returns no history when the System has no matching Flow Runs", () => {
    expect(
      systemRunHistoryCount(
        [{ id: "checkout", system_id: "storefront" }],
        [{ flow_id: "admin" }],
        "storefront",
      ),
    ).toBe(0);
  });
});

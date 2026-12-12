import { describe, expect, it } from "vitest";
import { flowCreationReturnPath } from "./flowCreationNavigation";

describe("flowCreationReturnPath", () => {
  it("returns to the workspace-scoped System Flow catalog", () => {
    expect(
      flowCreationReturnPath(
        [{ id: "workspace-id", name: "Release Engineering" }],
        "workspace-id",
        undefined,
        "checkout",
      ),
    ).toBe("/workspace/release-engineering/systems/checkout/flows");
  });

  it("falls back to the direct System catalog when the route workspace is unavailable", () => {
    expect(
      flowCreationReturnPath([], "missing-workspace", undefined, "checkout"),
    ).toBe("/systems/checkout/flows");
  });

  it("keeps the workspace-name System Flow catalog after creating a Flow", () => {
    expect(
      flowCreationReturnPath([], undefined, "release-engineering", "checkout"),
    ).toBe("/workspace/release-engineering/systems/checkout/flows");
  });

  it("keeps a bare named Workspace URL after creating a Flow", () => {
    expect(
      flowCreationReturnPath(
        [],
        undefined,
        "release engineering",
        "checkout/payments",
        true,
      ),
    ).toBe("/release%20engineering/systems/checkout%2Fpayments/flows");
  });
});

import { describe, expect, it } from "vitest";
import { flowCreationReturnPath } from "./flowCreationNavigation";

describe("flowCreationReturnPath", () => {
  it("returns to the workspace-scoped System Flow catalog", () => {
    expect(
      flowCreationReturnPath(
        [{ id: "workspace-id", name: "Release Engineering" }],
        "workspace-id",
        "checkout",
      ),
    ).toBe("/workspace/release-engineering/systems/checkout/flows");
  });

  it("falls back to the direct System catalog when the route workspace is unavailable", () => {
    expect(flowCreationReturnPath([], "missing-workspace", "checkout")).toBe(
      "/systems/checkout/flows",
    );
  });
});

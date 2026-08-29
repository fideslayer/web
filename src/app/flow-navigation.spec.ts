import { describe, expect, it } from "vitest";
import {
  flowEditorReturnPath,
  systemFlowPath,
  systemFlowReturnPath,
} from "./flow-navigation";

describe("System Flow navigation", () => {
  it("opens a Workspace-scoped Flow with an encoded catalog return location", () => {
    expect(
      systemFlowPath(
        "development",
        "flow-demo",
        "/workspace/development/systems/demo-system/flows?query=checkout",
      ),
    ).toBe(
      "/development/flows/flow-demo?returnTo=%2Fworkspace%2Fdevelopment%2Fsystems%2Fdemo-system%2Fflows%3Fquery%3Dcheckout",
    );
  });

  it("only accepts a System Flow catalog as a return location", () => {
    const fallback = "/workspace/development/systems/demo-system/flows";

    expect(
      systemFlowReturnPath(
        "/workspace/development/systems/demo-system/flows?query=checkout",
        fallback,
      ),
    ).toBe("/workspace/development/systems/demo-system/flows?query=checkout");
    expect(systemFlowReturnPath("https://example.test", fallback)).toBe(
      fallback,
    );
  });

  it("falls back to the Flow System catalog when the editor return location is invalid", () => {
    expect(
      flowEditorReturnPath(
        "development",
        "demo-system",
        "https://example.test",
      ),
    ).toBe("/workspace/development/systems/demo-system/flows");
  });
});

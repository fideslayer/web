import { describe, expect, it } from "vitest";
import {
  flowEditorReturnPath,
  namedWorkspaceSystemFlowCreationPath,
  newSystemFlowPath,
  systemFlowPath,
  systemFlowReturnPath,
  workspaceSystemFlowPath,
} from "../navigation-paths/flow-navigation";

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

  it("keeps UUID Workspace and System context while opening a Flow", () => {
    expect(
      workspaceSystemFlowPath(
        "workspace/north",
        "system/payments",
        "flow/checkout",
        "/workspaces/workspace%2Fnorth/systems/system%2Fpayments/flows?query=checkout",
      ),
    ).toBe(
      "/workspaces/workspace%2Fnorth/systems/system%2Fpayments/flows/flow%2Fcheckout?returnTo=%2Fworkspaces%2Fworkspace%252Fnorth%2Fsystems%2Fsystem%252Fpayments%2Fflows%3Fquery%3Dcheckout",
    );
  });

  it("preserves a named Workspace while starting Flow creation", () => {
    expect(
      newSystemFlowPath("acme & co", "workspace-id", "system/payments"),
    ).toBe("/workspace/acme%20%26%20co/systems/system%2Fpayments/flow/new");
    expect(
      newSystemFlowPath(undefined, "workspace/id", "system/payments"),
    ).toBe("/workspaces/workspace%2Fid/systems/system%2Fpayments/flow/new");
    expect(newSystemFlowPath(undefined, null, "system/payments")).toBeNull();
  });

  it("keeps the named Workspace and selected Report when starting Flow creation", () => {
    expect(
      namedWorkspaceSystemFlowCreationPath(
        "acme & co",
        "system/payments",
        "report/release",
      ),
    ).toBe(
      "/acme%20%26%20co/systems/system%2Fpayments/flow/new?report=report%2Frelease",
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
    expect(
      systemFlowReturnPath(
        "/development/systems/demo-system/flows?query=checkout",
        fallback,
      ),
    ).toBe("/development/systems/demo-system/flows?query=checkout");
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

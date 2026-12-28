import { describe, expect, it } from "vitest";
import { isWorkspaceSelectionPath } from "../authenticated-shell/WorkspaceUrlSynchronizer";

describe("WorkspaceUrlSynchronizer", () => {
  it("keeps the root workspace chooser addressable", () => {
    expect(isWorkspaceSelectionPath("/")).toBe(true);
  });

  it("only treats the root route as the workspace chooser", () => {
    expect(isWorkspaceSelectionPath("/development")).toBe(false);
    expect(isWorkspaceSelectionPath("/systems/demo-system")).toBe(false);
    expect(isWorkspaceSelectionPath("/development/reports")).toBe(false);
  });
});

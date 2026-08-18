import { describe, expect, it } from "vitest";
import { parseWorkspaceTransferFile } from "./workspaceTransfer";

describe("workspace transfer", () => {
  it("leaves JSON schema validation to the Registry", () => {
    expect(parseWorkspaceTransferFile({ version: 2, systems: [] })).toEqual({
      version: 2,
      systems: [],
    });
  });

  it("rejects non-object JSON before sending it to the Registry", () => {
    expect(() => parseWorkspaceTransferFile([])).toThrow(
      "Choose a JSON workspace export.",
    );
  });
});

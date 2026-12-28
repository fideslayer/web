import { describe, expect, it } from "vitest";
import { runCreationHandoffPath } from "./run-creation-handoff";

describe("runCreationHandoffPath", () => {
  it("opens the Run that was just created when one Flow is selected", () => {
    expect(runCreationHandoffPath([{ id: "run/ready" }])).toBe(
      "/runs/run%2Fready",
    );
  });

  it("keeps a configured Flow's System and Workspace scope for one Run", () => {
    expect(
      runCreationHandoffPath([{ id: "run/ready" }], {
        systemId: "system/checkouts",
        workspaceName: "acme & co",
      }),
    ).toBe(
      "/workspace/acme%20%26%20co/systems/system%2Fcheckouts/runs/run%2Fready",
    );
  });

  it("keeps the release review handoff for a batch of newly created Runs", () => {
    expect(runCreationHandoffPath([{ id: "run-one" }, { id: "run-two" }])).toBe(
      "/release-review",
    );
  });
});

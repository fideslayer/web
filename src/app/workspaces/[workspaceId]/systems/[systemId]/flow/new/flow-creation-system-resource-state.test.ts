import { describe, expect, it } from "vitest";

import { flowCreationSystemResourceState } from "./flow-creation-system-resource-state";

describe("flowCreationSystemResourceState", () => {
  it("keeps flow creation unavailable while its System is loading", () => {
    expect(
      flowCreationSystemResourceState({
        hasSystem: false,
        isError: false,
        isPending: true,
      }),
    ).toBe("loading");
  });

  it("distinguishes an unavailable System from one that no longer exists", () => {
    expect(
      flowCreationSystemResourceState({
        hasSystem: false,
        isError: true,
        isPending: false,
      }),
    ).toBe("unavailable");
    expect(
      flowCreationSystemResourceState({
        hasSystem: false,
        isError: false,
        isPending: false,
      }),
    ).toBe("missing");
  });

  it("allows the Flow form only after the selected System loads", () => {
    expect(
      flowCreationSystemResourceState({
        hasSystem: true,
        isError: false,
        isPending: false,
      }),
    ).toBe("ready");
  });
});

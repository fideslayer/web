import { describe, expect, it } from "vitest";
import {
  systemRunsResourceState,
  unavailableSystemRunsResources,
} from "./system-runs-resource-state";

describe("systemRunsResourceState", () => {
  it("waits for Flow and Run data before rendering the System Run board", () => {
    expect(
      systemRunsResourceState({
        flows: { isError: false, isPending: true },
        runs: { isError: false, isPending: false },
      }),
    ).toBe("loading");
  });

  it("keeps unavailable prerequisites recoverable while the other loads", () => {
    expect(
      systemRunsResourceState({
        flows: { isError: true, isPending: false },
        runs: { isError: false, isPending: true },
      }),
    ).toBe("unavailable");
  });

  it("identifies only the failed prerequisite", () => {
    expect(
      unavailableSystemRunsResources({
        flows: { isError: true, isPending: false },
        runs: { isError: false, isPending: false },
      }),
    ).toEqual(["flows"]);
    expect(
      unavailableSystemRunsResources({
        flows: { isError: false, isPending: false },
        runs: { isError: true, isPending: false },
      }),
    ).toEqual(["runs"]);
  });

  it("lists every unavailable prerequisite and becomes ready after recovery", () => {
    expect(
      unavailableSystemRunsResources({
        flows: { isError: true, isPending: false },
        runs: { isError: true, isPending: false },
      }),
    ).toEqual(["flows", "runs"]);
    expect(
      systemRunsResourceState({
        flows: { isError: false, isPending: false },
        runs: { isError: false, isPending: false },
      }),
    ).toBe("ready");
  });
});

import { describe, expect, it } from "vitest";
import {
  systemRunHistoryResourceState,
  unavailableSystemRunHistoryResources,
} from "./system-run-history-resource-state";

describe("systemRunHistoryResourceState", () => {
  it("waits for Flow and Run data before rendering history controls", () => {
    expect(
      systemRunHistoryResourceState({
        flows: { isError: false, isPending: true },
        runs: { isError: false, isPending: false },
      }),
    ).toBe("loading");
  });

  it("keeps a failed prerequisite recoverable while the other loads", () => {
    expect(
      systemRunHistoryResourceState({
        flows: { isError: true, isPending: false },
        runs: { isError: false, isPending: true },
      }),
    ).toBe("unavailable");
  });

  it("identifies every unavailable prerequisite", () => {
    expect(
      unavailableSystemRunHistoryResources({
        flows: { isError: true, isPending: false },
        runs: { isError: true, isPending: false },
      }),
    ).toEqual(["flows", "runs"]);
  });

  it("becomes ready after both prerequisites recover", () => {
    expect(
      systemRunHistoryResourceState({
        flows: { isError: false, isPending: false },
        runs: { isError: false, isPending: false },
      }),
    ).toBe("ready");
  });
});

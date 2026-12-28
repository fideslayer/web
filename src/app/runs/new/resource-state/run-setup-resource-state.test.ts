import { describe, expect, it } from "vitest";
import {
  runSetupResourceState,
  unavailableRunSetupResources,
} from "./run-setup-resource-state";

describe("runSetupResourceState", () => {
  it("waits for both prerequisites before rendering Run setup", () => {
    expect(
      runSetupResourceState({
        flows: { isError: false, isPending: true },
        reports: { isError: false, isPending: false },
      }),
    ).toBe("loading");
  });

  it("keeps an unavailable prerequisite recoverable while the other loads", () => {
    expect(
      runSetupResourceState({
        flows: { isError: true, isPending: false },
        reports: { isError: false, isPending: true },
      }),
    ).toBe("unavailable");
  });

  it("identifies only the prerequisites that could not load", () => {
    expect(
      unavailableRunSetupResources({
        flows: { isError: true, isPending: false },
        reports: { isError: false, isPending: false },
      }),
    ).toEqual(["flows"]);
    expect(
      unavailableRunSetupResources({
        flows: { isError: false, isPending: false },
        reports: { isError: true, isPending: false },
      }),
    ).toEqual(["reports"]);
  });

  it("lists every unavailable prerequisite and renders setup when both load", () => {
    expect(
      unavailableRunSetupResources({
        flows: { isError: true, isPending: false },
        reports: { isError: true, isPending: false },
      }),
    ).toEqual(["flows", "reports"]);
    expect(
      runSetupResourceState({
        flows: { isError: false, isPending: false },
        reports: { isError: false, isPending: false },
      }),
    ).toBe("ready");
  });
});

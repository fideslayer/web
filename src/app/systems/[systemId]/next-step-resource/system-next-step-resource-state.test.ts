import { describe, expect, it } from "vitest";
import {
  systemNextStepResourceState,
  unavailableSystemNextStepResources,
} from "./system-next-step-resource-state";

describe("systemNextStepResourceState", () => {
  it("waits for every setup prerequisite before recommending a next step", () => {
    expect(
      systemNextStepResourceState({
        environments: { isError: false, isPending: true },
        flows: { isError: false, isPending: false },
        reports: { isError: false, isPending: false },
        runs: { isError: false, isPending: false },
      }),
    ).toBe("loading");
  });

  it("keeps failed prerequisites recoverable while another is still loading", () => {
    expect(
      systemNextStepResourceState({
        environments: { isError: false, isPending: true },
        flows: { isError: true, isPending: false },
        reports: { isError: false, isPending: false },
        runs: { isError: false, isPending: false },
      }),
    ).toBe("unavailable");
  });

  it("identifies only failed prerequisites and becomes ready after recovery", () => {
    expect(
      unavailableSystemNextStepResources({
        environments: { isError: true, isPending: false },
        flows: { isError: false, isPending: false },
        reports: { isError: true, isPending: false },
        runs: { isError: false, isPending: false },
      }),
    ).toEqual(["environments", "reports"]);
    expect(
      systemNextStepResourceState({
        environments: { isError: false, isPending: false },
        flows: { isError: false, isPending: false },
        reports: { isError: false, isPending: false },
        runs: { isError: false, isPending: false },
      }),
    ).toBe("ready");
  });
});

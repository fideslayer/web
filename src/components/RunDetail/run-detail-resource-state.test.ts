import { describe, expect, it } from "vitest";
import { runDetailResourceState } from "./run-detail-resource-state";

describe("runDetailResourceState", () => {
  it("keeps the loading state until the evidence query settles", () => {
    expect(
      runDetailResourceState({
        hasEvidence: false,
        isError: false,
        isPending: true,
      }),
    ).toBe("loading");
  });

  it("presents an unavailable state rather than treating a failed query as missing", () => {
    expect(
      runDetailResourceState({
        hasEvidence: false,
        isError: true,
        isPending: false,
      }),
    ).toBe("error");
  });

  it("distinguishes a settled empty response from loaded evidence", () => {
    expect(
      runDetailResourceState({
        hasEvidence: false,
        isError: false,
        isPending: false,
      }),
    ).toBe("missing");
    expect(
      runDetailResourceState({
        hasEvidence: true,
        isError: false,
        isPending: false,
      }),
    ).toBe("ready");
  });
});

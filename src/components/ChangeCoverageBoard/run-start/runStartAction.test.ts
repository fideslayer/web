import { describe, expect, it, vi } from "vitest";
import { startCoverageRun } from "./runStartAction";

describe("startCoverageRun", () => {
  it("returns success after the Run start request completes", async () => {
    const startRun = vi.fn(async () => undefined);

    await expect(startCoverageRun(startRun, "flow-1")).resolves.toEqual({
      ok: true,
    });
    expect(startRun).toHaveBeenCalledWith("flow-1");
  });

  it("converts a failed Run start request into recoverable feedback", async () => {
    const startRun = vi.fn(async () => {
      throw new Error("Registry is unavailable");
    });

    await expect(startCoverageRun(startRun, "flow-1")).resolves.toEqual({
      ok: false,
    });
  });
});

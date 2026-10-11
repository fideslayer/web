import { describe, expect, it } from "vitest";
import { systemOverviewResourceState } from "./system-overview-resource-state";

describe("systemOverviewResourceState", () => {
  it.each([
    [{ hasSystem: true, isError: false, isPending: true }, "loading"],
    [{ hasSystem: true, isError: true, isPending: false }, "unavailable"],
    [{ hasSystem: false, isError: false, isPending: false }, "missing"],
    [{ hasSystem: true, isError: false, isPending: false }, "ready"],
  ] as const)("returns %s for the System query state", (query, expected) => {
    expect(systemOverviewResourceState(query)).toBe(expected);
  });
});

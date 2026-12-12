import { describe, expect, it } from "vitest";
import { unavailableRunDetailNavigationResources } from "./run-detail-navigation-resource-state";

describe("unavailableRunDetailNavigationResources", () => {
  it("does not interrupt direct Run evidence when navigation context is available", () => {
    expect(
      unavailableRunDetailNavigationResources({
        flows: { isError: false },
        runs: { isError: false },
      }),
    ).toEqual([]);
  });

  it("identifies only unavailable navigation resources for targeted retry", () => {
    expect(
      unavailableRunDetailNavigationResources({
        flows: { isError: true },
        runs: { isError: false },
      }),
    ).toEqual(["flows"]);
    expect(
      unavailableRunDetailNavigationResources({
        flows: { isError: false },
        runs: { isError: true },
      }),
    ).toEqual(["runs"]);
  });

  it("reports every unavailable navigation resource", () => {
    expect(
      unavailableRunDetailNavigationResources({
        flows: { isError: true },
        runs: { isError: true },
      }),
    ).toEqual(["flows", "runs"]);
  });
});

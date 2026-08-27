import { describe, expect, it } from "vitest";
import { systemSetupAction } from "./systemSetupAction";

describe("systemSetupAction", () => {
  it("guides Systems without an Environment to create one first", () => {
    expect(
      systemSetupAction({
        id: "checkout",
        name: "Checkout",
        environmentCount: 0,
        flowCount: 0,
        runCount: 0,
      }),
    ).toBe("environment");
  });

  it("guides Systems with an Environment but no Flow to create a Flow", () => {
    expect(
      systemSetupAction({
        id: "checkout",
        name: "Checkout",
        environmentCount: 1,
        flowCount: 0,
        runCount: 0,
      }),
    ).toBe("flow");
  });

  it("guides a configured System with no validation history to its first Run", () => {
    expect(
      systemSetupAction({
        id: "checkout",
        name: "Checkout",
        environmentCount: 1,
        flowCount: 1,
        runCount: 0,
      }),
    ).toBe("run");
  });

  it("keeps Systems with validation history on the dashboard action", () => {
    expect(
      systemSetupAction({
        id: "checkout",
        name: "Checkout",
        environmentCount: 1,
        flowCount: 1,
        runCount: 1,
      }),
    ).toBeNull();
  });
});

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
        reportCount: 0,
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
        reportCount: 0,
        runCount: 0,
      }),
    ).toBe("flow");
  });

  it("guides a System with an Environment and Flow but no Report to create one", () => {
    expect(
      systemSetupAction({
        id: "checkout",
        name: "Checkout",
        environmentCount: 1,
        flowCount: 1,
        reportCount: 0,
        runCount: 0,
      }),
    ).toBe("report");
  });

  it("guides a configured System with a Report but no validation history to its first Run", () => {
    expect(
      systemSetupAction({
        id: "checkout",
        name: "Checkout",
        environmentCount: 1,
        flowCount: 1,
        reportCount: 1,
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
        reportCount: 1,
        runCount: 1,
      }),
    ).toBeNull();
  });
});

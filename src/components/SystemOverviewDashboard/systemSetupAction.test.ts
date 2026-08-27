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
      }),
    ).toBe("flow");
  });

  it("keeps active Systems on the dashboard action", () => {
    expect(
      systemSetupAction({
        id: "checkout",
        name: "Checkout",
        environmentCount: 1,
        flowCount: 1,
      }),
    ).toBeNull();
  });
});

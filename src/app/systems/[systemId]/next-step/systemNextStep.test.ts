import { describe, expect, it } from "vitest";
import { systemNextStep } from "./systemNextStep";

describe("systemNextStep", () => {
  it("prioritizes an environment before any other System setup", () => {
    expect(
      systemNextStep({
        environmentCount: 0,
        flowCount: 1,
        reportCount: 1,
        runCount: 4,
      }),
    ).toBe("environment");
  });

  it("prioritizes a Flow after an environment is configured", () => {
    expect(
      systemNextStep({
        environmentCount: 1,
        flowCount: 0,
        reportCount: 0,
        runCount: 0,
      }),
    ).toBe("flow");
  });

  it("guides a System with a Flow to create the required Report", () => {
    expect(
      systemNextStep({
        environmentCount: 1,
        flowCount: 1,
        reportCount: 0,
        runCount: 0,
      }),
    ).toBe("report");
  });

  it("guides a System with a Flow and Report to start its first Run", () => {
    expect(
      systemNextStep({
        environmentCount: 1,
        flowCount: 1,
        reportCount: 1,
        runCount: 0,
      }),
    ).toBe("run");
  });

  it("guides Systems with recorded Runs to their Run history", () => {
    expect(
      systemNextStep({
        environmentCount: 1,
        flowCount: 1,
        reportCount: 1,
        runCount: 1,
      }),
    ).toBe("run-history");
  });
});

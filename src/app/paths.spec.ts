import { describe, expect, it } from "vitest";
import { APP_PATHS, ROUTE_PATTERNS } from "./paths";

describe("APP_PATHS", () => {
  it("encodes route parameters and query values", () => {
    expect(APP_PATHS.system("payments/api")).toBe("/systems/payments%2Fapi");
    expect(APP_PATHS.systemRun("payments/api", "run?1")).toBe(
      "/systems/payments%2Fapi/runs/run%3F1",
    );
    expect(APP_PATHS.newFlowGoal("payments & api")).toBe(
      "/flows/new/goal?systemId=payments%20%26%20api",
    );
  });

  it("keeps every navigation target rooted at the application", () => {
    for (const target of Object.values(APP_PATHS)) {
      const path =
        typeof target === "function"
          ? (target as (...args: string[]) => string)("system", "resource")
          : target;
      expect(path).toMatch(/^\//);
    }
  });
});

describe("ROUTE_PATTERNS", () => {
  it("keeps static routes separate from parameterized pages", () => {
    expect(ROUTE_PATTERNS.newSystem).toBe("systems/new");
    expect(ROUTE_PATTERNS.system).toBe("systems/:systemId");
    expect(ROUTE_PATTERNS.systemRun).toBe("systems/:systemId/runs/:runId");
  });
});

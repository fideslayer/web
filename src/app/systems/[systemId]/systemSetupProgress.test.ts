import { describe, expect, it } from "vitest";
import { systemSetupProgress } from "./systemSetupProgress";

describe("systemSetupProgress", () => {
  it.each([
    ["environment", 0],
    ["flow", 1],
    ["report", 2],
    ["run", 3],
    ["run-history", 4],
  ] as const)(
    "reports %s completed setup steps before %i",
    (nextStep, completedSteps) => {
      expect(systemSetupProgress(nextStep)).toEqual({
        completedSteps,
        totalSteps: 4,
      });
    },
  );
});

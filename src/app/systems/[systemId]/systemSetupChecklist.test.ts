import { describe, expect, it } from "vitest";
import { systemSetupChecklist } from "./systemSetupChecklist";

describe("systemSetupChecklist", () => {
  it("marks every prerequisite complete after the first Run", () => {
    expect(systemSetupChecklist("run-history")).toEqual([
      { isComplete: true, isCurrent: false, step: "environment" },
      { isComplete: true, isCurrent: false, step: "flow" },
      { isComplete: true, isCurrent: false, step: "report" },
      { isComplete: true, isCurrent: false, step: "run" },
    ]);
  });

  it("identifies the next prerequisite while preserving earlier completion", () => {
    expect(systemSetupChecklist("report")).toEqual([
      { isComplete: true, isCurrent: false, step: "environment" },
      { isComplete: true, isCurrent: false, step: "flow" },
      { isComplete: false, isCurrent: true, step: "report" },
      { isComplete: false, isCurrent: false, step: "run" },
    ]);
  });
});

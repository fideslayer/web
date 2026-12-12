import { describe, expect, it } from "vitest";
import { formatStepDuration, reportStepRows } from "./RunVerdictReport";

describe("formatStepDuration", () => {
  it("formats milliseconds as m:ss and keeps a missing duration empty", () => {
    expect(formatStepDuration(12_000)).toBe("0:12");
    expect(formatStepDuration(98_400)).toBe("1:38");
    expect(formatStepDuration(null)).toBeNull();
  });

  it("rejects negative and non-finite durations", () => {
    for (const value of [-1, Number.NaN, Infinity, -Infinity]) {
      expect(formatStepDuration(value)).toBeNull();
    }
  });
});

describe("reportStepRows", () => {
  it("maps agent step results to rows with durations", () => {
    const rows = reportStepRows({
      steps: [
        { key: "Login", status: "passed", duration_ms: 58_000, evidence: [] },
        {
          key: "Assert",
          status: "failed",
          note: "banner visible",
          evidence: [],
        },
      ],
    });
    expect(rows).toEqual([
      { label: "Login", detail: "", state: "complete", durationLabel: "0:58" },
      {
        label: "Assert",
        detail: "banner visible",
        state: "blocked",
        durationLabel: null,
      },
    ]);
  });

  it("falls back to pending for an unknown step status", () => {
    const rows = reportStepRows({
      steps: [{ key: "New", status: "mystery", evidence: [] } as never],
    });
    expect(rows[0].state).toBe("pending");
  });
});

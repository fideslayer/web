import { describe, expect, it } from "vitest";
import { runListVerdict, runListVerdictWord } from "./runListVerdict";

describe("runListVerdict", () => {
  it("shows GO for an accepted run", () => {
    const verdict = runListVerdict({ review_decision: "pass" });
    expect(verdict).toBe("go");
    expect(runListVerdictWord("go")).toBe("GO");
  });

  it("shows NO-GO for a blocked run", () => {
    const verdict = runListVerdict({ review_decision: "block" });
    expect(verdict).toBe("no-go");
    expect(runListVerdictWord("no-go")).toBe("NO-GO");
  });

  it("shows no verdict when the run is unreviewed or an exception", () => {
    expect(runListVerdict({ review_decision: null })).toBeNull();
    expect(runListVerdict({ review_decision: "exception" })).toBeNull();
  });
});

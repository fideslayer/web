import { describe, expect, it } from "vitest";
import { isUnenforced, parsePrNumber, rerunnableRuns } from "./miss-types";
import { MISS_263 } from "../stories/missData";

describe("parsePrNumber", () => {
  it("accepts empty, plain and hash-prefixed numbers", () => {
    expect(parsePrNumber("")).toBeNull();
    expect(parsePrNumber(" #263 ")).toBe(263);
  });
  it("rejects anything else", () => {
    for (const bad of ["0", "-1", "12a", "1.5"])
      expect(parsePrNumber(bad)).toBe("invalid");
  });
});

describe("rerunnableRuns", () => {
  it("keeps only Go runs that belong to a pull request", () => {
    const extra = {
      ...MISS_263.affected_runs[0],
      run_id: "x",
      pr_number: null,
    };
    const report = {
      ...MISS_263,
      affected_runs: [...MISS_263.affected_runs, extra],
    };
    expect(rerunnableRuns(report).map((run) => run.run_id)).toEqual([
      "009e829e",
      "7c41d0aa",
    ]);
  });
});

describe("isUnenforced", () => {
  it("flags the stored-only rule kinds but not add_flow", () => {
    expect(
      ["plan_rule", "evidence_rule", "reviewer_rule"].every((k) =>
        isUnenforced(k as never),
      ),
    ).toBe(true);
    expect(isUnenforced("add_flow")).toBe(false);
  });
});

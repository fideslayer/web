import { describe, expect, it } from "vitest";
import type { Run } from "../../../../../../apiTypes";
import { evidence as sampleEvidence } from "../../../../../../stories/sampleEvidenceData";
import type { GateState } from "./run-verdict-gate";
import { resolveRunVerdictState } from "./run-verdict-state";

// Typed fixtures from the story data: no casts (src/typescript-casts.spec.ts).
function run(overrides: Partial<Run>): Run {
  return {
    ...sampleEvidence.run,
    id: "run_1",
    status: "done",
    review_decision: null,
    ...overrides,
  };
}

describe("resolveRunVerdictState", () => {
  it("returns no-run when the run is missing", () => {
    expect(resolveRunVerdictState(null)).toBe("no-run");
  });

  it("maps queued and active statuses to the run-state words", () => {
    expect(resolveRunVerdictState(run({ status: "ready" }))).toBe(
      "not-run-yet",
    );
    expect(resolveRunVerdictState(run({ status: "initializing" }))).toBe(
      "running",
    );
    expect(resolveRunVerdictState(run({ status: "running" }))).toBe("running");
  });

  it("shows GO for a finished Run with a pass review and no ?sha=", () => {
    expect(
      resolveRunVerdictState(run({ status: "done", review_decision: "pass" })),
    ).toBe("go");
  });

  it("shows NO-GO for a finished Run with a block review and no ?sha=", () => {
    expect(
      resolveRunVerdictState(run({ status: "done", review_decision: "block" })),
    ).toBe("no-go");
  });

  it("shows PENDING for a finished Run with no review and no ?sha=", () => {
    for (const status of ["done", "failed", "stopped", "blocked"] as const) {
      expect(
        resolveRunVerdictState(run({ status, review_decision: null })),
      ).toBe("pending-review");
    }
    expect(
      resolveRunVerdictState(
        run({ status: "done", review_decision: "exception" }),
      ),
    ).toBe("pending-review");
  });

  it("takes GO and NO-GO from the registry gate verdict for this Run", () => {
    const gate = (status: string, run_id = "run_1"): GateState => ({
      kind: "verdict",
      verdict: { status, run_id },
    });
    expect(resolveRunVerdictState(run({}), gate("approved"))).toBe("go");
    expect(resolveRunVerdictState(run({}), gate("failed"))).toBe("no-go");
    expect(resolveRunVerdictState(run({}), gate("rejected"))).toBe("no-go");
    expect(resolveRunVerdictState(run({}), gate("pending"))).toBe(
      "pending-review",
    );
  });

  it("shows GO with a matching ?sha= when the gate approves this Run", () => {
    const gate: GateState = {
      kind: "verdict",
      verdict: { status: "approved", run_id: "run_1" },
    };
    expect(resolveRunVerdictState(run({ review_decision: null }), gate)).toBe(
      "go",
    );
  });

  it("ignores a gate verdict that names another Run", () => {
    expect(
      resolveRunVerdictState(run({}), {
        kind: "verdict",
        verdict: { status: "approved", run_id: "run_2" },
      }),
    ).toBe("pending-review");
  });

  it("shows the Run's own review, not PENDING, while the gate loads", () => {
    expect(
      resolveRunVerdictState(run({ review_decision: "pass" }), {
        kind: "loading",
      }),
    ).toBe("go");
    expect(
      resolveRunVerdictState(run({ review_decision: "block" }), {
        kind: "loading",
      }),
    ).toBe("no-go");
    expect(resolveRunVerdictState(run({}), { kind: "loading" })).toBe(
      "pending-review",
    );
  });

  it("shows the Run's own review when the gate request fails", () => {
    expect(
      resolveRunVerdictState(run({ review_decision: "pass" }), {
        kind: "error",
      }),
    ).toBe("go");
    expect(
      resolveRunVerdictState(run({ review_decision: "block" }), {
        kind: "error",
      }),
    ).toBe("no-go");
    expect(resolveRunVerdictState(run({}), { kind: "error" })).toBe(
      "pending-review",
    );
  });

  it("falls back to the Run's own review when the gate has no Run for the commit", () => {
    const missing: GateState = { kind: "missing" };
    expect(
      resolveRunVerdictState(run({ review_decision: "pass" }), missing),
    ).toBe("go");
    expect(
      resolveRunVerdictState(run({ review_decision: "block" }), missing),
    ).toBe("no-go");
    expect(resolveRunVerdictState(run({}), missing)).toBe("pending-review");
  });

  it("falls back to the Run's own review when there is no ?sha=", () => {
    expect(
      resolveRunVerdictState(run({ review_decision: "pass" }), {
        kind: "idle",
      }),
    ).toBe("go");
    expect(resolveRunVerdictState(run({}), { kind: "idle" })).toBe(
      "pending-review",
    );
  });

  it("keeps the run lifecycle words over the gate state", () => {
    expect(
      resolveRunVerdictState(run({ status: "running" }), { kind: "loading" }),
    ).toBe("running");
    expect(
      resolveRunVerdictState(run({ status: "ready" }), { kind: "error" }),
    ).toBe("not-run-yet");
  });
});

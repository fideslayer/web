import { describe, expect, it } from "vitest";
import type { ArtifactReference, Run } from "../../../../../../apiTypes";
import { evidence as sampleEvidence } from "../../../../../../stories/sampleEvidenceData";
import {
  findBugVideoUrl,
  liveLogLines,
  resolveRunVerdictState,
  withCompletePhase,
} from "./run-verdict-state";

// Typed fixtures from the story data: no casts (src/checks/typescript-casts.spec.ts).
function run(overrides: Partial<Run>): Run {
  return {
    ...sampleEvidence.run,
    id: "run_1",
    status: "done",
    review_decision: null,
    ...overrides,
  };
}

function artifact(overrides: Partial<ArtifactReference>): ArtifactReference {
  const [base] = sampleEvidence.artifact_manifest;
  if (!base) throw new Error("sample evidence has no artifacts");
  return {
    ...base,
    content_type: null,
    status: "ready",
    url: null,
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

  it("shows a finished Run as PENDING until the gate names it", () => {
    for (const status of ["done", "failed", "stopped", "blocked"] as const) {
      expect(
        resolveRunVerdictState(run({ status, review_decision: "pass" })),
      ).toBe("pending-review");
    }
  });

  it("takes GO and NO-GO from the registry gate verdict for this Run", () => {
    const gate = (status: string, run_id = "run_1") => ({ status, run_id });
    expect(resolveRunVerdictState(run({}), gate("approved"))).toBe("go");
    expect(resolveRunVerdictState(run({}), gate("failed"))).toBe("no-go");
    expect(resolveRunVerdictState(run({}), gate("rejected"))).toBe("no-go");
    expect(resolveRunVerdictState(run({}), gate("pending"))).toBe(
      "pending-review",
    );
  });

  it("ignores a gate verdict that names another Run", () => {
    expect(
      resolveRunVerdictState(run({}), { status: "approved", run_id: "run_2" }),
    ).toBe("pending-review");
  });
});

describe("findBugVideoUrl", () => {
  it("returns the first ready video with a URL", () => {
    expect(
      findBugVideoUrl([
        artifact({ content_type: "text/plain", url: "https://x/log.txt" }),
        artifact({ content_type: "video/webm", url: "https://x/bug.webm" }),
      ]),
    ).toBe("https://x/bug.webm");
  });

  it("ignores videos that are not ready or have no URL", () => {
    expect(
      findBugVideoUrl([
        artifact({
          content_type: "video/webm",
          status: "missing",
          url: "https://x/a.webm",
        }),
        artifact({ content_type: "video/webm", url: null }),
      ]),
    ).toBeNull();
    expect(findBugVideoUrl([])).toBeNull();
  });
});

describe("liveLogLines", () => {
  it("returns the last lines only", () => {
    const evidence = { ...sampleEvidence, logs: ["a", "b", "c"] };
    expect(liveLogLines(evidence, 2)).toEqual(["b", "c"]);
    expect(liveLogLines(null)).toEqual([]);
  });
});

describe("withCompletePhase", () => {
  const progress = [
    {
      phase: "report_ready",
      label: "Report ready",
      state: "complete",
      detail: "",
    },
  ] as const;

  it("adds a pending Complete phase while the run is not terminal", () => {
    const phases = withCompletePhase([...progress], "running", "Complete");
    expect(phases.at(-1)).toEqual({
      phase: "complete",
      label: "Complete",
      state: "pending",
    });
  });

  it("marks Complete done once the run status is terminal", () => {
    for (const status of ["done", "stopped", "failed"]) {
      expect(
        withCompletePhase([...progress], status, "Complete").at(-1)?.state,
      ).toBe("complete");
    }
    expect(
      withCompletePhase([...progress], undefined, "Complete"),
    ).toHaveLength(2);
  });
});

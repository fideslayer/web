import { describe, expect, it } from "vitest";
import type { ArtifactReference } from "../../../../../../../apiTypes";
import { evidence as sampleEvidence } from "../../../../../../../stories/sampleEvidenceData";
import {
  findBugVideoUrl,
  liveLogLines,
  withCompletePhase,
} from "../run-verdict-state";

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

import { describe, expect, it } from "vitest";
import type {
  ArtifactReference,
  Evidence,
  Run,
} from "../../../../../../apiTypes";
import {
  findBugVideoUrl,
  formatDuration,
  liveLogLines,
  resolveRunVerdictState,
} from "./run-verdict-state";

function run(overrides: Partial<Run>): Run {
  return {
    id: "run_1",
    status: "done",
    review_decision: null,
    ...overrides,
  } as Run;
}

function artifact(overrides: Partial<ArtifactReference>): ArtifactReference {
  return {
    content_type: null,
    status: "ready",
    url: null,
    ...overrides,
  } as ArtifactReference;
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

  it("maps failed, stopped and blocked runs to NO-GO", () => {
    for (const status of ["failed", "stopped", "blocked"] as const) {
      expect(resolveRunVerdictState(run({ status }))).toBe("no-go");
    }
  });

  it("maps a done run by its review decision", () => {
    expect(resolveRunVerdictState(run({ review_decision: "pass" }))).toBe("go");
    expect(resolveRunVerdictState(run({ review_decision: "exception" }))).toBe(
      "go",
    );
    expect(resolveRunVerdictState(run({ review_decision: "block" }))).toBe(
      "no-go",
    );
    expect(resolveRunVerdictState(run({ review_decision: null }))).toBe(
      "pending-review",
    );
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
    const evidence = { logs: ["a", "b", "c"] } as Evidence;
    expect(liveLogLines(evidence, 2)).toEqual(["b", "c"]);
    expect(liveLogLines(null)).toEqual([]);
  });
});

describe("formatDuration", () => {
  it("formats minutes and zero-padded seconds", () => {
    expect(formatDuration("2026-12-10T09:00:00Z", "2026-12-10T09:03:00Z")).toBe(
      "3m 00s",
    );
    expect(formatDuration("2026-12-10T09:00:00Z", "2026-12-10T09:01:05Z")).toBe(
      "1m 05s",
    );
  });

  it("returns null when the run has no end or the times are reversed", () => {
    expect(formatDuration("2026-12-10T09:00:00Z", null)).toBeNull();
    expect(
      formatDuration("2026-12-10T09:03:00Z", "2026-12-10T09:00:00Z"),
    ).toBeNull();
  });
});

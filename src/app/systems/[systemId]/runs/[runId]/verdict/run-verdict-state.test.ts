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
  runningFacts,
  verdictLinks,
} from "./run-verdict-state";

function run(overrides: Partial<Run>): Run {
  return { id: "r", status: "done", ...overrides } as Run;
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
  const start = "2026-12-10T09:00:00Z";
  it("formats minutes and zero-padded seconds", () => {
    expect(formatDuration(start, "2026-12-10T09:03:00Z")).toBe("3m 00s");
    expect(formatDuration(start, "2026-12-10T09:01:05Z")).toBe("1m 05s");
  });
  it("returns null without an end or with reversed times", () => {
    expect(formatDuration(start, null)).toBeNull();
    expect(formatDuration("2026-12-10T09:03:00Z", start)).toBeNull();
  });
});

describe("runningFacts", () => {
  it("maps the run and its evidence to live facts", () => {
    const evidence = {
      run: {
        created_at: "2026-12-10T09:14:02Z",
        execution_target: "local_agent",
        environment: { key: "staging" },
      },
      run_timeline: [{ label: "Open Systems list", detail: "click" }],
      logs: ["09:14:03 agent connected", "09:15:40 error: banner visible"],
      trace: { trace_status: "recording" },
    } as unknown as Evidence;
    expect(runningFacts(evidence, new Date("2026-12-10T09:15:14Z"))).toEqual({
      executionTarget: "local_agent",
      environmentKey: "staging",
      startedAt: "2026-12-10T09:14:02Z",
      elapsedLabel: "1m 12s",
      latestStep: { label: "Open Systems list", detail: "click" },
      result: null,
      traceStatus: "recording",
      consoleErrors: 1,
      usage: null,
    });
  });
});

describe("verdictLinks", () => {
  it("links to the report and to the not-applicable page with the PR query", () => {
    const query = { repository: "acme/web", pr: "7", sha: "a".repeat(40) };
    expect(verdictLinks("sys-1", "run-1", query)).toEqual({
      report: "/systems/sys-1/runs/run-1/report",
      notApplicable: `/systems/sys-1/not-applicable?repository=acme/web&pr=7&sha=${"a".repeat(40)}`,
    });
  });
  it("omits the not-applicable link without a pull request", () => {
    const none = { repository: "", pr: "", sha: "" };
    expect(verdictLinks("s", "r", none).notApplicable).toBeNull();
  });
});

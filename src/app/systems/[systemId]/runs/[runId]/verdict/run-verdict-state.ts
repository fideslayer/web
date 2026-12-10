import type {
  ArtifactReference,
  Evidence,
  Run,
} from "../../../../../../apiTypes";
import {
  reportStepRows,
  type RunReportStep,
} from "../../../../../../components/RunVerdictReport/RunVerdictReport";

export type RunVerdictState =
  "no-run" | "not-run-yet" | "running" | "go" | "no-go" | "pending-review";

export const RUN_VERDICT_WORD: Record<RunVerdictState, string> = {
  "no-run": "NO RUN",
  "not-run-yet": "NOT RUN YET",
  running: "RUNNING",
  go: "GO",
  "no-go": "NO-GO",
  "pending-review": "PENDING",
};

/**
 * Maps one Run to the verdict word. The registry gate decides the PR verdict;
 * this mirrors it from the run fields the browser can read.
 * @param run
 */
export function resolveRunVerdictState(
  run: Run | null | undefined,
): RunVerdictState {
  if (!run) return "no-run";
  switch (run.status) {
    case "ready": {
      return "not-run-yet";
    }

    case "initializing":
    case "running": {
      return "running";
    }

    case "failed":
    case "stopped":
    case "blocked": {
      return "no-go";
    }

    case "done": {
      if (run.review_decision === "block") return "no-go";
      if (run.review_decision === "pass" || run.review_decision === "exception")
        return "go";
      return "pending-review";
    }
  }
}

/**
 * Returns the first ready video artifact URL, the bug video when one exists.
 * @param artifacts
 */
export function findBugVideoUrl(
  artifacts: readonly ArtifactReference[] | undefined,
): string | null {
  const video = artifacts?.find(
    (artifact) =>
      artifact.content_type?.startsWith("video/") === true &&
      artifact.status === "ready" &&
      artifact.url != null,
  );
  return video?.url ?? null;
}

/**
 * Last log lines for the live block. Empty when the run wrote no logs yet.
 * @param evidence
 * @param limit
 */
export function liveLogLines(
  evidence: Evidence | null | undefined,
  limit = 5,
): string[] {
  return evidence?.logs.slice(-limit) ?? [];
}

/** Formats the time from a start to an end instant as "3m 00s". Null when the end is missing or invalid. */
export function formatDuration(
  startedAt: string,
  endedAt: string | null | undefined,
): string | null {
  if (!endedAt) return null;
  const seconds = Math.round(
    (Date.parse(endedAt) - Date.parse(startedAt)) / 1000,
  );
  if (!Number.isFinite(seconds) || seconds < 0) return null;
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
}

/** Live facts for the deep running view. Elapsed time is measured to `now`. */
export function runningFacts(evidence: Evidence, now: Date) {
  const { run } = evidence;
  const last = evidence.run_timeline[evidence.run_timeline.length - 1];
  const errors = evidence.logs.filter((line) => /error/i.test(line)).length;
  return {
    executionTarget: run.execution_target ?? null,
    environmentKey: run.environment?.key ?? null,
    startedAt: run.created_at,
    elapsedLabel: formatDuration(run.created_at, now.toISOString()),
    latestStep: last ? { label: last.label, detail: last.detail ?? "" } : null,
    result: run.review_decision ?? null,
    traceStatus: evidence.trace?.trace_status ?? null,
    consoleErrors: errors,
    usage: run.usage ?? null,
  };
}

/** Steps for the running view: the agent's reported steps, else the progress phases. */
export function runningSteps(evidence: Evidence): RunReportStep[] {
  return evidence.run.steps?.length
    ? reportStepRows(evidence.run)
    : evidence.run_progress;
}

/** Hrefs for the verdict page links. The not-applicable link needs the pull request query. */
export function verdictLinks(
  systemId: string,
  runId: string,
  { repository, pr, sha }: { repository: string; pr: string; sha: string },
) {
  const base = `/systems/${encodeURIComponent(systemId)}`;
  return {
    report: `${base}/runs/${encodeURIComponent(runId)}/report`,
    notApplicable:
      repository && pr && sha
        ? `${base}/not-applicable?repository=${repository}&pr=${pr}&sha=${sha}`
        : null,
  };
}

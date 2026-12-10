import type {
  ArtifactReference,
  Evidence,
  Run,
} from "../../../../../../apiTypes";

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

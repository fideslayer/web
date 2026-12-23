/** The gate statuses the registry serves for a commit. */
export type CoverageGateStatus = "pending" | "approved" | "failed" | "rejected";

/**
 * Sorts a gate status. An unknown status is "unknown", so the page shows an error
 * instead of guessing a verdict.
 * @param status the gate status from the registry, if it has loaded
 */
export function gateStatusKind(
  status: string | undefined,
): "pending" | "settled" | "unknown" | "loading" {
  if (status === undefined) return "loading";
  if (status === "pending") return "pending";
  if (status === "approved" || status === "failed" || status === "rejected")
    return "settled";
  return "unknown";
}

/** The word a pending gate shows while the run is unfinished. */
export type UnfinishedWord = "running" | "pending";

/**
 * Picks RUNNING or PENDING for a pending gate from the run status. An unknown run status
 * returns null, so the page shows an error instead of guessing.
 * @param runStatus the run status from the registry
 */
export function unfinishedWordOf(
  runStatus: string | undefined,
): UnfinishedWord | null {
  switch (runStatus) {
    case "initializing":
    case "running":
      return "running";
    case "ready":
    case "done":
    case "blocked":
    case "stopped":
    case "failed":
      return "pending";
    default:
      return null;
  }
}

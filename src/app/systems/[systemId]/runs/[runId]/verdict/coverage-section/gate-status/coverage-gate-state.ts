import type { RegistryVerdict } from "./registry-verdict";

/** The gate statuses the registry serves for a commit (its generated `Verdict` enum). */
export type CoverageGateStatus = RegistryVerdict;

// Typed as a full record, so a status added to the union must be sorted here too.
const GATE_STATUS_KIND: Record<CoverageGateStatus, "pending" | "settled"> = {
  pending: "pending",
  approved: "settled",
  failed: "settled",
  rejected: "settled",
  not_covered: "settled",
};

/**
 * Sorts a gate status. An unknown status is "unknown", so the page shows an error
 * instead of guessing a verdict.
 * @param status the gate status from the registry, if it has loaded
 */
export function gateStatusKind(
  status: string | undefined,
): "pending" | "settled" | "unknown" | "loading" {
  if (status === undefined) return "loading";
  return isGateStatus(status) ? GATE_STATUS_KIND[status] : "unknown";
}

function isGateStatus(status: string): status is CoverageGateStatus {
  return Object.hasOwn(GATE_STATUS_KIND, status);
}

/**
 * The settled gate statuses that refuse the commit, so the page must not say GO.
 * @param status the gate status from the registry, if it has loaded
 */
export function refusedStatusOf(status: CoverageGateStatus | undefined) {
  return status === "failed" ||
    status === "rejected" ||
    status === "not_covered"
    ? status
    : undefined;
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

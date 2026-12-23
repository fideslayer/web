import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { requestApi } from "../../../../../../../api-client/apiClient";
import type { Evidence } from "../../../../../../../apiTypes";
import type {
  CoverageItem,
  Reviewer,
} from "../../../../../../../coverage/coverage-types";

/** The gate statuses the registry serves for a commit. */
export type CoverageGateStatus = "pending" | "approved" | "failed" | "rejected";

/** The registry gate verdict for a commit, with the coverage list added by the trustworthy-verdict epic. */
export type CoverageGate = {
  status: CoverageGateStatus;
  run_id: string;
  coverage?: CoverageItem[] | null;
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

const systemPath = (systemId: string) =>
  "/systems/" + encodeURIComponent(systemId);

/**
 * Reads the coverage list for one commit. It stays empty until the registry serves `coverage`.
 * @param systemId
 * @param sha
 */
export function useCoverageQuery(systemId: string, sha: string) {
  return useQuery({
    queryKey: ["pr-validation", systemId, sha],
    queryFn: () =>
      requestApi<CoverageGate>(
        systemPath(systemId) + "/pr-validations?sha=" + encodeURIComponent(sha),
      ),
    enabled: Boolean(systemId) && /^[0-9a-f]{40}$/.test(sha),
    retry: false,
    // A failed poll stops the timer; the page shows the error instead of polling forever.
    refetchInterval: (query) =>
      query.state.status === "error"
        ? false
        : query.state.data?.status === "pending"
          ? 10000
          : false,
  });
}

/**
 * Starts a run for every planned flow that has none at this commit.
 * @param systemId
 * @param sha
 */
export function useStartMissingRuns(systemId: string, sha: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () =>
      requestApi<{ started: { flow_id: string; run_id: string }[] }>(
        systemPath(systemId) +
          "/pr-validations/missing-runs?sha=" +
          encodeURIComponent(sha),
        { method: "POST" },
      ),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: ["pr-validation", systemId, sha] }),
  });
}

/**
 * Maps the flattened reviewer fields of a run to the Reviewer the panel shows.
 * @param evidence
 */
export function readReviewer(
  evidence:
    | Pick<
        Evidence,
        | "reviewed_by"
        | "reviewed_via"
        | "reviewed_display_name"
        | "reviewer_kind"
        | "on_behalf_of_name"
        | "self_approved"
      >
    | null
    | undefined,
): Reviewer | null {
  if (!evidence?.reviewed_by && !evidence?.reviewed_display_name) return null;
  return {
    reviewer_kind:
      evidence.reviewer_kind ??
      (evidence.reviewed_via === "agent" ? "agent" : "human"),
    reviewed_display_name: evidence.reviewed_display_name ?? null,
    on_behalf_of_name: evidence.on_behalf_of_name ?? null,
    self_approved: evidence.self_approved ?? false,
  };
}

/**
 * Counts files (artifacts) and text notes (steps with a note) the run recorded.
 * @param evidence
 */
export function evidenceCounts(
  evidence:
    | {
        artifact_manifest: unknown[];
        run: { steps?: { note?: string | null }[] | null };
      }
    | null
    | undefined,
) {
  return {
    files: evidence?.artifact_manifest.length ?? 0,
    notes: (evidence?.run.steps ?? []).filter((step) => Boolean(step.note))
      .length,
  };
}

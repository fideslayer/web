import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { requestApi } from "../../../../../../../api-client/apiClient";
import type { Evidence } from "../../../../../../../apiTypes";
import type {
  CoverageItem,
  Reviewer,
} from "../../../../../../../coverage/coverage-types";
import { withRepositoryId } from "../../../../../../../api-modules/systems";
import { useRepositoryId } from "../../../../use-system-repository-id";

/** The registry gate verdict for a commit, with the coverage list added by the trustworthy-verdict epic. */
export type CoverageGate = {
  status: string;
  run_id: string;
  coverage?: CoverageItem[] | null;
};

const systemPath = (systemId: string) =>
  "/systems/" + encodeURIComponent(systemId);

/** The repository list failed or has not loaded, so no request can carry its repository_id. */
export class RepositoryIdUnavailableError extends Error {
  override name = "RepositoryIdUnavailableError";
}

/**
 * Reads the coverage list for one commit. It stays empty until the registry serves `coverage`.
 * @param systemId
 * @param sha
 */
export function useCoverageQuery(systemId: string, sha: string) {
  const { repositoryId, resolving, failed } = useRepositoryId(systemId);
  return useQuery({
    queryKey: ["pr-validation", systemId, sha, repositoryId],
    queryFn: () => {
      // A failed list is an error state here: no request goes out without repository_id.
      if (failed) throw new RepositoryIdUnavailableError();
      return requestApi<CoverageGate>(
        withRepositoryId(
          systemPath(systemId) +
            "/pr-validations?sha=" +
            encodeURIComponent(sha),
          repositoryId,
        ),
      );
    },
    enabled: Boolean(systemId) && /^[0-9a-f]{40}$/.test(sha) && !resolving,
    retry: false,
  });
}

/**
 * Starts a run for every planned flow that has none at this commit.
 * @param systemId
 * @param sha
 */
export function useStartMissingRuns(systemId: string, sha: string) {
  const client = useQueryClient();
  const { repositoryId, resolving, failed } = useRepositoryId(systemId);
  return useMutation({
    mutationFn: () => {
      // No POST while the list resolves or after it failed: a run never starts without repository_id.
      if (resolving || failed) throw new RepositoryIdUnavailableError();
      return requestApi<{ started: { flow_id: string; run_id: string }[] }>(
        withRepositoryId(
          systemPath(systemId) +
            "/pr-validations/missing-runs?sha=" +
            encodeURIComponent(sha),
          repositoryId,
        ),
        { method: "POST" },
      );
    },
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

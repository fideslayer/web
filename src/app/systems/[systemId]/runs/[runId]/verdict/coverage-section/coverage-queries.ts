import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  ApiError,
  requestApi,
} from "../../../../../../../api-client/apiClient";
import type { Evidence } from "../../../../../../../apiTypes";
import type { CoverageGateStatus } from "./gate-status/coverage-gate-state";
import type {
  CoverageItem,
  Reviewer,
} from "../../../../../../../coverage/coverage-types";
import { firstName } from "../../../../../../../coverage/first-name";

/** The registry gate verdict for a commit, with the coverage list added by the trustworthy-verdict epic. */
export type CoverageGate = {
  status: CoverageGateStatus;
  run_id: string;
  coverage?: CoverageItem[] | null;
};

/** The gate read was refused with 403: the System was removed, or the account cannot open it. */
// shortcut: the registry OpenAPI does not declare this 403, upgrade: a generated type replaces the queryFn parse.
export class GateForbidden extends ApiError {}

const systemPath = (systemId: string) =>
  "/systems/" + encodeURIComponent(systemId);

/**
 * Reads the coverage list for one commit. It stays empty until the registry serves `coverage`.
 * @param systemId
 * @param sha
 */
export function useCoverageQuery(systemId: string, sha: string) {
  return useQuery(coverageQueryOptions(systemId, sha));
}

export function coverageQueryOptions(systemId: string, sha: string) {
  return queryOptions({
    queryKey: ["pr-validation", systemId, sha],
    queryFn: async () => {
      try {
        return await requestApi<CoverageGate>(
          systemPath(systemId) +
            "/pr-validations?sha=" +
            encodeURIComponent(sha),
        );
      } catch (error) {
        if (error instanceof ApiError && error.status === 403) {
          throw new GateForbidden(error.message, error.status, error.body);
        }
        throw error;
      }
    },
    enabled: Boolean(systemId) && /^[0-9a-f]{40}$/.test(sha),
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
 * @param viewer the signed-in user, who can name themselves as the agent's owner
 */
export function readReviewer(
  evidence:
    | Pick<
        Evidence,
        | "reviewed_by"
        | "reviewed_via"
        | "reviewed_display_name"
        | "reviewer_kind"
        | "on_behalf_of"
        | "on_behalf_of_name"
        | "self_approved"
      >
    | null
    | undefined,
  viewer?: { sub?: string; name?: string; given_name?: string },
): Reviewer | null {
  if (!evidence?.reviewed_by && !evidence?.reviewed_display_name) return null;
  const kind =
    evidence.reviewer_kind ??
    (evidence.reviewed_via === "agent" ? "agent" : "human");
  // The registry often has no owner name, so fall back to the viewer's own name.
  // shortcut: an agent review without on_behalf_of is taken as signed by its owner, upgrade: the registry always sends on_behalf_of.
  const ownerId =
    kind === "agent" ? (evidence.on_behalf_of ?? evidence.reviewed_by) : null;
  const isOwnerViewer = Boolean(ownerId) && ownerId === viewer?.sub;
  // Clean the names first: an email in the registry or the session is not a name, so it counts as no name.
  const ownerName = firstName(evidence.on_behalf_of_name);
  const viewerName = isOwnerViewer
    ? (firstName(viewer?.given_name) ?? firstName(viewer?.name))
    : null;
  return {
    reviewer_kind: kind,
    reviewed_display_name: firstName(evidence.reviewed_display_name),
    on_behalf_of_name: ownerName || viewerName || null,
    // Only an explicit on_behalf_of is an owner id; the owner viewing without a name is not another member.
    owner_is_viewer:
      kind === "agent" &&
      Boolean(evidence.on_behalf_of) &&
      isOwnerViewer &&
      !ownerName,
    owner_known:
      kind === "agent" && Boolean(evidence.on_behalf_of) && !isOwnerViewer,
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

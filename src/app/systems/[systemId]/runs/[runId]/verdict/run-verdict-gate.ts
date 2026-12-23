import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { ApiError, requestApi } from "../../../../../../api-client/apiClient";
import { withRepositoryId } from "../../../../../../api-modules/systems";
import { useSystemRepositoryId } from "../../../repository-id/use-system-repository-id";

// ponytail: the registry OpenAPI does not type this reason; keep this the only copy.
const NO_RUN_REASON = "no_run";

/** The registry gate verdict for one commit, read from GET /api/v1/systems/{id}/pr-validations?sha=. */
export type GateVerdict = {
  status: string;
  run_id: string;
  pull_request?: { url: string } | null;
};

/**
 * What the registry gate says for the ?sha= commit. "idle" means the URL has no full SHA,
 * so the gate query is off and the Run's own review decides.
 */
export type GateState =
  | { kind: "idle" }
  | { kind: "loading" }
  /** An ApiError when the registry answered, else the failure that stopped the request. */
  | { kind: "error"; error: Error }
  | { kind: "missing" }
  | { kind: "verdict"; verdict: GateVerdict };

/**
 * Reads the registry gate verdict for the commit named by ?sha=. Without a full SHA the
 * query stays off and the state is "idle".
 * @param systemId
 */
export function useGateVerdictState(systemId: string): GateState {
  const commitSha = useSearchParams()?.get("sha") ?? "";
  const enabled = Boolean(systemId) && /^[0-9a-f]{40}$/.test(commitSha);
  const { repositoryId, isResolving } = useSystemRepositoryId(systemId);
  const gateQuery = useQuery({
    queryKey: ["pr-validation", systemId, commitSha, repositoryId],
    queryFn: () =>
      requestApi<GateVerdict>(
        withRepositoryId(
          "/systems/" +
            encodeURIComponent(systemId) +
            "/pr-validations?sha=" +
            encodeURIComponent(commitSha),
          repositoryId,
        ),
      ),
    enabled: enabled && !isResolving,
    retry: false,
    refetchInterval: (query) =>
      query.state.data?.status === "pending" ? 10000 : false,
  });
  return gateStateOf(enabled, gateQuery);
}

/**
 * Maps the gate query to a GateState. A 404 with reason no_run means the registry has no
 * Run for this commit, so the page falls back to the Run's own review.
 * @param enabled whether the query runs (a full SHA is in the URL)
 * @param query the query's data and error
 */
export function gateStateOf(
  enabled: boolean,
  query: { data?: GateVerdict; isError: boolean; error: Error | null },
): GateState {
  if (!enabled) return { kind: "idle" };
  if (query.data) return { kind: "verdict", verdict: query.data };
  if (query.isError && query.error) {
    return isNoRunError(query.error)
      ? { kind: "missing" }
      : { kind: "error", error: query.error };
  }
  return { kind: "loading" };
}

function isNoRunError(error: unknown) {
  return (
    error instanceof ApiError &&
    error.status === 404 &&
    errorReason(error.body) === NO_RUN_REASON
  );
}

function errorReason(body: string): unknown {
  try {
    const parsed: unknown = JSON.parse(body);
    return typeof parsed === "object" && parsed !== null && "reason" in parsed
      ? parsed.reason
      : undefined;
  } catch {
    return undefined;
  }
}

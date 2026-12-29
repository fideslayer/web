import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { ApiError, requestApi } from "../../../../../../api-client/apiClient";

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
  | { kind: "error" }
  | { kind: "missing" }
  | { kind: "verdict"; verdict: GateVerdict };

/**
 * Reads the registry gate verdict for the commit named by ?sha=. Without a full SHA the
 * query stays off and the state is "idle".
 * @param systemId
 * @param options.keepNoRun keep a cached no_run on mount instead of re-reading it
 */
export function useGateVerdictState(
  systemId: string,
  { keepNoRun = false }: { keepNoRun?: boolean } = {},
): GateState {
  const commitSha = useSearchParams()?.get("sha") ?? "";
  const enabled = Boolean(systemId) && /^[0-9a-f]{40}$/.test(commitSha);
  const gateQuery = useQuery({
    queryKey: ["pr-validation", systemId, commitSha],
    queryFn: () =>
      requestApi<GateVerdict>(
        "/systems/" +
          encodeURIComponent(systemId) +
          "/pr-validations?sha=" +
          encodeURIComponent(commitSha),
      ),
    enabled,
    retry: false,
    // CoverageSection reads this key first. With keepNoRun, a no_run 404 must not re-read on mount: that unmounts the page and loops.
    // Only a page whose parent already read this key sets keepNoRun.
    retryOnMount: (query) => !(keepNoRun && isNoRunError(query.state.error)),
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
  query: { data?: GateVerdict; isError: boolean; error: unknown },
): GateState {
  if (!enabled) return { kind: "idle" };
  if (query.data) return { kind: "verdict", verdict: query.data };
  if (query.isError)
    return isNoRunError(query.error) ? { kind: "missing" } : { kind: "error" };
  return { kind: "loading" };
}

export function isNoRunError(error: unknown) {
  return (
    error instanceof ApiError &&
    error.status === 404 &&
    errorReason(error.body) === "no_run"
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

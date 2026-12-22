import { isSpanContextValid, SpanStatusCode, trace } from "@opentelemetry/api";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { bestEffort } from "../../../agent/browser-telemetry";
import { systemApi, type GithubRepository } from "../../../api-modules/systems";
import { ApiError } from "../../../apiClient";
import { captureProductAnalyticsEvent } from "../../../product-analytics";
import { readEnforcementOffParams } from "./enforcement-off/enforcement-off-params";

/** The registry repository_id of the repository named in ?repository=, or undefined. */
export function repositoryIdOf(
  repositories: GithubRepository[],
  repository: string,
): string | undefined {
  const wanted = repository.toLowerCase();
  return repositories.find((item) => item.repository.toLowerCase() === wanted)
    ?.repository_id;
}

/** Records a failed list as an error span and warns. The warning still runs when telemetry throws. */
function reportListFailure(error: unknown) {
  const status = error instanceof ApiError ? error.status : null;
  let ids: { trace_id?: string; span_id?: string } = {};
  bestEffort(() => {
    const span = trace
      .getTracer("fideslayer-web")
      .startSpan("system.repositories.list_failed");
    if (status !== null) span.setAttribute("http.response.status_code", status);
    span.recordException(error instanceof Error ? error : String(error));
    span.setStatus({ code: SpanStatusCode.ERROR });
    const context = span.spanContext();
    if (isSpanContextValid(context))
      ids = { trace_id: context.traceId, span_id: context.spanId };
    span.end();
  });
  console.warn("System repository list failed", { status, ...ids });
  captureProductAnalyticsEvent("system_repository_list_failed");
}

/**
 * Resolves the repository in ?repository= to its registry repository_id. "resolving" is true
 * while the System's repository list loads, so callers wait before they send a request.
 * A list that fails after its retries gives no id, and "failed" is true. A 404 (no list route) is an empty list.
 * @param systemId
 */
export function useRepositoryId(systemId: string) {
  const repository = readEnforcementOffParams(useSearchParams()).repository;
  const enabled = Boolean(systemId) && Boolean(repository);
  const list = useQuery({
    queryKey: ["system-github-repositories", systemId, repository],
    queryFn: () =>
      systemApi
        .listGithubRepositories(systemId)
        .catch((error: unknown): GithubRepository[] => {
          reportListFailure(error);
          if (error instanceof ApiError && error.status === 404) return [];
          throw error;
        }),
    enabled,
    // The list stays for the page visit. A failed refetch keeps the last good data.
    staleTime: Infinity,
  });
  useEffect(() => {
    if (list.data && repository && !repositoryIdOf(list.data, repository))
      captureProductAnalyticsEvent("system_repository_not_linked");
  }, [list.data, repository]);
  return {
    repositoryId: list.data ? repositoryIdOf(list.data, repository) : undefined,
    resolving: enabled && !list.data && !list.isError,
    failed: list.isError,
  };
}

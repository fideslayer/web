import { useQuery } from "@tanstack/react-query";
import { context, SpanStatusCode, trace } from "@opentelemetry/api";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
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

/**
 * Resolves the repository in ?repository= to its registry repository_id. "resolving" is true
 * while the System's repository list loads, so callers wait before they send a request.
 * The list never errors: a failed list gives no id, and the request goes out without one.
 * A failed list and a name the System does not link send a product analytics event.
 * @param systemId
 */
export function useRepositoryId(systemId: string) {
  const repository = readEnforcementOffParams(useSearchParams()).repository;
  const enabled = Boolean(systemId) && Boolean(repository);
  const list = useQuery({
    queryKey: ["system-github-repositories", systemId],
    queryFn: () =>
      systemApi
        .listGithubRepositories(systemId)
        .catch((error: unknown): GithubRepository[] => {
          // The list request's span carries the trace: record the failure on it and log its ids.
          const span = trace.getSpan(context.active());
          const spanContext = span?.spanContext();
          if (span) {
            span.recordException(
              error instanceof Error ? error : new Error(String(error)),
            );
            span.setStatus({
              code: SpanStatusCode.ERROR,
              message: "System repository list failed",
            });
          }
          captureProductAnalyticsEvent("system_repository_list_failed");
          console.warn("System repository list failed", {
            status: error instanceof ApiError ? error.status : null,
            ...(spanContext
              ? { trace_id: spanContext.traceId, span_id: spanContext.spanId }
              : {}),
          });
          return [];
        }),
    enabled,
    // A failed background refetch would replace a good list with an empty one.
    staleTime: Infinity,
  });
  const repositoryId = list.data
    ? repositoryIdOf(list.data, repository)
    : undefined;
  useEffect(() => {
    if (!enabled || !list.data) return;
    // A name the System does not link sends no repository_id: dashboards watch it.
    if (repositoryId === undefined) {
      captureProductAnalyticsEvent("system_repository_not_linked");
    }
  }, [enabled, list.data, repositoryId]);
  return {
    repositoryId,
    resolving: enabled && !list.data,
  };
}

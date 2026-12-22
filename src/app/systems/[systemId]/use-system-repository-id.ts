import { isSpanContextValid, SpanStatusCode, trace } from "@opentelemetry/api";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { bestEffort } from "../../../agent/browser-telemetry";
import { systemApi, type GithubRepository } from "../../../api-modules/systems";
import { ApiError } from "../../../api-client/apiClient";
import { captureProductAnalyticsEvent } from "../../../product-analytics/product-analytics";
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

/** A network error, or a status that a new try may fix: 408, 429 and 5xx. */
function isTransient(error: unknown) {
  if (!(error instanceof ApiError)) return true;
  return error.status === 408 || error.status === 429 || error.status >= 500;
}

/** Records a failed list in its own error span, then warns. The warning still runs when telemetry throws. */
function reportListFailure(error: unknown) {
  const status = error instanceof ApiError ? error.status : null;
  const cause = status === null ? "network" : "http";
  let ids: { trace_id?: string; span_id?: string } = {};
  bestEffort(() => {
    const span = trace
      .getTracer("fideslayer-web")
      .startSpan("system.repositories.list_failed");
    if (status !== null) span.setAttribute("http.response.status_code", status);
    span.setAttribute("http.request.method", "GET");
    span.setAttribute(
      "url.template",
      "/systems/{system_id}/github-repositories",
    );
    span.recordException(error instanceof Error ? error : String(error));
    span.setStatus({ code: SpanStatusCode.ERROR });
    const context = span.spanContext();
    if (isSpanContextValid(context))
      ids = { trace_id: context.traceId, span_id: context.spanId };
    span.end();
  });
  console.warn("System repository list failed", { status, cause, ...ids });
  captureProductAnalyticsEvent("system_repository_list_failed");
}

/**
 * Resolves the repository in ?repository= to its registry repository_id. "resolving" is true
 * while the System's repository list loads, so callers wait before they send a request.
 * A transient failure is retried twice. A list that still fails gives no id and "failed" is true;
 * that failure is reported once, after the last try. A 404 (no list route) is an empty list, with no retry.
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
        .then((repositories) => {
          if (!repositoryIdOf(repositories, repository))
            captureProductAnalyticsEvent("system_repository_not_linked");
          return repositories;
        })
        .catch((error: unknown): GithubRepository[] => {
          if (error instanceof ApiError && error.status === 404) {
            reportListFailure(error);
            return [];
          }
          throw error;
        }),
    // Reporting here, not in queryFn, keeps one event per failed list, not one per try.
    retry: (failures, error) => {
      if (failures < 2 && isTransient(error)) return true;
      reportListFailure(error);
      return false;
    },
    enabled,
    // The list stays for the page visit. A failed refetch keeps the last good data.
    staleTime: Infinity,
  });
  return {
    repositoryId: list.data ? repositoryIdOf(list.data, repository) : undefined,
    resolving: enabled && !list.data && !list.isError,
    failed: list.isError,
  };
}

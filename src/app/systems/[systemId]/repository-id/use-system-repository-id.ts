import { isSpanContextValid, SpanStatusCode, trace } from "@opentelemetry/api";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { bestEffort } from "../../../../agent/browser-telemetry";
import {
  systemApi,
  type GithubRepository,
} from "../../../../api-modules/systems";
import { ApiError } from "../../../../api-client/apiClient";
import { captureProductAnalyticsEvent } from "../../../../product-analytics/product-analytics";
import {
  REPOSITORY_LIST_FAILED_SPAN,
  REPOSITORY_LIST_TEMPLATE,
} from "../../../../telemetry/repository-list-span";
import { readEnforcementOffParams } from "../enforcement-off/enforcement-off-params";

type TraceIds = { trace_id: string | null; span_id: string | null };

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

/** Records a failed list in its own error span, then logs it once with its trace ids. */
function reportListFailure(error: unknown) {
  const status = error instanceof ApiError ? error.status : null;
  const cause = status === null ? "network" : "http";
  let ids: TraceIds = { trace_id: null, span_id: null };
  bestEffort(() => {
    const span = trace
      .getTracer("fideslayer-web")
      .startSpan(REPOSITORY_LIST_FAILED_SPAN);
    if (status !== null) span.setAttribute("http.response.status_code", status);
    span.setAttribute("http.request.method", "GET");
    span.setAttribute("url.template", REPOSITORY_LIST_TEMPLATE);
    span.recordException(error instanceof Error ? error : String(error));
    span.setStatus({ code: SpanStatusCode.ERROR });
    const context = span.spanContext();
    if (isSpanContextValid(context))
      ids = { trace_id: context.traceId, span_id: context.spanId };
    span.end();
  });
  // Null ids: no valid span, so tracing is off for this failure.
  console.error("System repository list failed", {
    status,
    cause,
    ...ids,
  });
  captureProductAnalyticsEvent("system_repository_list_failed");
}

/**
 * Resolves the repository in ?repository= to its registry repository_id. "resolving" is true
 * while the System's repository list loads, so callers wait before they send a request.
 * A transient failure is retried twice. A list that still fails gives no id and "failed" is true;
 * that failure is reported once, after the last try. A 404 is a failure too, with no retry.
 * A caller then sends its request without repository_id: the registry refuses it when the
 * System links more than one repository.
 * @param systemId
 */
export function useRepositoryId(systemId: string) {
  const repository = readEnforcementOffParams(useSearchParams()).repository;
  const enabled = Boolean(systemId) && Boolean(repository);
  const list = useQuery({
    queryKey: ["system-github-repositories", systemId, repository],
    queryFn: () =>
      systemApi.listGithubRepositories(systemId).then((repositories) => {
        if (!repositoryIdOf(repositories, repository))
          captureProductAnalyticsEvent("system_repository_not_linked");
        return repositories;
      }),
    // Reporting here, not in queryFn, keeps one event per failed list, not one per try.
    retry: (failures, error) => {
      if (failures < 2 && isTransient(error)) return true;
      reportListFailure(error);
      return false;
    },
    enabled,
    // The list stays for the page visit. A failed refetch keeps the last good data.
    // A failed list is shared: a later mount neither fetches nor reports it again.
    retryOnMount: false,
    staleTime: Infinity,
  });
  return {
    repositoryId: list.data ? repositoryIdOf(list.data, repository) : undefined,
    resolving: enabled && !list.data && !list.isError,
    failed: list.isError,
  };
}

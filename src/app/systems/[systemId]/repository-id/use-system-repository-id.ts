import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { requestApi } from "../../../../api-client/apiClient";
import { captureProductAnalyticsEvent } from "../../../../product-analytics/product-analytics";

type LinkedRepository = { repository_id: string; repository: string };

// Each event goes out once per page load, however many callers mount the hook.
const sent = new Set<string>();

function sendOnce(name: string) {
  if (sent.has(name)) return;
  sent.add(name);
  captureProductAnalyticsEvent(name);
}

/**
 * Finds the repository_id of the ?repository= owner/name among the System's linked repositories.
 * Errors are not caught here, so a failed list is never cached as empty.
 * @param systemId
 */
export function useSystemRepositoryId(systemId: string): {
  repositoryId: string | undefined;
  isResolving: boolean;
} {
  const repository = useSearchParams()?.get("repository") ?? "";
  const enabled = Boolean(systemId) && Boolean(repository);
  const query = useQuery({
    queryKey: ["system-github-repositories", systemId],
    queryFn: () =>
      requestApi<LinkedRepository[]>(
        `/systems/${encodeURIComponent(systemId)}/github-repositories`,
      ),
    enabled,
    retry: false,
  });
  const wanted = repository.toLowerCase();
  const match = query.data?.find(
    (entry) => entry.repository.toLowerCase() === wanted,
  );
  const listFailed = enabled && query.isError;
  const notLinked = enabled && query.isSuccess && match === undefined;
  useEffect(() => {
    if (listFailed) sendOnce("system_repository_list_failed");
  }, [listFailed]);
  useEffect(() => {
    if (notLinked) sendOnce("system_repository_not_linked");
  }, [notLinked]);
  return {
    repositoryId: enabled ? match?.repository_id : undefined,
    isResolving: enabled && query.isLoading,
  };
}

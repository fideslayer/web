import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { requestApi } from "../../../../api-client/apiClient";

type LinkedRepository = { repository_id: string; repository: string };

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
  return {
    repositoryId: enabled ? match?.repository_id : undefined,
    isResolving: enabled && query.isLoading,
  };
}

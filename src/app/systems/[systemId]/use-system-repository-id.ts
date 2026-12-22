import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { systemApi, type GithubRepository } from "../../../api-modules/systems";
import { ApiError } from "../../../apiClient";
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
          console.warn("System repository list failed", {
            status: error instanceof ApiError ? error.status : null,
          });
          if (error instanceof ApiError && error.status === 404) return [];
          throw error;
        }),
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

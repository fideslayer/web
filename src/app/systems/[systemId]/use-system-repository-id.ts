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
 * The list never errors: a failed list gives no id, and the request goes out without one.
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
          console.warn("System repository list failed", {
            status: error instanceof ApiError ? error.status : null,
          });
          return [];
        }),
    enabled,
    // A failed background refetch would replace a good list with an empty one.
    staleTime: Infinity,
  });
  return {
    repositoryId: list.data ? repositoryIdOf(list.data, repository) : undefined,
    resolving: enabled && !list.data,
  };
}

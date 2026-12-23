import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import {
  systemApi,
  type GithubRepository,
} from "../../../../api-modules/systems";
import { readEnforcementOffParams } from "../enforcement-off/enforcement-off-params";
import {
  callRegistry,
  reportFailure,
  toRegistryFailure,
  RegistryFailure,
} from "./registry-failure";

/** The registry repository_id of the repository named in ?repository=, or undefined. */
export function repositoryIdOf(
  repositories: GithubRepository[],
  repository: string,
): string | undefined {
  const wanted = repository.toLowerCase();
  return repositories.find((item) => item.repository.toLowerCase() === wanted)
    ?.repository_id;
}

/** Any error with no HTTP status, or a status that a new try may fix: 408, 429 and 5xx. */
function isTransient({ status }: RegistryFailure) {
  return status === null || status === 408 || status === 429 || status >= 500;
}

/** Reads the list. A name that the System does not link is reported here, once per list. */
async function resolveRepository(systemId: string, repository: string) {
  const repositories = await callRegistry(() =>
    systemApi.listGithubRepositories(systemId),
  );
  const repositoryId = repositoryIdOf(repositories, repository);
  const unlinked = repositoryId
    ? null
    : reportFailure(
        "repositoryNotLinked",
        new RegistryFailure(
          "not_linked",
          null,
          "RepositoryNotLinked",
          "The System does not link this repository.",
        ),
      );
  return { repositoryId, unlinked };
}

/**
 * Resolves the repository in ?repository= to its registry repository_id. "resolving" is true
 * while the System's repository list loads, so callers wait before they send a request.
 * A transient failure is retried twice. A list that still fails gives no id and a "failure";
 * each failed fetch is reported once, after its last try. A 404 is a failure too, with no retry.
 * A name that the System does not link gives no id and "unlinked". In both cases a caller
 * sends its request without repository_id: the registry may refuse it when the commit or
 * System is ambiguous.
 * @param systemId
 */
export function useRepositoryId(systemId: string) {
  const repository = readEnforcementOffParams(useSearchParams()).repository;
  const enabled = Boolean(systemId) && Boolean(repository);
  const list = useQuery({
    queryKey: ["system-github-repositories", systemId, repository],
    queryFn: () => resolveRepository(systemId, repository),
    retry: (failures, error) => {
      const failure = toRegistryFailure(error);
      if (failures < 2 && isTransient(failure)) return true;
      reportFailure("repositoryList", failure);
      return false;
    },
    enabled,
    // The list stays for the page visit. A failed refetch keeps the last good data.
    // A failed list is shared: a later mount neither fetches nor reports it again.
    retryOnMount: false,
    staleTime: Infinity,
  });
  return {
    repository,
    repositoryId: list.data?.repositoryId,
    resolving: enabled && !list.data && !list.isError,
    failure: list.isError ? toRegistryFailure(list.error) : null,
    unlinked: list.data?.unlinked ?? null,
  };
}

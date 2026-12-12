export type ReleaseReviewResourceState = "error" | "loading" | "ready";

type ResourceQueryState = {
  data?: unknown;
  isError: boolean;
  isPending: boolean;
};

export function releaseReviewResourceState(
  queries: ResourceQueryState[],
): ReleaseReviewResourceState {
  // A failed background refetch keeps the loaded data, so only a query with no data is an error.
  if (queries.some((query) => query.isError && query.data === undefined))
    return "error";
  return queries.some((query) => query.isPending) ? "loading" : "ready";
}

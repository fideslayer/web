export type ReleaseReviewResourceState = "error" | "loading" | "ready";

type ResourceQueryState = {
  isError: boolean;
  isPending: boolean;
};

export function releaseReviewResourceState(
  queries: ResourceQueryState[],
): ReleaseReviewResourceState {
  if (queries.some((query) => query.isError)) return "error";
  return queries.some((query) => query.isPending) ? "loading" : "ready";
}

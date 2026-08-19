import type { Run } from "../../../../../api";

export const RUN_STATUSES = [
  "ready",
  "initializing",
  "running",
  "done",
  "blocked",
  "stopped",
  "failed",
] as const;

export function isRunStatus(
  status: string,
): status is (typeof RUN_STATUSES)[number] {
  return RUN_STATUSES.some((candidate) => candidate === status);
}

export type SystemRunHistoryFilters = {
  flowId: string;
  query: string;
  sort: "newest" | "oldest";
  status: "all" | Run["status"];
};

export function filterSystemRuns(
  runs: Run[],
  { flowId, query, sort, status }: SystemRunHistoryFilters,
): Run[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const direction = sort === "newest" ? -1 : 1;

  return runs
    .filter((run) => flowId === "all" || run.flow_id === flowId)
    .filter((run) => status === "all" || run.status === status)
    .filter(
      (run) =>
        !normalizedQuery ||
        run.id.toLocaleLowerCase().includes(normalizedQuery),
    )
    .sort(
      (left, right) =>
        direction *
        (new Date(left.created_at).getTime() -
          new Date(right.created_at).getTime()),
    );
}

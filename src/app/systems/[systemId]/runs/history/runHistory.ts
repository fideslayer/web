import type { Run } from "../../../../../api";
import { z } from "zod";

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

export const DEFAULT_SYSTEM_RUN_HISTORY_FILTERS: SystemRunHistoryFilters = {
  flowId: "all",
  query: "",
  sort: "newest",
  status: "all",
};

const runHistorySearchSchema = z.object({
  flow: z.string().max(200).optional(),
  query: z.string().max(200).optional(),
  sort: z.enum(["newest", "oldest"]).optional(),
  status: z.enum(["all", ...RUN_STATUSES]).optional(),
});

export function parseSystemRunHistoryFilters(
  searchParameters: URLSearchParams,
): SystemRunHistoryFilters {
  const result = runHistorySearchSchema.safeParse({
    flow: searchParameters.get("flow") ?? undefined,
    query: searchParameters.get("query") ?? undefined,
    sort: searchParameters.get("sort") ?? undefined,
    status: searchParameters.get("status") ?? undefined,
  });

  if (!result.success) return DEFAULT_SYSTEM_RUN_HISTORY_FILTERS;

  return {
    flowId: result.data.flow || DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.flowId,
    query: result.data.query || DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.query,
    sort: result.data.sort ?? DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.sort,
    status: result.data.status ?? DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.status,
  };
}

export function serializeSystemRunHistoryFilters({
  flowId,
  query,
  sort,
  status,
}: SystemRunHistoryFilters) {
  const searchParameters = new URLSearchParams();
  const normalizedQuery = query.trim();

  if (flowId !== DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.flowId)
    searchParameters.set("flow", flowId);
  if (normalizedQuery) searchParameters.set("query", normalizedQuery);
  if (status !== DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.status)
    searchParameters.set("status", status);
  if (sort !== DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.sort)
    searchParameters.set("sort", sort);

  return searchParameters;
}

export function hasActiveSystemRunHistoryFilters(
  filters: SystemRunHistoryFilters,
) {
  return serializeSystemRunHistoryFilters(filters).toString() !== "";
}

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

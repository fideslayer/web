import type { Run } from "../../../../../api";
import { z } from "zod";
import { archiveFilterSchema } from "./runHistoryArchive";
import { REVIEW_DECISIONS } from "./reviewDecisionOptions";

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
  archive: z.infer<typeof archiveFilterSchema>;
  attentionOnly: boolean;
  createdAfter: string;
  createdBefore: string;
  environmentKey: string;
  flowId: string;
  page: number;
  query: string;
  reviewDecision: "all" | "unreviewed" | NonNullable<Run["review_decision"]>;
  sort: "newest" | "oldest";
  status: "all" | Run["status"];
};

export const DEFAULT_SYSTEM_RUN_HISTORY_FILTERS: SystemRunHistoryFilters = {
  archive: "all",
  attentionOnly: false,
  createdAfter: "",
  createdBefore: "",
  environmentKey: "all",
  flowId: "all",
  page: 1,
  query: "",
  reviewDecision: "all",
  sort: "newest",
  status: "all",
};

const runHistorySearchSchema = z.object({
  archive: archiveFilterSchema.catch("all"),
  attention: z.enum(["1"]).optional(),
  createdAfter: z.string().date().optional(),
  createdBefore: z.string().date().optional(),
  environment: z.string().max(200).optional(),
  flow: z.string().max(200).optional(),
  page: z.coerce.number().int().positive().max(10_000).optional(),
  query: z.string().max(200).optional(),
  review: z.enum(["all", "unreviewed", ...REVIEW_DECISIONS]).optional(),
  sort: z.enum(["newest", "oldest"]).optional(),
  status: z.enum(["all", ...RUN_STATUSES]).optional(),
});

export function parseSystemRunHistoryFilters(
  searchParameters: URLSearchParams,
): SystemRunHistoryFilters {
  const result = runHistorySearchSchema.safeParse({
    archive: searchParameters.get("archive") ?? "all",
    attention: searchParameters.get("attention") ?? undefined,
    createdAfter: searchParameters.get("created_after") ?? undefined,
    createdBefore: searchParameters.get("created_before") ?? undefined,
    environment: searchParameters.get("environment") ?? undefined,
    flow: searchParameters.get("flow") ?? undefined,
    page: searchParameters.get("page") ?? undefined,
    query: searchParameters.get("query") ?? undefined,
    review: searchParameters.get("review") ?? undefined,
    sort: searchParameters.get("sort") ?? undefined,
    status: searchParameters.get("status") ?? undefined,
  });

  if (!result.success) return DEFAULT_SYSTEM_RUN_HISTORY_FILTERS;

  return {
    archive: result.data.archive,
    attentionOnly: result.data.attention === "1",
    createdAfter:
      result.data.createdAfter ??
      DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.createdAfter,
    createdBefore:
      result.data.createdBefore ??
      DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.createdBefore,
    environmentKey:
      result.data.environment ||
      DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.environmentKey,
    flowId: result.data.flow || DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.flowId,
    page: result.data.page ?? DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.page,
    query: result.data.query || DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.query,
    reviewDecision:
      result.data.review ?? DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.reviewDecision,
    sort: result.data.sort ?? DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.sort,
    status: result.data.status ?? DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.status,
  };
}

export function serializeSystemRunHistoryFilters({
  archive,
  attentionOnly,
  createdAfter,
  createdBefore,
  environmentKey,
  flowId,
  page,
  query,
  reviewDecision,
  sort,
  status,
}: SystemRunHistoryFilters) {
  const searchParameters = new URLSearchParams();
  const normalizedQuery = query.trim();
  if (archive !== "all") searchParameters.set("archive", archive);
  if (attentionOnly) searchParameters.set("attention", "1");
  if (createdAfter) searchParameters.set("created_after", createdAfter);
  if (createdBefore) searchParameters.set("created_before", createdBefore);
  if (environmentKey !== DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.environmentKey)
    searchParameters.set("environment", environmentKey);
  if (flowId !== DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.flowId)
    searchParameters.set("flow", flowId);
  if (page !== DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.page)
    searchParameters.set("page", String(page));
  if (normalizedQuery) searchParameters.set("query", normalizedQuery);
  if (reviewDecision !== DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.reviewDecision)
    searchParameters.set("review", reviewDecision);
  if (status !== DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.status)
    searchParameters.set("status", status);
  if (sort !== DEFAULT_SYSTEM_RUN_HISTORY_FILTERS.sort)
    searchParameters.set("sort", sort);

  return searchParameters;
}

export function hasActiveSystemRunHistoryFilters(
  filters: SystemRunHistoryFilters,
) {
  return (
    serializeSystemRunHistoryFilters({ ...filters, page: 1 }).toString() !== ""
  );
}

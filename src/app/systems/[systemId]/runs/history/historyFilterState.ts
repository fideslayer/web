import type { Run } from "../../../../../api";
import {
  createLoader,
  createParser,
  createSerializer,
  parseAsStringLiteral,
} from "nuqs";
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

export const REVIEW_DECISIONS = ["pass", "block", "exception"] as const;

export function isReviewDecision(
  decision: string,
): decision is (typeof REVIEW_DECISIONS)[number] {
  return REVIEW_DECISIONS.some((candidate) => candidate === decision);
}

export function isRunStatus(
  status: string,
): status is (typeof RUN_STATUSES)[number] {
  return RUN_STATUSES.some((candidate) => candidate === status);
}

export type SystemRunHistoryFilters = {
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

const boundedText = createParser({
  parse: (value) => (value && value.length <= 200 ? value : null),
  serialize: (value: string) => value,
});

const isoDate = createParser({
  parse: (value) => (z.string().date().safeParse(value).success ? value : null),
  serialize: (value: string) => value,
});

const historyPage = createParser({
  parse: (value) => {
    const page = /^\d+$/.test(value) ? Number(value) : 0;
    return page >= 1 && page <= 10_000 ? page : null;
  },
  serialize: String,
});

const attentionFlag = createParser<boolean>({
  parse: (value) => (value === "1" ? true : null),
  serialize: () => "1",
});

const defaults = DEFAULT_SYSTEM_RUN_HISTORY_FILTERS;

// Key order is the order of the serialized query string.
const runHistorySearchParsers = {
  attentionOnly: attentionFlag.withDefault(defaults.attentionOnly),
  createdAfter: isoDate.withDefault(defaults.createdAfter),
  createdBefore: isoDate.withDefault(defaults.createdBefore),
  environmentKey: boundedText.withDefault(defaults.environmentKey),
  flowId: boundedText.withDefault(defaults.flowId),
  page: historyPage.withDefault(defaults.page),
  query: boundedText.withDefault(defaults.query),
  reviewDecision: parseAsStringLiteral([
    "all",
    "unreviewed",
    ...REVIEW_DECISIONS,
  ] as const).withDefault(defaults.reviewDecision),
  status: parseAsStringLiteral(["all", ...RUN_STATUSES] as const).withDefault(
    defaults.status,
  ),
  sort: parseAsStringLiteral(["newest", "oldest"] as const).withDefault(
    defaults.sort,
  ),
};

const urlKeys = {
  attentionOnly: "attention",
  createdAfter: "created_after",
  createdBefore: "created_before",
  environmentKey: "environment",
  flowId: "flow",
  reviewDecision: "review",
} as const;

const loadRunHistoryFilters = createLoader(runHistorySearchParsers, {
  urlKeys,
});
const serializeRunHistoryFilters = createSerializer(runHistorySearchParsers, {
  urlKeys,
  clearOnDefault: true,
});

export function parseSystemRunHistoryFilters(
  searchParameters: URLSearchParams,
): SystemRunHistoryFilters {
  return loadRunHistoryFilters(searchParameters);
}

export function serializeSystemRunHistoryFilters(
  filters: SystemRunHistoryFilters,
) {
  return new URLSearchParams(
    serializeRunHistoryFilters({ ...filters, query: filters.query.trim() }),
  );
}

export function hasActiveSystemRunHistoryFilters(
  filters: SystemRunHistoryFilters,
) {
  return (
    serializeSystemRunHistoryFilters({ ...filters, page: 1 }).toString() !== ""
  );
}

import type { Flow, Run } from "../../../../../api";
import type { SystemRunHistoryFilters } from "./historyFilterState";

export function systemRunHistoryData(runs: Run[], flows: Flow[]) {
  const flowIds = new Set(flows.map((flow) => flow.id));
  const systemRuns = runs.filter((run) => flowIds.has(run.flow_id));
  const environmentKeys = [
    ...new Set(systemRuns.flatMap((run) => run.environment_key ?? [])),
  ].sort((left, right) => left.localeCompare(right));

  return { environmentKeys, systemRuns };
}

export function filterSystemRuns(
  runs: Run[],
  {
    createdAfter,
    createdBefore,
    environmentKey,
    flowId,
    query,
    reviewDecision,
    sort,
    status,
  }: SystemRunHistoryFilters,
): Run[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const direction = sort === "newest" ? -1 : 1;

  return runs
    .filter(
      (run) => !createdAfter || run.created_at.slice(0, 10) >= createdAfter,
    )
    .filter(
      (run) => !createdBefore || run.created_at.slice(0, 10) <= createdBefore,
    )
    .filter(
      (run) =>
        environmentKey === "all" || run.environment_key === environmentKey,
    )
    .filter((run) => flowId === "all" || run.flow_id === flowId)
    .filter((run) =>
      reviewDecision === "all"
        ? true
        : reviewDecision === "unreviewed"
          ? run.review_decision === null
          : run.review_decision === reviewDecision,
    )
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

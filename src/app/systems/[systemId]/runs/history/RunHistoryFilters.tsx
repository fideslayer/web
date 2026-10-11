import { Checkbox, Paper, Select, SimpleGrid, TextInput } from "@mantine/core";
import type { Flow } from "../../../../../api";
import { useTranslation } from "../../../../../i18n";
import { runStatusLabel } from "../../../../../runStatus";
import {
  DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
  hasActiveSystemRunHistoryFilters,
  isRunStatus,
  RUN_STATUSES,
  type SystemRunHistoryFilters,
} from "./historyFilterState";
import {
  isReviewDecisionSelection,
  reviewDecisionOptions,
} from "./reviewDecisionOptions";
import { RunHistoryDateRangeFilters } from "./RunHistoryDateRangeFilters";
import { RunHistoryResetButton } from "./RunHistoryResetButton";
import { RunHistoryArchiveFilter } from "./RunHistoryArchiveFilter";

type RunHistoryFiltersProps = {
  environmentKeys: string[];
  filters: SystemRunHistoryFilters;
  flows: Flow[];
  onChange: (
    update: (current: SystemRunHistoryFilters) => SystemRunHistoryFilters,
  ) => void;
};
export function RunHistoryFilters({
  environmentKeys,
  filters,
  flows,
  onChange,
}: RunHistoryFiltersProps) {
  const { t } = useTranslation();

  return (
    <Paper
      component="form"
      className="settings-card"
      p="md"
      withBorder
      onSubmit={(event) => event.preventDefault()}
    >
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        <RunHistoryArchiveFilter
          value={filters.archive}
          onChange={(archive) =>
            onChange((current) => ({ ...current, archive }))
          }
        />
        <RunHistoryDateRangeFilters
          createdAfter={filters.createdAfter}
          createdBefore={filters.createdBefore}
          onCreatedAfterChange={(createdAfter) =>
            onChange((current) => ({ ...current, createdAfter }))
          }
          onCreatedBeforeChange={(createdBefore) =>
            onChange((current) => ({ ...current, createdBefore }))
          }
        />
        <Checkbox
          checked={filters.attentionOnly}
          label={t("ui.system.filterAttentionRequired")}
          onChange={(event) =>
            onChange((current) => ({
              ...current,
              attentionOnly: event.currentTarget.checked,
            }))
          }
        />
        <TextInput
          label={t("ui.system.filterRuns")}
          value={filters.query}
          onChange={(event) =>
            onChange((current) => ({
              ...current,
              query: event.currentTarget.value,
            }))
          }
        />
        <Select
          data={[
            { value: "all", label: t("ui.system.allFlows") },
            ...flows.map((flow) => ({ value: flow.id, label: flow.name })),
          ]}
          label={t("ui.system.filterFlow")}
          value={filters.flowId}
          onChange={(flowId) => {
            if (flowId) onChange((current) => ({ ...current, flowId }));
          }}
        />
        <Select
          data={[
            { value: "all", label: t("ui.system.allEnvironments") },
            ...environmentKeys.map((environmentKey) => ({
              value: environmentKey,
              label: environmentKey,
            })),
          ]}
          label={t("ui.system.filterEnvironment")}
          value={filters.environmentKey}
          onChange={(environmentKey) => {
            if (environmentKey)
              onChange((current) => ({ ...current, environmentKey }));
          }}
        />
        <Select
          data={[
            { value: "all", label: t("ui.system.allStatuses") },
            ...RUN_STATUSES.map((status) => ({
              value: status,
              label: runStatusLabel[status],
            })),
          ]}
          label={t("ui.system.filterStatus")}
          value={filters.status}
          onChange={(status) => {
            if (status === "all" || (status && isRunStatus(status)))
              onChange((current) => ({ ...current, status }));
          }}
        />
        <Select
          data={reviewDecisionOptions(t)}
          label={t("ui.system.filterReviewDecision")}
          value={filters.reviewDecision}
          onChange={(reviewDecision) => {
            if (isReviewDecisionSelection(reviewDecision))
              onChange((current) => ({ ...current, reviewDecision }));
          }}
        />
        <Select
          data={[
            { value: "newest", label: t("ui.system.newestFirst") },
            { value: "oldest", label: t("ui.system.oldestFirst") },
          ]}
          label={t("ui.system.sortRuns")}
          value={filters.sort}
          onChange={(sort) => {
            if (sort === "newest" || sort === "oldest")
              onChange((current) => ({ ...current, sort }));
          }}
        />
      </SimpleGrid>
      <RunHistoryResetButton
        disabled={!hasActiveSystemRunHistoryFilters(filters)}
        onReset={() => onChange(() => DEFAULT_SYSTEM_RUN_HISTORY_FILTERS)}
      />
    </Paper>
  );
}

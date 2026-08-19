import { Paper, Select, SimpleGrid, TextInput } from "@mantine/core";
import type { Dispatch, SetStateAction } from "react";
import type { Flow } from "../../../../../api";
import { useTranslation } from "../../../../../i18n";
import { runStatusLabel } from "../../../../../runStatus";
import {
  isRunStatus,
  RUN_STATUSES,
  type SystemRunHistoryFilters,
} from "./runHistory";

type RunHistoryFiltersProps = {
  filters: SystemRunHistoryFilters;
  flows: Flow[];
  setFilters: Dispatch<SetStateAction<SystemRunHistoryFilters>>;
};

export function RunHistoryFilters({
  filters,
  flows,
  setFilters,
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
        <TextInput
          label={t("ui.system.filterRuns")}
          value={filters.query}
          onChange={(event) =>
            setFilters((current) => ({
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
            if (flowId) setFilters((current) => ({ ...current, flowId }));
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
              setFilters((current) => ({ ...current, status }));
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
              setFilters((current) => ({ ...current, sort }));
          }}
        />
      </SimpleGrid>
    </Paper>
  );
}

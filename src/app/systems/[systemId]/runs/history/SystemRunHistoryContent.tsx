import type { Flow, Run } from "../../../../../api";
import type { SystemRunHistoryFilters } from "./filters/historyFilterState";
import { AttentionRunHistoryNotice } from "./attention/AttentionRunHistoryNotice";
import { HistoryPager } from "./pagination/HistoryPager";
import { paginateRunHistory } from "./pagination/runHistoryPagination";
import { RunHistoryEmptyState } from "./entries/RunHistoryEmptyState";
import { RunHistoryEntries } from "./entries/RunHistoryEntries";
import { RunHistoryFilters } from "./filters/RunHistoryFilters";
import { RunHistoryResultControls } from "./pagination/RunHistoryResultControls";

type SystemRunHistoryContentProperties = {
  environmentKeys: string[];
  filters: SystemRunHistoryFilters;
  flows: Flow[];
  newFlowPath: string | null;
  onClearFilters: () => void;
  onFiltersChange: (
    update: (current: SystemRunHistoryFilters) => SystemRunHistoryFilters,
  ) => void;
  onPageChange: (page: number) => void;
  page: number;
  pageCount: number;
  returnTo: string;
  runs: Run[];
  runsPath: string;
  systemId: string;
  systemRuns: Run[];
  workspaceId: string | undefined;
  workspaceName: string | undefined;
};

export function SystemRunHistoryContent({
  environmentKeys,
  filters,
  flows,
  newFlowPath,
  onClearFilters,
  onFiltersChange,
  onPageChange,
  page,
  pageCount,
  returnTo,
  runs,
  runsPath,
  systemId,
  systemRuns,
  workspaceId,
  workspaceName,
}: SystemRunHistoryContentProperties) {
  return (
    <>
      <RunHistoryFilters
        environmentKeys={environmentKeys}
        filters={filters}
        flows={flows}
        onChange={onFiltersChange}
      />
      <AttentionRunHistoryNotice attentionOnly={filters.attentionOnly} />
      <RunHistoryResultControls
        flows={flows}
        page={page}
        pageCount={pageCount}
        runs={runs}
      />
      {runs.length > 0 ? (
        <HistoryPager
          onPageChange={onPageChange}
          page={page}
          pageCount={pageCount}
        />
      ) : null}
      <RunHistoryEntries
        flows={flows}
        runs={paginateRunHistory(runs, page)}
        returnTo={returnTo}
        systemId={systemId}
        workspaceId={workspaceId}
        workspaceName={workspaceName}
      />
      {runs.length === 0 ? (
        <RunHistoryEmptyState
          hasFlows={flows.length > 0}
          hasRecordedRuns={systemRuns.length > 0}
          newFlowPath={newFlowPath}
          onClearFilters={onClearFilters}
          runsPath={runsPath}
        />
      ) : null}
    </>
  );
}

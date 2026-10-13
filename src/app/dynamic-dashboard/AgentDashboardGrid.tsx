import { useAgent, UseAgentUpdate } from "@copilotkit/react-core/v2";
import { useRef, useState, type ReactNode } from "react";
import { useTranslation } from "../../i18n";
import { selectSystem } from "../../features/system-navigation/system-navigation-slice";
import { useAppDispatch } from "../hooks";
import { DynamicDashboardGrid } from "./DynamicDashboardGrid";
import { readDashboard } from "./dashboard-state";
import {
  useCurrentWorkspaceContext,
  useSelectedSystem,
  useSelectedSystemContext,
} from "./use-selected-system";
import { useSystemsPresentation } from "./use-systems-presentation";
import { SystemsContextBar } from "./SystemsContextBar";
import {
  filterSystemsPicker,
  normalizeSystemsPickerQuery,
} from "./systems-picker-search";
import { systemsPickerRegions } from "./systems-picker-regions";

/** The mounted grid/chat never changes identity when a temporary view opens. */
export function AgentDashboardGrid({ children }: { children: ReactNode }) {
  const { agent, isReady } = useAgent({
    agentId: "default",
    updates: [UseAgentUpdate.OnStateChanged, UseAgentUpdate.OnRunStatusChanged],
  });
  const { t, locale } = useTranslation();
  const dispatch = useAppDispatch();
  useSelectedSystemContext();
  useCurrentWorkspaceContext();
  const selection = useSelectedSystem();
  const picker = useSystemsPresentation(selection.workspaceId);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    id: "",
    page: 0,
    query: "",
  });
  const id = picker.presentation?.id ?? "";
  const normalizedSearch = normalizeSystemsPickerQuery(search, locale);
  const filteredSystems = filterSystemsPicker(
    selection.systems,
    search,
    locale,
  );
  const pages = Math.max(1, Math.ceil(filteredSystems.length / 8));
  const updateSearch = (query: string) => {
    setSearch(query);
    setPagination({
      id,
      page: 0,
      query: normalizeSystemsPickerQuery(query, locale),
    });
  };
  const page =
    pagination.id === id && pagination.query === normalizedSearch
      ? Math.min(pagination.page, pages - 1)
      : 0;
  const current = useRef({ selection, id, threadId: agent.threadId });
  current.current = { selection, id, threadId: agent.threadId };
  const choose = (systemId: string) => {
    const now = current.current;
    if (
      now.id !== id ||
      now.threadId !== agent.threadId ||
      now.selection.workspaceId !== selection.workspaceId ||
      !now.selection.systems.some(({ id: system }) => system === systemId)
    )
      return;
    dispatch(selectSystem(systemId));
    void picker.close();
  };
  const regions = systemsPickerRegions({
    systems: filteredSystems,
    selectedId: selection.selected?.id,
    page,
    pages,
    searchActive: Boolean(normalizedSearch),
    status: selection.query.isError
      ? "error"
      : selection.query.isSuccess
        ? "success"
        : "loading",
    onSelect: choose,
    onClearSearch: () => updateSearch(""),
    onPage: (next) =>
      setPagination({ id, page: next, query: normalizedSearch }),
    onRetry: () => {
      void selection.query.refetch();
    },
    t,
  });
  return (
    <div className="systems-dashboard">
      <SystemsContextBar
        name={selection.selected?.name}
        open={Boolean(id)}
        canShow={picker.canShow}
        pending={picker.pending}
        failed={picker.failed}
        search={search}
        filteredCount={filteredSystems.length}
        totalCount={selection.systems.length}
        page={page}
        pages={pages}
        onSearchChange={updateSearch}
        onShow={() => {
          void picker.show();
        }}
        onClose={() => {
          void picker.close();
        }}
        onClear={() => dispatch(selectSystem(null))}
      />
      <DynamicDashboardGrid
        blocks={isReady ? readDashboard(agent.state) : []}
        takeover={{
          open: Boolean(id),
          focus: "preserve",
          regions,
          onOpenChange: (open) => {
            if (!open) void picker.close();
          },
        }}
      >
        {children}
      </DynamicDashboardGrid>
    </div>
  );
}

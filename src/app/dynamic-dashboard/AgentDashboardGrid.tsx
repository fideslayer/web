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
import { systemsPickerRegions } from "./systems-picker-regions";

/** The mounted grid/chat never changes identity when a temporary view opens. */
export function AgentDashboardGrid({ children }: { children: ReactNode }) {
  const { agent, isReady } = useAgent({
    agentId: "default",
    updates: [UseAgentUpdate.OnStateChanged, UseAgentUpdate.OnRunStatusChanged],
  });
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  useSelectedSystemContext();
  useCurrentWorkspaceContext();
  const selection = useSelectedSystem();
  const picker = useSystemsPresentation(selection.workspaceId);
  const [pagination, setPagination] = useState({ id: "", page: 0 });
  const id = picker.presentation?.id ?? "";
  const pages = Math.max(1, Math.ceil(selection.systems.length / 8));
  const page = pagination.id === id ? Math.min(pagination.page, pages - 1) : 0;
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
    systems: selection.systems,
    selectedId: selection.selected?.id,
    page,
    pages,
    status: selection.query.isError
      ? "error"
      : selection.query.isSuccess
        ? "success"
        : "loading",
    onSelect: choose,
    onPage: (next) => setPagination({ id, page: next }),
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
        page={page}
        pages={pages}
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

import { RUN_HISTORY_TRANSLATIONS } from "../run-history/run-history.translation";
import { RUN_DELETE_CONFIRMATION_TRANSLATIONS } from "./run-delete-confirmation.translation";
import { SYSTEM_RUN_HISTORY_RESOURCE_STATE_TRANSLATIONS } from "../run-history/system-run-history-resource-state.translation";
import { SYSTEM_RUNS_RESOURCE_STATE_TRANSLATIONS } from "../resource-state/system-runs-resource-state.translation";

export const RUNS_TRANSLATIONS = {
  en: {
    "ui.runs.title": "Runs",
    "ui.runs.showArchived": "Show archived ({count})",
    "ui.runs.none": "No runs yet.",
    "ui.runs.noActive": "No active runs.",
    "ui.runs.agent": "agent {score}",
    "ui.runs.agentLabel": "agent",
    "ui.runs.agents": "agents",
    "ui.runs.archived": "archived",
    "ui.runs.flows": "Flows",
    "ui.runs.viewFlow": "View Flow: {name}",
    "ui.runs.delete": "Delete run",
    ...RUN_DELETE_CONFIRMATION_TRANSLATIONS.en,
    "ui.runs.executeLocal": "Run with my local agent",
    "ui.runs.executeRemote": "Run remotely",
    "ui.workspaceRuns.description":
      "Every Run in this workspace, newest first.",
    "ui.workspaceRuns.newRun": "New run",
    "ui.workspaceRuns.loading": "Loading Runs…",
    "ui.system.runsEyebrow": "System activity",
    "ui.system.runsTitle": "System Runs",
    "ui.system.runsDescription":
      "Start, review, and monitor Runs for this System.",
    ...SYSTEM_RUNS_RESOURCE_STATE_TRANSLATIONS.en,
    "ui.system.runHistory": "Run history",
    "ui.system.runHistoryDescription":
      "Browse every Run for this System with filters and sorting.",
    "ui.system.backToRuns": "Back to System Runs",
    "ui.system.filterRuns": "Search Run ID or Flow",
    "ui.system.filterFlow": "Flow",
    "ui.system.filterStatus": "Status",
    "ui.system.sortRuns": "Sort by",
    "ui.system.allFlows": "All Flows",
    "ui.system.allStatuses": "All statuses",
    "ui.system.newestFirst": "Newest first",
    "ui.system.oldestFirst": "Oldest first",
    "ui.system.noRuns": "No Runs match these filters.",
    ...SYSTEM_RUN_HISTORY_RESOURCE_STATE_TRANSLATIONS.en,
    ...RUN_HISTORY_TRANSLATIONS.en,
  },
} as const;
export type RunsTranslationKey = keyof typeof RUNS_TRANSLATIONS.en;

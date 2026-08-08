import type { Flow, Run, Schedule, Validation, WorkspaceReport } from "../api";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import type { UserSystemRecord } from "../components/SettingsPage/systemPreferences";
import type { WorkspaceTransferFile } from "../workspaceTransfer";

export type AppState = {
  createSystem: (draft: SystemCreateDraft) => Promise<string>;
  exportWorkspace: () => WorkspaceTransferFile;
  importWorkspace: (snapshot: WorkspaceTransferFile) => Promise<void>;
  error: string | null;
  flows: Flow[];
  reports: WorkspaceReport[];
  validations: Validation[];
  refresh: () => Promise<void>;
  runs: Run[];
  schedules: Schedule[];
  selectRun: (runId: string) => void;
  selectedSystemId: string | null;
  selectedFlowForRun: (runId: string) => Flow | null;
  setSelectedSystemId: (systemId: string | null) => void;
  showArchivedRuns: boolean;
  startRun: (flowId: string) => Promise<void>;
  setShowArchivedRuns: (showArchived: boolean) => void;
  systemRecords: UserSystemRecord[];
  systemEnvironments: EnvironmentPromptDraft[];
  setTheme: (theme: "light" | "dark") => void;
  theme: "light" | "dark";
};

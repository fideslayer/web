import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import type { SystemRecord } from "../systems";
import type { WorkspaceTransferFile } from "../workspaceTransfer";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";

export type AppState = {
  createSystem: (draft: SystemCreateDraft) => Promise<string>;
  exportWorkspace: () => WorkspaceTransferFile;
  importWorkspace: (snapshot: WorkspaceTransferFile) => Promise<void>;
  selectedSystemId: string | null;
  setSelectedSystemId: (systemId: string | null) => void;
  systemRecords: SystemRecord[];
  systemEnvironments: EnvironmentPromptDraft[];
  setTheme: (theme: "light" | "dark") => void;
  theme: "light" | "dark";
};

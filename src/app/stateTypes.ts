import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import type { SystemCreateDraft } from "./systemCreate";
import type { UserSystemRecord } from "../components/SettingsPage/systemPreferences";
import type { WorkspaceTransferFile } from "../workspaceTransfer";

export type AppState = {
  createSystem: (draft: SystemCreateDraft) => Promise<string>;
  exportWorkspace: () => WorkspaceTransferFile;
  importWorkspace: (snapshot: WorkspaceTransferFile) => Promise<void>;
  selectedSystemId: string | null;
  setSelectedSystemId: (systemId: string | null) => void;
  systemRecords: UserSystemRecord[];
  systemEnvironments: EnvironmentPromptDraft[];
  setTheme: (theme: "light" | "dark") => void;
  theme: "light" | "dark";
};

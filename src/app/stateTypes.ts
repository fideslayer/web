import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import type { SystemCreateResult } from "./queries/workspaceData";
import type { WorkspaceTransferFile } from "../workspaceTransfer";

export type AppState = {
  createSystem: (draft: SystemCreateDraft) => Promise<SystemCreateResult>;
  exportWorkspace: () => WorkspaceTransferFile;
  importWorkspace: (snapshot: WorkspaceTransferFile) => Promise<void>;
  selectedSystemId: string | null;
  setSelectedSystemId: (systemId: string | null) => void;
  setTheme: (theme: "light" | "dark") => void;
  theme: "light" | "dark";
};

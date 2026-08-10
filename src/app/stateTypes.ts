import type { WorkspaceTransferFile } from "../workspaceTransfer";

export type AppState = {
  exportWorkspace: () => WorkspaceTransferFile;
  importWorkspace: (snapshot: WorkspaceTransferFile) => Promise<void>;
  selectedSystemId: string | null;
  setSelectedSystemId: (systemId: string | null) => void;
  setTheme: (theme: "light" | "dark") => void;
  theme: "light" | "dark";
};

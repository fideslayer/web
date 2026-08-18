import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import type { SystemCreateResult } from "./queries/workspaceData";
export type AppState = {
  createSystem: (draft: SystemCreateDraft) => Promise<SystemCreateResult>;
  exportWorkspace: () => Promise<unknown>;
  importWorkspace: (snapshot: unknown) => Promise<void>;
  selectedSystemId: string | null;
  setSelectedSystemId: (systemId: string | null) => void;
  setTheme: (theme: "light" | "dark") => void;
  theme: "light" | "dark";
};

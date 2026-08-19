import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import type { RegistryWorkspaceImportPlan } from "../workspaceImportPlan";
import type { SystemCreateResult } from "./queries/workspaceData";

export type AppState = {
  createSystem: (draft: SystemCreateDraft) => Promise<SystemCreateResult>;
  decideWorkspaceImport: (
    planId: string,
    decision: "approve" | "deny",
  ) => Promise<unknown>;
  exportWorkspace: () => Promise<unknown>;
  planWorkspaceImport: (
    document: unknown,
  ) => Promise<RegistryWorkspaceImportPlan>;
  selectedSystemId: string | null;
  setSelectedSystemId: (systemId: string | null) => void;
  setTheme: (theme: "light" | "dark") => void;
  theme: "light" | "dark";
};

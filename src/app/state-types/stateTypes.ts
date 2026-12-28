import type { SystemCreateDraft } from "../../components/SettingsPage/SystemCreateModal";
import type { RegistryWorkspaceImportPlan } from "../../workspace-import/workspaceImportPlan";
import type { SystemCreateResult } from "../queries/workspaceData";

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
  setTheme: (theme: "light" | "dark") => void;
  theme: "light" | "dark";
};

import type { Flow } from "./api";
import type { EnvironmentPromptDraft } from "./components/RunSetupPage/runEnvironment";
import type { UserSystemRecord } from "./components/SettingsPage/systemPreferences";

const WORKSPACE_TRANSFER_VERSION = 1;

export interface WorkspaceTransferFile {
  format: "fideslayer-workspace";
  version: typeof WORKSPACE_TRANSFER_VERSION;
  exported_at: string;
  flows: Flow[];
  environments: EnvironmentPromptDraft[];
  systems: UserSystemRecord[];
}

export function createWorkspaceTransferFile(
  input: Omit<WorkspaceTransferFile, "format" | "version" | "exported_at">,
): WorkspaceTransferFile {
  return {
    format: "fideslayer-workspace",
    version: WORKSPACE_TRANSFER_VERSION,
    exported_at: new Date().toISOString(),
    ...input,
  };
}

export function downloadWorkspaceTransferFile(snapshot: WorkspaceTransferFile) {
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `fideslayer-workspace-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function parseWorkspaceTransferFile(
  value: unknown,
): WorkspaceTransferFile {
  if (
    !isRecord(value) ||
    value.format !== "fideslayer-workspace" ||
    value.version !== WORKSPACE_TRANSFER_VERSION
  ) {
    throw new Error("This is not a supported FidesLayer workspace export.");
  }
  if (
    !Array.isArray(value.flows) ||
    !Array.isArray(value.environments) ||
    !Array.isArray(value.systems)
  ) {
    throw new Error(
      "The workspace export is missing flows, environments, or systems.",
    );
  }
  return {
    format: "fideslayer-workspace",
    version: WORKSPACE_TRANSFER_VERSION,
    exported_at:
      typeof value.exported_at === "string"
        ? value.exported_at
        : new Date(0).toISOString(),
    flows: value.flows as Flow[],
    environments: value.environments as EnvironmentPromptDraft[],
    systems: value.systems as UserSystemRecord[],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

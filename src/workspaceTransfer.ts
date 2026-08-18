import type { Flow } from "./api";
import type { EnvironmentPromptDraft } from "./components/RunSetupPage/runEnvironment";
import type { SystemRecord } from "./systems";

const WORKSPACE_TRANSFER_VERSION = 2;

export interface WorkspaceSystemTransfer {
  system: {
    name: string;
  };
  flows: Array<{
    name: string;
    skill: string;
  }>;
  environments: Array<{
    name: string;
    prompt: string;
  }>;
}

export interface WorkspaceTransferFile {
  format: "fideslayer-workspace";
  version: typeof WORKSPACE_TRANSFER_VERSION;
  exported_at: string;
  systems: WorkspaceSystemTransfer[];
}

export interface WorkspaceTransferInput {
  systems: SystemRecord[];
  flows: Flow[];
  environments: EnvironmentPromptDraft[];
}

export function createWorkspaceTransferFile(
  input: WorkspaceTransferInput,
): WorkspaceTransferFile {
  return {
    format: "fideslayer-workspace",
    version: WORKSPACE_TRANSFER_VERSION,
    exported_at: new Date().toISOString(),
    systems: input.systems.map((system) => ({
      system: { name: system.name },
      flows: input.flows
        .filter(({ system_id }) => system_id === system.id)
        .map(({ name, skill }) => ({ name, skill })),
      environments: input.environments
        .filter((environment) => environment.systemId === system.id)
        .map(({ name, prompt }) => ({ name, prompt })),
    })),
  };
}

export function resolveWorkspaceSystemTransfer(
  transfer: WorkspaceSystemTransfer,
  systemId: string,
  systemIndex: number,
): {
  environments: EnvironmentPromptDraft[];
  flows: Omit<Flow, "id" | "created_at">[];
} {
  return {
    environments: transfer.environments.map(
      (environment, environmentIndex) => ({
        ...environment,
        id: `import-${systemIndex}-${environmentIndex}`,
        systemId,
        systemName: transfer.system.name,
      }),
    ),
    flows: transfer.flows.map((flow) => ({ ...flow, system_id: systemId })),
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
    value.version !== WORKSPACE_TRANSFER_VERSION ||
    !Array.isArray(value.systems) ||
    !value.systems.every(isWorkspaceSystemTransfer)
  ) {
    throw new Error("This is not a supported FidesLayer workspace export.");
  }
  return {
    format: "fideslayer-workspace",
    version: WORKSPACE_TRANSFER_VERSION,
    exported_at:
      typeof value.exported_at === "string"
        ? value.exported_at
        : new Date(0).toISOString(),
    systems: value.systems.map(({ system, flows, environments }) => ({
      system: { name: system.name },
      flows: flows.map(({ name, skill }) => ({ name, skill })),
      environments: environments.map(({ name, prompt }) => ({ name, prompt })),
    })),
  };
}

function isWorkspaceSystemTransfer(
  value: unknown,
): value is WorkspaceSystemTransfer {
  return (
    isRecord(value) &&
    isRecord(value.system) &&
    typeof value.system.name === "string" &&
    Array.isArray(value.flows) &&
    value.flows.every(isFlowTransfer) &&
    Array.isArray(value.environments) &&
    value.environments.every(isEnvironmentTransfer)
  );
}

function isFlowTransfer(
  value: unknown,
): value is WorkspaceSystemTransfer["flows"][number] {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    typeof value.skill === "string"
  );
}

function isEnvironmentTransfer(
  value: unknown,
): value is WorkspaceSystemTransfer["environments"][number] {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    typeof value.prompt === "string"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

interface WorkspaceTransferFlow {
  name: string;
  skill: string;
}

interface WorkspaceTransferEnvironment {
  prompt: string;
}

export interface WorkspaceTransferSystem {
  name: string;
  flows: WorkspaceTransferFlow[];
  environments: Record<string, WorkspaceTransferEnvironment>;
}

export interface WorkspaceTransfer {
  version: 2;
  systems: WorkspaceTransferSystem[];
}

const transferError = () =>
  new Error("Choose a Registry version 2 workspace export.");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseFlow(value: unknown): WorkspaceTransferFlow {
  if (
    !isRecord(value) ||
    typeof value.name !== "string" ||
    typeof value.skill !== "string"
  ) {
    throw transferError();
  }
  return { name: value.name, skill: value.skill };
}

function parseEnvironment(value: unknown): WorkspaceTransferEnvironment {
  if (!isRecord(value) || typeof value.prompt !== "string") {
    throw transferError();
  }
  return { prompt: value.prompt };
}

function parseSystem(value: unknown): WorkspaceTransferSystem {
  if (
    !isRecord(value) ||
    typeof value.name !== "string" ||
    !Array.isArray(value.flows) ||
    !isRecord(value.environments)
  ) {
    throw transferError();
  }
  return {
    name: value.name,
    flows: value.flows.map(parseFlow),
    environments: Object.fromEntries(
      Object.entries(value.environments).map(([key, environment]) => [
        key,
        parseEnvironment(environment),
      ]),
    ),
  };
}

export function parseWorkspaceTransfer(value: unknown): WorkspaceTransfer {
  if (
    !isRecord(value) ||
    value.version !== 2 ||
    !Array.isArray(value.systems)
  ) {
    throw transferError();
  }
  return { version: 2, systems: value.systems.map(parseSystem) };
}

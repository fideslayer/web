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
    typeof value.skill !== "string" ||
    value.skill.trim().length === 0
  ) {
    throw transferError();
  }
  return { name: value.name.trim(), skill: value.skill.trim() };
}

function parseEnvironment(value: unknown): WorkspaceTransferEnvironment {
  if (
    !isRecord(value) ||
    typeof value.prompt !== "string" ||
    value.prompt.trim().length === 0
  ) {
    throw transferError();
  }
  return { prompt: value.prompt.trim() };
}

function parseSystem(value: unknown): WorkspaceTransferSystem {
  if (
    !isRecord(value) ||
    typeof value.name !== "string" ||
    value.name.trim().length === 0 ||
    !Array.isArray(value.flows) ||
    !isRecord(value.environments)
  ) {
    throw transferError();
  }
  return {
    name: value.name.trim(),
    flows: value.flows.map(parseFlow),
    environments: Object.fromEntries(
      Object.entries(value.environments).map(([rawKey, environment]) => {
        const key = rawKey.trim();
        if (key.length === 0) throw transferError();
        return [key, parseEnvironment(environment)];
      }),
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

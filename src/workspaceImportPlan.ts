import {
  parseWorkspaceTransfer,
  type WorkspaceTransferSystem,
} from "./workspaceImportTransfer";

export {
  parseWorkspaceTransfer,
  type WorkspaceTransfer,
} from "./workspaceImportTransfer";

type ImportStatus = "add" | "conflict" | "existing" | "unchanged" | "update";

export interface WorkspaceImportPlan {
  systems: {
    name: string;
    status: Extract<ImportStatus, "add" | "existing">;
  }[];
  flows: { name: string; status: "add"; systemName: string }[];
  environments: {
    currentSystemName?: string;
    key: string;
    status: Extract<ImportStatus, "add" | "conflict" | "unchanged" | "update">;
    systemName: string;
  }[];
  summary: { additions: number; blockers: number; updates: number };
}

function environmentOwners(systems: WorkspaceTransferSystem[]) {
  const owners = new Map<string, WorkspaceTransferSystem>();
  for (const system of systems) {
    for (const key of Object.keys(system.environments)) owners.set(key, system);
  }
  return owners;
}

export function planWorkspaceImport(
  currentValue: unknown,
  handbookValue: unknown,
): WorkspaceImportPlan {
  const current = parseWorkspaceTransfer(currentValue);
  const handbook = parseWorkspaceTransfer(handbookValue);
  const currentSystems = new Map(
    current.systems.map((system) => [system.name, system]),
  );
  const currentEnvironmentOwners = environmentOwners(current.systems);
  const systems: WorkspaceImportPlan["systems"] = [];
  const flows: WorkspaceImportPlan["flows"] = [];
  const environments: WorkspaceImportPlan["environments"] = [];

  for (const system of handbook.systems) {
    const currentSystem = currentSystems.get(system.name);
    systems.push({
      name: system.name,
      status: currentSystem ? "existing" : "add",
    });
    flows.push(
      ...system.flows.map((flow) => ({
        name: flow.name,
        status: "add" as const,
        systemName: system.name,
      })),
    );
    for (const [key, environment] of Object.entries(system.environments)) {
      const owner = currentEnvironmentOwners.get(key);
      if (owner && owner.name !== system.name) {
        environments.push({
          currentSystemName: owner.name,
          key,
          status: "conflict",
          systemName: system.name,
        });
        continue;
      }
      const currentEnvironment = currentSystem?.environments[key];
      const status = currentEnvironment
        ? currentEnvironment.prompt === environment.prompt
          ? "unchanged"
          : "update"
        : "add";
      environments.push({ key, status, systemName: system.name });
    }
  }

  return {
    systems,
    flows,
    environments,
    summary: {
      additions:
        systems.filter(({ status }) => status === "add").length +
        flows.length +
        environments.filter(({ status }) => status === "add").length,
      blockers: environments.filter(({ status }) => status === "conflict")
        .length,
      updates: environments.filter(({ status }) => status === "update").length,
    },
  };
}

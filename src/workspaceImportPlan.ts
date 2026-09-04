type RegistryImportAction =
  "conflict" | "create" | "reuse" | "unchanged" | "update";

export interface RegistryWorkspaceImportPlan {
  plan_id: string;
  workspace_id: string;
  status: "pending";
  valid: boolean;
  summary: {
    systems_create: number;
    systems_reuse: number;
    flows_create: number;
    environments_create: number;
    environments_update: number;
    environments_unchanged: number;
    conflicts: number;
  };
  systems: {
    name: string;
    action: Extract<RegistryImportAction, "create" | "reuse">;
  }[];
  flows: {
    system: string;
    name: string;
    instructions: string;
    action: "create";
  }[];
  environments: {
    system: string;
    key: string;
    current_system: string | null;
    current_prompt: string | null;
    proposed_prompt: string;
    action: Extract<
      RegistryImportAction,
      "conflict" | "create" | "unchanged" | "update"
    >;
  }[];
  blockers: {
    code: string;
    message: string;
    resource_type: string;
    resource_key: string;
  }[];
}

type ImportStatus = "add" | "conflict" | "existing" | "unchanged" | "update";

export interface WorkspaceImportPlan {
  planId: string;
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

export function presentWorkspaceImportPlan(
  registryPlan: RegistryWorkspaceImportPlan,
): WorkspaceImportPlan {
  return {
    planId: registryPlan.plan_id,
    systems: registryPlan.systems.map((system) => ({
      name: system.name,
      status: system.action === "create" ? "add" : "existing",
    })),
    flows: registryPlan.flows.map((flow) => ({
      name: flow.name,
      status: "add",
      systemName: flow.system,
    })),
    environments: registryPlan.environments.map((environment) => ({
      currentSystemName: environment.current_system ?? undefined,
      key: environment.key,
      status: environment.action === "create" ? "add" : environment.action,
      systemName: environment.system,
    })),
    summary: {
      additions:
        registryPlan.summary.systems_create +
        registryPlan.summary.flows_create +
        registryPlan.summary.environments_create,
      blockers: registryPlan.summary.conflicts,
      updates: registryPlan.summary.environments_update,
    },
  };
}

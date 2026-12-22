import type { RegistryWorkspaceImportPlan } from "../workspace-import/workspaceImportPlan";

export const registryPlan: RegistryWorkspaceImportPlan = {
  plan_id: "plan-1",
  workspace_id: "workspace-main",
  status: "pending",
  valid: false,
  summary: {
    systems_create: 1,
    systems_reuse: 1,
    flows_create: 2,
    environments_create: 1,
    environments_update: 1,
    environments_unchanged: 0,
    conflicts: 1,
  },
  systems: [
    { name: "Storefront", action: "reuse" },
    { name: "Back office", action: "create" },
  ],
  flows: [
    {
      system: "Storefront",
      name: "Checkout",
      instructions: "Pay",
      action: "create",
    },
    {
      system: "Back office",
      name: "Refund",
      instructions: "Refund",
      action: "create",
    },
  ],
  environments: [
    {
      system: "Storefront",
      key: "staging",
      current_system: "Storefront",
      current_prompt: "Old",
      proposed_prompt: "New",
      action: "update",
    },
    {
      system: "Back office",
      key: "preview",
      current_system: null,
      current_prompt: null,
      proposed_prompt: "Preview",
      action: "create",
    },
    {
      system: "Back office",
      key: "shared",
      current_system: "Storefront",
      current_prompt: "Shared",
      proposed_prompt: "Other",
      action: "conflict",
    },
  ],
  blockers: [
    {
      code: "environment_ownership_conflict",
      message: "Environment belongs to Storefront",
      resource_type: "environment",
      resource_key: "shared",
    },
  ],
};

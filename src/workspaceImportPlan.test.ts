import { describe, expect, it } from "vitest";
import {
  presentWorkspaceImportPlan,
  type RegistryWorkspaceImportPlan,
} from "./workspaceImportPlan";

const registryPlan: RegistryWorkspaceImportPlan = {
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

describe("presentWorkspaceImportPlan", () => {
  it("renders only decisions supplied by Registry", () => {
    expect(presentWorkspaceImportPlan(registryPlan)).toEqual({
      planId: "plan-1",
      systems: [
        { name: "Storefront", status: "existing" },
        { name: "Back office", status: "add" },
      ],
      flows: [
        { name: "Checkout", status: "add", systemName: "Storefront" },
        { name: "Refund", status: "add", systemName: "Back office" },
      ],
      environments: [
        {
          currentSystemName: "Storefront",
          key: "staging",
          status: "update",
          systemName: "Storefront",
        },
        {
          currentSystemName: undefined,
          key: "preview",
          status: "add",
          systemName: "Back office",
        },
        {
          currentSystemName: "Storefront",
          key: "shared",
          status: "conflict",
          systemName: "Back office",
        },
      ],
      summary: { additions: 4, blockers: 1, updates: 1 },
    });
  });
});

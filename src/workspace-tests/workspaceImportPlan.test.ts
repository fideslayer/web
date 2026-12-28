import { describe, expect, it } from "vitest";
import { presentWorkspaceImportPlan } from "../workspace-import/workspaceImportPlan";
import { registryPlan } from "./workspaceImportPlan.test-fixture";

describe("presentWorkspaceImportPlan", () => {
  it("preserves update, unchanged and conflict Flow decisions and counts", () => {
    const plan = presentWorkspaceImportPlan({
      ...registryPlan,
      summary: {
        ...registryPlan.summary,
        flows_create: 0,
        flows_update: 1,
        flows_unchanged: 1,
      },
      flows: [
        {
          system: "Storefront",
          name: "Changed",
          instructions: "Updated",
          action: "update",
        },
        {
          system: "Storefront",
          name: "Same",
          instructions: "Same",
          action: "unchanged",
        },
        {
          system: "Storefront",
          name: "Duplicate",
          instructions: "Blocked",
          action: "conflict",
        },
      ],
    });
    expect(plan.flows.map((flow) => flow.status)).toEqual([
      "update",
      "unchanged",
      "conflict",
    ]);
    expect(plan.summary).toEqual({
      additions: 2,
      blockers: 1,
      updates: 2,
      unchanged: 2,
    });
    expect(plan.valid).toBe(false);
  });
  it("renders only decisions supplied by Registry", () => {
    expect(presentWorkspaceImportPlan(registryPlan)).toEqual({
      planId: "plan-1",
      valid: false,
      blockers: registryPlan.blockers,
      warnings: [],
      systems: [
        { name: "Storefront", status: "existing" },
        { name: "Back office", status: "add" },
      ],
      flows: [
        {
          name: "Checkout",
          status: "add",
          systemName: "Storefront",
          instructions: "Pay",
        },
        {
          name: "Refund",
          status: "add",
          systemName: "Back office",
          instructions: "Refund",
        },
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
      summary: { additions: 4, blockers: 1, updates: 1, unchanged: 1 },
    });
  });
  it("passes Flow budget warnings through to the plan", () => {
    const warning = {
      code: "flow_instructions_budget",
      system: "Storefront",
      flow: "Checkout",
      rows: 25,
      limit: 20,
      message: "Keep this Flow to one behavior.",
    };
    const plan = presentWorkspaceImportPlan({
      ...registryPlan,
      warnings: [warning],
    });
    expect(plan.warnings).toEqual([warning]);
    expect(plan.summary.blockers).toBe(1);
  });
  it("treats warnings missing from an older Registry plan as none", () => {
    expect(presentWorkspaceImportPlan(registryPlan).warnings).toEqual([]);
  });
});

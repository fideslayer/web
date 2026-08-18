import { describe, expect, it } from "vitest";
import { planWorkspaceImport } from "./workspaceImportPlan";

const current = {
  version: 2,
  systems: [
    {
      name: "Storefront",
      flows: [{ name: "Checkout", skill: "Complete checkout" }],
      environments: {
        staging: { prompt: "Use the current staging target" },
        shared: { prompt: "Owned by Storefront" },
      },
    },
  ],
};

const handbook = {
  version: 2,
  systems: [
    {
      name: "Storefront",
      flows: [
        { name: "Checkout", skill: "Complete the updated checkout" },
        { name: "Returns", skill: "Complete a return" },
      ],
      environments: {
        staging: { prompt: "Use the new staging target" },
        preview: { prompt: "Use the preview target" },
      },
    },
    {
      name: "Back office",
      flows: [{ name: "Refund", skill: "Issue a refund" }],
      environments: {
        shared: { prompt: "Use the shared target" },
      },
    },
  ],
};

describe("planWorkspaceImport", () => {
  it("previews Registry import behavior by resource category", () => {
    expect(planWorkspaceImport(current, handbook)).toEqual({
      systems: [
        { name: "Storefront", status: "existing" },
        { name: "Back office", status: "add" },
      ],
      flows: [
        { name: "Checkout", status: "add", systemName: "Storefront" },
        { name: "Returns", status: "add", systemName: "Storefront" },
        { name: "Refund", status: "add", systemName: "Back office" },
      ],
      environments: [
        {
          key: "staging",
          status: "update",
          systemName: "Storefront",
        },
        { key: "preview", status: "add", systemName: "Storefront" },
        {
          currentSystemName: "Storefront",
          key: "shared",
          status: "conflict",
          systemName: "Back office",
        },
      ],
      summary: { additions: 5, blockers: 1, updates: 1 },
    });
  });

  it("marks identical environments unchanged", () => {
    expect(planWorkspaceImport(current, current).environments).toEqual([
      { key: "staging", status: "unchanged", systemName: "Storefront" },
      { key: "shared", status: "unchanged", systemName: "Storefront" },
    ]);
  });

  it("rejects files outside the Registry version 2 transfer shape", () => {
    expect(() => planWorkspaceImport(current, { version: 1 })).toThrow(
      "Choose a Registry version 2 workspace export.",
    );
  });
});

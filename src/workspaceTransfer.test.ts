import { describe, expect, it } from "vitest";
import {
  createWorkspaceTransferFile,
  parseWorkspaceTransferFile,
  resolveWorkspaceSystemTransfer,
} from "./workspaceTransfer";

describe("workspace transfer", () => {
  it("exports a portable JSON document without persisted IDs", () => {
    const snapshot = createWorkspaceTransferFile({
      systems: [
        {
          id: "system-source-id",
          name: "Storefront",
          workspace_id: "workspace-id",
        },
      ],
      flows: [
        {
          id: "flow-source-id",
          system_id: "system-source-id",
          workspace_id: "workspace-id",
          name: "Checkout",
          skill: "Complete checkout",
          created_at: "2026-08-18T00:00:00.000Z",
        },
      ],
      environments: [
        {
          id: "environment-source-id",
          systemId: "system-source-id",
          systemName: "Storefront",
          name: "production",
          prompt: "Use the production site",
        },
      ],
    });

    expect(snapshot.systems).toEqual([
      {
        system: { name: "Storefront" },
        flows: [{ name: "Checkout", skill: "Complete checkout" }],
        environments: [
          { name: "production", prompt: "Use the production site" },
        ],
      },
    ]);
    expect(JSON.stringify(snapshot)).not.toContain("source-id");
    expect(JSON.stringify(snapshot)).not.toContain("workspace-id");
  });

  it("sanitizes edited imports and resolves fresh IDs while importing", () => {
    const snapshot = parseWorkspaceTransferFile({
      format: "fideslayer-workspace",
      version: 2,
      exported_at: "2026-08-18T00:00:00.000Z",
      systems: [
        {
          system: { id: "ignored-id", name: "Storefront" },
          flows: [
            {
              id: "ignored-flow-id",
              name: "Checkout",
              skill: "Complete checkout",
            },
          ],
          environments: [
            {
              id: "ignored-environment-id",
              name: "production",
              prompt: "Use production",
            },
          ],
        },
      ],
    });

    const resolved = resolveWorkspaceSystemTransfer(
      snapshot.systems[0],
      "fresh-system-id",
      0,
    );

    expect(snapshot.systems[0]).toEqual({
      system: { name: "Storefront" },
      flows: [{ name: "Checkout", skill: "Complete checkout" }],
      environments: [{ name: "production", prompt: "Use production" }],
    });
    expect(resolved).toEqual({
      environments: [
        {
          id: "import-0-0",
          systemId: "fresh-system-id",
          systemName: "Storefront",
          name: "production",
          prompt: "Use production",
        },
      ],
      flows: [
        {
          system_id: "fresh-system-id",
          name: "Checkout",
          skill: "Complete checkout",
        },
      ],
    });
  });
});

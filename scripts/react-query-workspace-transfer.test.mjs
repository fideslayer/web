import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";
import {
  createWorkspaceTransferFile,
  parseWorkspaceTransferFile,
} from "../src/workspaceTransfer";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");

test("workspace transfer reads and writes persisted environments through TanStack Query", () => {
  const state = source("app/state.tsx");
  const transfer = source("app/workspaceTransfer.ts");
  const systems = source("app/queries/systems.ts");

  assert.match(
    transfer,
    /useSystemsQuery\(/,
    "exports should read environments from the query cache",
  );
  assert.match(
    transfer,
    /useWriteEnvironmentPromptsMutation\(/,
    "imports should write environments with a query mutation",
  );
  assert.match(
    systems,
    /useMutation\(/,
    "environment writes require a TanStack mutation",
  );
  assert.doesNotMatch(
    state,
    /loadEnvironmentPrompts|systemEnvironments|systemRecords/,
    "AppState must not own persisted system data",
  );
});

test("workspace transfer exports portable named data and resolves IDs on import", () => {
  const transfer = source("workspaceTransfer.ts");
  const hook = source("app/workspaceTransfer.ts");

  assert.match(
    transfer,
    /system: \{\s*name: string;/,
    "exports must identify Systems by editable names rather than IDs",
  );
  assert.match(
    transfer,
    /flows: Array<\{\s*name: string;\s*skill: string;/,
    "the transfer schema must expose only editable Flow fields",
  );
  assert.match(
    transfer,
    /resolveWorkspaceSystemTransfer/,
    "imports must resolve new persisted IDs from portable data",
  );
  assert.match(
    hook,
    /resolveWorkspaceSystemTransfer\(/,
    "the import flow must apply newly created System IDs",
  );
});

test("workspace export retains only a System's own portable Flows and Environments", () => {
  const snapshot = createWorkspaceTransferFile({
    systems: [
      { id: "checkout", name: "Checkout" },
      { id: "billing", name: "Billing" },
    ],
    flows: [
      {
        id: "checkout-flow",
        system_id: "checkout",
        name: "Checkout flow",
        skill: "Complete checkout",
        created_at: "2026-01-01T00:00:00Z",
      },
      {
        id: "billing-flow",
        system_id: "billing",
        name: "Billing flow",
        skill: "Pay invoice",
        created_at: "2026-01-01T00:00:00Z",
      },
    ],
    environments: [
      {
        id: "checkout-staging",
        systemId: "checkout",
        name: "staging",
        prompt: "Use checkout staging.",
      },
      {
        id: "billing-prod",
        systemId: "billing",
        name: "production",
        prompt: "Use billing production.",
      },
    ],
  });

  assert.equal(snapshot.version, 2);
  assert.deepEqual(snapshot.systems[0], {
    system: { name: "Checkout" },
    flows: [{ name: "Checkout flow", skill: "Complete checkout" }],
    environments: [{ name: "staging", prompt: "Use checkout staging." }],
  });
  assert.doesNotMatch(
    JSON.stringify(snapshot),
    /checkout-flow|billing-flow|checkout-staging|billing-prod/,
    "exports must not include persisted IDs",
  );
  assert.deepEqual(parseWorkspaceTransferFile(snapshot), snapshot);
});

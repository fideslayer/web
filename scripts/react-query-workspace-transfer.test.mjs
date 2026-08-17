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

test("workspace transfer nests persisted Flows and Environments under their System", () => {
  const transfer = source("workspaceTransfer.ts");
  const hook = source("app/workspaceTransfer.ts");

  assert.match(
    transfer,
    /interface WorkspaceSystemTransfer[\s\S]*system: SystemRecord;[\s\S]*flows: Flow\[\];[\s\S]*environments: EnvironmentPromptDraft\[\]/,
    "each exported System must own its Flow and Environment collections",
  );
  assert.match(
    transfer,
    /system_id === system\.id/,
    "only Flows belonging to a System may be exported under it",
  );
  assert.match(
    transfer,
    /environment\.systemId === system\.id/,
    "only Environments belonging to a System may be exported under it",
  );
  assert.match(
    hook,
    /systemId: result\.systemId/,
    "imports must replace source System IDs with the newly persisted System ID",
  );
  assert.match(
    hook,
    /system_id: result\.systemId/,
    "imported Flows must be created under their newly persisted System",
  );
});

test("workspace export retains only a System's own Flows and Environments", () => {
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
  assert.deepEqual(
    snapshot.systems[0].flows.map(({ id }) => id),
    ["checkout-flow"],
  );
  assert.deepEqual(
    snapshot.systems[0].environments.map(({ id }) => id),
    ["checkout-staging"],
  );
  assert.deepEqual(parseWorkspaceTransferFile(snapshot), snapshot);
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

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

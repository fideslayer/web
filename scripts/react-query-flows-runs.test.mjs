import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const sourceRoot = new URL("../src/", import.meta.url);

async function readSource(path) {
  return readFile(new URL(path, sourceRoot), "utf8");
}

test("flows and runs use keyed TanStack queries and invalidate after run creation", async () => {
  const hooks = await readSource("app/queries/flowsAndRuns.ts");

  assert.match(hooks, /const queryKeys/, "hooks should define stable resource query keys");
  assert.match(hooks, /useQuery\(/, "resources should load through useQuery");
  assert.match(hooks, /useMutation\(/, "run creation should use useMutation");
  assert.match(hooks, /invalidateQueries/, "run creation should invalidate affected resources");
});

test("validations and schedules use keyed TanStack queries", async () => {
  const hooks = await readSource("app/queries/workspaceData.ts");

  assert.match(hooks, /validations: \["validations"\]/, "validation queries should have a stable key");
  assert.match(hooks, /schedules: \["schedules"\]/, "schedule queries should have a stable key");
  assert.match(hooks, /systemSchedules: \(systemId: string\)/, "system schedules should be keyed by system");
  assert.match(hooks, /api\.listValidations/, "validations should load through the API query function");
  assert.match(hooks, /api\.listSchedules/, "schedules should load through the API query function");
  assert.match(hooks, /api\.listSystemSchedules/, "system schedules should load through the API query function");
});

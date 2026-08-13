import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const sourceRoot = new URL("../src/", import.meta.url);

async function readSource(path) {
  return readFile(new URL(path, sourceRoot), "utf8");
}

test("the persisted Flow detail screen exposes update and delete API mutations", async () => {
  const workflowApi = await readSource("apiWorkflows.ts");
  const hooks = await readSource("app/queries/flowsAndRuns.ts");
  const page = await readSource("app/flows/[flowId]/page.tsx");

  assert.match(
    workflowApi,
    /registryClient\.DELETE\("\/api\/v1\/flows\/\{flow_id\}"/,
  );
  assert.match(hooks, /useDeleteFlowMutation/);
  assert.match(hooks, /api\.deleteFlow/);
  assert.match(page, /useDeleteFlowMutation/);
  assert.match(page, /ui\.flow\.delete/);
  assert.match(page, /confirmingDelete/);
  assert.match(page, /navigate\(APP_PATHS\.home\)/);
});

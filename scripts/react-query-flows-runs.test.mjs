import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const sourceRoot = new URL("../src/", import.meta.url);

async function readSource(path) {
  return readFile(new URL(path, sourceRoot), "utf8");
}

test("flows and runs use keyed TanStack queries and invalidate after run creation", async () => {
  const hooks = await readSource("app/queries/flowsAndRuns.ts");

  assert.match(hooks, /export const queryKeys/, "hooks should expose stable resource query keys");
  assert.match(hooks, /useQuery\(/, "resources should load through useQuery");
  assert.match(hooks, /useMutation\(/, "run creation should use useMutation");
  assert.match(hooks, /invalidateQueries/, "run creation should invalidate affected resources");
});

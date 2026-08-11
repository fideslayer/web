import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");

test("System creation uses a TanStack mutation and refreshes the systems cache", () => {
  const queries = source("app/queries/workspaceData.ts");
  const state = source("app/state.tsx");

  assert.match(
    queries,
    /export function useCreateSystemMutation\(/,
    "System creation should be exposed by the query boundary",
  );
  assert.match(
    queries,
    /useMutation\(/,
    "System creation should use a TanStack mutation",
  );
  assert.match(
    queries,
    /invalidateQueries\(\{ queryKey: queryKeys\.systems \}\)/,
    "a created System must invalidate the persisted systems collection",
  );
  assert.match(
    state,
    /useCreateSystemMutation\(/,
    "AppState should delegate System creation to the query mutation",
  );
  assert.doesNotMatch(
    state,
    /registryClient\.POST/,
    "AppState must not bypass the query mutation boundary",
  );
});

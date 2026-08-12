import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");

test("systems derive their persisted environment data from TanStack Query", () => {
  const hooks = source("app/queries/systems.ts");
  const home = source("app/page.tsx");
  const newFlow = source("app/flows/new/system/page.tsx");

  assert.match(hooks, /useQuery\(/, "systems need a TanStack Query reader");
  assert.match(
    hooks,
    /api\.getEnvironmentSettings/,
    "system query should own the environment settings API boundary",
  );
  assert.match(
    home,
    /useSystemsQuery\(/,
    "system home should read systems through the query hook",
  );
  assert.match(
    newFlow,
    /useSystemsQuery\(/,
    "flow creation should read selectable systems through the query hook",
  );
  assert.doesNotMatch(
    home,
    /systemEnvironments/,
    "home must not consume environment state from AppState",
  );
  assert.doesNotMatch(
    newFlow,
    /systemRecords\s*}\s*=\s*useAppState/,
    "flow creation must not read systems from AppState",
  );
});

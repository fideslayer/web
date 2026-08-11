import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");

test("legacy app state no longer aggregates TanStack server resources", () => {
  const state = source("app/state.tsx");

  assert.doesNotMatch(
    state,
    /useFlowsQuery|useRunsQuery|useValidationsQuery|useSchedulesQuery/,
  );
  assert.doesNotMatch(
    state,
    /setInterval\(/,
    "query hooks own resource polling",
  );
  assert.doesNotMatch(state, /\bflows\b:\s*Flow\[]|\bruns\b:\s*Run\[]/);
  assert.doesNotMatch(
    state,
    /\brefresh\b:/,
    "routes should use targeted query invalidation",
  );
});

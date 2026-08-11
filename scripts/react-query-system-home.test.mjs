import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");

test("system home reads flow and run data from TanStack Query", () => {
  const page = source("app/page.tsx");

  assert.match(
    page,
    /useFlowsQuery/,
    "home should read flows from TanStack Query",
  );
  assert.match(
    page,
    /useRunsQuery/,
    "home should read runs from TanStack Query",
  );
  assert.match(
    page,
    /useStartRunMutation/,
    "home should start runs with a query mutation",
  );
  assert.doesNotMatch(
    page,
    /\bflows,\s*\n\s*runs,/,
    "home should not receive server data from legacy app state",
  );
  assert.doesNotMatch(
    page,
    /\bstartRun,/,
    "home should not use the legacy start action",
  );
});

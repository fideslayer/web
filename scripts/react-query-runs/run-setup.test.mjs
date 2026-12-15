import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "..", "src", path), "utf8");

test("new run setup sources selectable flows from TanStack Query", () => {
  const page = source("app/runs/new/page.tsx");

  assert.match(
    page,
    /useFlowsQuery/,
    "run setup should read flows from TanStack Query",
  );
  assert.doesNotMatch(
    page,
    /useAppState/,
    "run setup should not depend on legacy app state",
  );
  assert.doesNotMatch(
    page,
    /\brefresh\b/,
    "run-start mutations already invalidate run data",
  );
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "..", "src", path), "utf8");

test("release review composes cached flow, run, and validation data", () => {
  const page = source("app/release-review/page.tsx");

  assert.match(
    page,
    /useFlowsQuery/,
    "release review should read flows from TanStack Query",
  );
  assert.match(
    page,
    /useRunsQuery/,
    "release review should read runs from TanStack Query",
  );
  assert.match(
    page,
    /useValidationsQuery/,
    "release review should read validations from TanStack Query",
  );
  assert.doesNotMatch(
    page,
    /useAppState/,
    "release review should not depend on legacy app state",
  );
});

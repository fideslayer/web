import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "..", "src", path), "utf8");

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
  assert.match(
    page,
    /const selectedSystemId = useAppSelector\(/,
    "home should keep client-owned selection state in Redux",
  );
  assert.match(page, /state\.systemNavigation\.selectedSystemId/);
  assert.doesNotMatch(
    page,
    /\bstartRun,/,
    "home should not use the legacy start action",
  );
  assert.match(
    page,
    /systemsQuery\.systems\.find\([\s\S]*?system\.id === activeSystemId/,
    "home should resolve the display name from the persisted System record",
  );
  assert.doesNotMatch(
    page,
    /<h2 id="system-home-title">\{activeSystemId\}<\/h2>/,
    "home must not expose opaque UUIDs as the System heading",
  );
});

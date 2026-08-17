import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";
const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");
test("System routes do not own the global prompt library", () => {
  const router = source("app/systems/[systemId]/router.tsx");
  const root = source("app/router.tsx");
  assert.doesNotMatch(router, /path: "environments"/);
  assert.match(root, /path: "environments"/);
});

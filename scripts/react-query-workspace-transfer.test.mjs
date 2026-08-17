import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";
const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");
test("workspace transfers do not model prompt keys as System-owned state", () => {
  const transfer = source("workspaceTransfer.ts");
  assert.doesNotMatch(transfer, /environment\.systemId|system_id.*environment/);
});

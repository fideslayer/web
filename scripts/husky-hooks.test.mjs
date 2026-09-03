import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const webRoot = resolve(import.meta.dirname, "..");

function hook(name) {
  return readFileSync(resolve(webRoot, ".husky", name), "utf8");
}

test("pre-commit gives staged source files fast local lint feedback", () => {
  const preCommit = hook("pre-commit");

  assert.match(preCommit, /linecheck on staged source files/);
  assert.match(preCommit, /pnpm exec lint-staged/);
  assert.doesNotMatch(preCommit, /--diff=/);
});

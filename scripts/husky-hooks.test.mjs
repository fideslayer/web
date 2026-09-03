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
  const packageJson = JSON.parse(
    readFileSync(resolve(webRoot, "package.json"), "utf8"),
  );

  assert.match(preCommit, /linecheck on staged source files/);
  assert.match(preCommit, /pnpm exec lint-staged/);
  assert.doesNotMatch(preCommit, /--diff=/);
  assert.deepEqual(
    packageJson["lint-staged"]["*.{css,js,mjs,ts,tsx,jsx,json,yaml,yml}"],
    ["prettier --check"],
  );
});

test("pre-push validates the complete ESLint configuration", () => {
  const prePush = hook("pre-push");

  assert.match(prePush, /Running complete ESLint validation/);
  assert.match(prePush, /pnpm lint/);
});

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

  const knip = JSON.parse(readFileSync(resolve(webRoot, "knip.json"), "utf8"));

  assert.deepEqual(knip.entry, ["lint-staged.pre-commit.config.mjs"]);
  assert.match(preCommit, /linecheck on staged source files/);
  assert.match(
    preCommit,
    /pnpm exec lint-staged --config lint-staged\.pre-commit\.config\.mjs/,
  );
  assert.doesNotMatch(preCommit, /--diff=/);
  assert.deepEqual(
    packageJson["lint-staged"]["*.{css,js,mjs,ts,tsx,jsx,json,yaml,yml,md}"],
    ["prettier --check"],
  );
  assert.equal(
    readFileSync(resolve(webRoot, "lint-staged.pre-commit.config.mjs"), "utf8"),
    `export default {\n  "*.{js,mjs,ts,tsx,jsx}": ["eslint"],\n  "*.css": ["stylelint"],\n  "*.{css,js,mjs,ts,tsx,jsx,json,yaml,yml,md}": ["prettier --write"],\n};\n`,
  );
});

test("pre-push validates the complete ESLint configuration", () => {
  const prePush = hook("pre-push");

  assert.match(prePush, /Running complete ESLint validation/);
  assert.match(prePush, /pnpm lint/);
});

test("pre-push reports browser interaction coverage", () => {
  const prePush = hook("pre-push");

  assert.match(prePush, /Running browser interaction coverage/);
  assert.match(prePush, /pnpm test:browser:coverage/);
});

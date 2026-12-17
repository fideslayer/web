import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const webRoot = resolve(import.meta.dirname, "../..");
const packageJson = JSON.parse(
  readFileSync(resolve(webRoot, "package.json"), "utf8"),
);
const vitestConfig = readFileSync(resolve(webRoot, "vitest.config.ts"), "utf8");

test("Vitest exposes a V8 coverage report for all application source", () => {
  assert.equal(
    packageJson.scripts["test:coverage"],
    "VITE_DEV_AUTH_BYPASS=true vitest run --coverage",
  );
  assert.match(vitestConfig, /coverage:\s*\{/);
  assert.match(vitestConfig, /provider:\s*"v8"/);
  assert.match(vitestConfig, /include:\s*\["src\/\*\*\/\*\.\{ts,tsx\}"\]/);
});

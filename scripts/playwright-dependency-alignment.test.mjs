import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const packageUrl = new URL("../package.json", import.meta.url);
const prettierIgnoreUrl = new URL("../.prettierignore", import.meta.url);

test("Playwright packages use the same version", async () => {
  const { devDependencies } = JSON.parse(await readFile(packageUrl, "utf8"));

  assert.equal(devDependencies.playwright, devDependencies["@playwright/test"]);
});

test("dependency updates do not reformat the generated lockfile", async () => {
  const prettierIgnore = await readFile(prettierIgnoreUrl, "utf8");

  assert.match(prettierIgnore, /^pnpm-lock\.yaml$/m);
});

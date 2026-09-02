import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const packageUrl = new URL("../package.json", import.meta.url);

test("Playwright packages use the same version", async () => {
  const { devDependencies } = JSON.parse(await readFile(packageUrl, "utf8"));

  assert.equal(devDependencies.playwright, devDependencies["@playwright/test"]);
});

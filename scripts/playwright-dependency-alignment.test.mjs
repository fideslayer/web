import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const packageUrl = new URL("../package.json", import.meta.url);
const prettierIgnoreUrl = new URL("../.prettierignore", import.meta.url);
const containerScriptUrl = new URL("./in-pinned-browser.sh", import.meta.url);

test("Playwright packages use the same version", async () => {
  const { devDependencies } = JSON.parse(await readFile(packageUrl, "utf8"));

  assert.equal(devDependencies.playwright, devDependencies["@playwright/test"]);
});

test("dependency updates do not reformat the generated lockfile", async () => {
  const prettierIgnore = await readFile(prettierIgnoreUrl, "utf8");

  assert.match(prettierIgnore, /^pnpm-lock\.yaml$/m);
});

test("screenshot container image matches the Playwright version", async () => {
  const { devDependencies } = JSON.parse(await readFile(packageUrl, "utf8"));
  const script = await readFile(containerScriptUrl, "utf8");
  const version = devDependencies["@playwright/test"];

  assert.match(
    script,
    new RegExp(`playwright:v${version.replaceAll(".", "\\.")}-noble@sha256:`),
  );
});

test("pinned browser container shares one pnpm store across checkouts", async () => {
  const script = await readFile(containerScriptUrl, "utf8");

  assert.match(script, /store="\$base\/pnpm"/);
  assert.match(script, /-v "\$store:\/pnpm"/);
  assert.doesNotMatch(script, /\$cache\/pnpm-store/);
  assert.match(
    script,
    /--store-dir \/pnpm\/store --config\.virtual-store-dir="\/pnpm\/vstore-\$PINNED_KEY"/,
  );
  assert.match(script, /-e PINNED_KEY=/);
  assert.match(script, /\[ ! -d "\/pnpm\/vstore-\$PINNED_KEY" \]/);
  assert.match(
    script,
    /\[ ! -d "\/pnpm\/vstore-\$PINNED_KEY-design-system" \]/,
  );
});

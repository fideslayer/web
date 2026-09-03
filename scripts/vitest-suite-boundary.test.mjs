import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const configUrl = new URL("../vitest.config.ts", import.meta.url);
const browserConfigUrl = new URL(
  "../vitest.browser.config.ts",
  import.meta.url,
);
const tsconfigUrl = new URL("../tsconfig.json", import.meta.url);
const packageJsonUrl = new URL("../package.json", import.meta.url);

test("Vitest only discovers the repository's canonical src and scripts suites", async () => {
  const [config, browserConfig, tsconfig] = await Promise.all([
    readFile(configUrl, "utf8"),
    readFile(browserConfigUrl, "utf8"),
    readFile(tsconfigUrl, "utf8"),
  ]);

  assert.match(config, /include:\s*\[/);
  assert.match(config, /"scripts\/\*\*\/\*\.\{test,spec\}\.\{js,mjs,ts,tsx\}"/);
  assert.match(config, /"src\/\*\*\/\*\.\{test,spec\}\.\{js,mjs,ts,tsx\}"/);
  assert.match(config, /exclude:\s*\["src\/\*\*\/\*\.browser/);
  assert.match(browserConfig, /@vitest\/browser-playwright/);
  assert.match(browserConfig, /"src\/\*\*\/\*\.browser\.\{test,spec\}/);
  assert.match(browserConfig, /browser:\s*"chromium"/);
  assert.match(tsconfig, /"vitest\.config\.ts"/);
  assert.match(tsconfig, /"vitest\.browser\.config\.ts"/);
});

test("browser interaction coverage stays visible without overwriting node coverage", async () => {
  const [browserConfig, packageJson] = await Promise.all([
    readFile(browserConfigUrl, "utf8"),
    readFile(packageJsonUrl, "utf8"),
  ]);
  const scripts = JSON.parse(packageJson).scripts;

  assert.equal(
    scripts["test:browser:coverage"],
    "VITE_DEV_AUTH_BYPASS=true vitest run --config vitest.browser.config.ts --coverage",
  );
  assert.match(browserConfig, /provider:\s*"v8"/);
  assert.match(browserConfig, /reportsDirectory:\s*"coverage\/browser"/);
});

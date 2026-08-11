import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const configUrl = new URL("../vitest.config.ts", import.meta.url);
const tsconfigUrl = new URL("../tsconfig.json", import.meta.url);

test("Vitest only discovers the repository's canonical src and scripts suites", async () => {
  const [config, tsconfig] = await Promise.all([
    readFile(configUrl, "utf8"),
    readFile(tsconfigUrl, "utf8"),
  ]);

  assert.match(config, /include:\s*\[/);
  assert.match(config, /"scripts\/\*\*\/\*\.\{test,spec\}\.\{js,mjs,ts,tsx\}"/);
  assert.match(config, /"src\/\*\*\/\*\.\{test,spec\}\.\{js,mjs,ts,tsx\}"/);
  assert.match(tsconfig, /"vitest\.config\.ts"/);
});

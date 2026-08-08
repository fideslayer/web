import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const viteConfig = new URL("../vite.config.ts", import.meta.url);

test("development server uses the Auth0-allowlisted port without fallback", async () => {
  const source = await readFile(viteConfig, "utf8");

  assert.match(source, /server:\s*\{/);
  assert.match(source, /port:\s*5173/);
  assert.match(source, /strictPort:\s*true/);
});

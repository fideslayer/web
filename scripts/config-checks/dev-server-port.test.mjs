import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const packageJson = new URL("../../package.json", import.meta.url);

test("development server uses the Auth0-allowlisted port without fallback", async () => {
  const source = await readFile(packageJson, "utf8");
  const { scripts } = JSON.parse(source);

  assert.match(scripts.dev, /next dev --port 5173/);
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "vitest";
import {
  isUserFacingAgentEnabled,
  readUserFacingAgentEnabled,
  userFacingAgentEnabled,
} from "./agent-runtime-flag.mjs";

test("reads the flag as enabled only when it is declared true", () => {
  assert.equal(
    isUserFacingAgentEnabled("export const userFacingAgentEnabled = true;"),
    true,
  );
  assert.equal(
    isUserFacingAgentEnabled("export const userFacingAgentEnabled = false;"),
    false,
  );
  assert.equal(isUserFacingAgentEnabled("export const other = true;"), false);
});

test("the exported flag matches the checked-in agentRuntime.ts declaration", () => {
  const source = readFileSync(
    new URL("../../src/agent/agentRuntime.ts", import.meta.url),
    "utf8",
  );
  // Fails when the declaration is renamed or reformatted, instead of
  // reading as off on both sides.
  assert.match(source, /userFacingAgentEnabled\s*=\s*(?:true|false)\b/);
  assert.equal(userFacingAgentEnabled, isUserFacingAgentEnabled(source));
});

test("throws when the declaration is renamed instead of reading as off", async () => {
  const dir = await mkdtemp(join(tmpdir(), "agent-flag-"));
  try {
    const file = join(dir, "agentRuntime.ts");
    await writeFile(file, "export const agentFlag = true;\n");
    assert.throws(
      () => readUserFacingAgentEnabled(pathToFileURL(file)),
      /declaration not found/,
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

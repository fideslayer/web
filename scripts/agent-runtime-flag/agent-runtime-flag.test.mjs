import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";
import {
  isUserFacingAgentEnabled,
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

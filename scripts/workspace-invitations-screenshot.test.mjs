import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = readFileSync(
  resolve(import.meta.dirname, "route-screenshots.mjs"),
  "utf8",
);

test("Settings screenshot fixture renders a pending workspace invitation", () => {
  assert.match(source, /workspaceInvitations:/);
  assert.match(source, /status: "pending"/);
  assert.match(source, /workspaces.*invitations/);
});

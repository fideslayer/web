import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("workspace invitation API exposes the pending invitation contract", () => {
  const invitationApiPath = join(
    root,
    "src",
    "auth",
    "workspace-invitations.ts",
  );

  assert.equal(
    existsSync(invitationApiPath),
    true,
    "the hand-authored wrapper should bridge the invitation contract until the generated Auth Service artifact includes it",
  );

  const invitationApi = read("auth/workspace-invitations.ts");
  assert.match(invitationApi, /export type WorkspaceInvitation/);
  assert.match(
    invitationApi,
    /"pending"\s*\|\s*"accepted"\s*\|\s*"revoked"\s*\|\s*"expired"/,
  );
  assert.match(invitationApi, /role: WorkspaceRole/);
  assert.match(invitationApi, /listWorkspaceInvitations/);
  assert.match(invitationApi, /createWorkspaceInvitation/);
  assert.match(invitationApi, /revokeWorkspaceInvitation/);
  assert.match(
    invitationApi,
    /\/v1\/workspaces\/\$\{encodeURIComponent\(workspaceId\)\}\/invitations/,
  );
  assert.match(invitationApi, /DELETE/);
  assert.doesNotMatch(
    invitationApi,
    /workspace-invitations\/.*\/accept/,
    "acceptance stays in Auth Service rather than the browser-facing Registry proxy",
  );
});

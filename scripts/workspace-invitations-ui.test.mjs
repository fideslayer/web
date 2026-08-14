import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("Settings Workspace Members lets owners create and revoke pending invitations", () => {
  const sectionPath = join(
    root,
    "src",
    "components",
    "SettingsPage",
    "WorkspaceMembersSection.tsx",
  );
  assert.equal(existsSync(sectionPath), true);

  const settings = read("components/SettingsPage/SettingsPage.tsx");
  const section = read("components/SettingsPage/WorkspaceMembersSection.tsx");
  const translations = read(
    "i18n/additional/workspace-invitations.translation.ts",
  );

  assert.match(settings, /<WorkspaceMembersSection\s*\/>/);
  assert.match(
    read("components/SettingsPage/WorkspaceMembersSection.stories.tsx"),
    /export const WorkspaceMembers/,
  );
  assert.match(section, /useWorkspaceContext\(\)/);
  assert.match(section, /useWorkspaceInvitationsQuery\(selectedWorkspaceId\)/);
  assert.match(section, /useCreateWorkspaceInvitationMutation/);
  assert.match(section, /useRevokeWorkspaceInvitationMutation/);
  assert.match(section, /TextInput/);
  assert.match(section, /type="email"/);
  assert.match(section, /Select/);
  assert.match(section, /pending/);
  assert.match(section, /revoke/);
  assert.match(section, /ui\.settings\.invitationsPendingNotice/);
  assert.match(translations, /"ui\.settings\.workspaceMembersTitle"/);
  assert.match(translations, /"ui\.settings\.invitationsPendingNotice"/);
  assert.doesNotMatch(section, /email (was )?sent/i);
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("Workspace Members localizes owner and member role labels", () => {
  const section = read("components/SettingsPage/WorkspaceMembersSection.tsx");
  const translations = read(
    "i18n/additional/workspace-invitations.translation.ts",
  );

  assert.match(section, /t\("ui\.settings\.invitationRoleOwner"\)/);
  assert.match(section, /t\("ui\.settings\.invitationRoleMember"\)/);
  assert.match(section, /t\("ui\.settings\.invitationEmailPlaceholder"\)/);
  assert.match(translations, /"ui\.settings\.invitationRoleOwner"/);
  assert.match(translations, /"ui\.settings\.invitationRoleMember"/);
  assert.match(translations, /"ui\.settings\.invitationEmailPlaceholder"/);
});

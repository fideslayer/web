import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("Workspace invitation form uses a mobile-safe responsive layout", () => {
  const section = read("components/SettingsPage/WorkspaceMembersSection.tsx");
  const settings = read("components/SettingsPage/SettingsPage.tsx");
  const styles = read("components/SettingsPage/members.css");

  assert.match(section, /className="workspace-invitation-form"/);
  assert.match(settings, /import "\.\/members\.css"/);
  assert.match(styles, /\.workspace-invitation-form/);
  assert.match(styles, /@media \(max-width: 40rem\)/);
  assert.match(styles, /flex-direction: column !important/);
  assert.match(styles, /flex: none !important/);
  assert.match(styles, /max-width: none !important/);
});

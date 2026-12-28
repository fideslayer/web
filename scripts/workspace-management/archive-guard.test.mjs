import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("the only Workspace cannot be archived from settings", () => {
  const lifecycle = read(
    "components/SettingsPage/workspace-lifecycle/WorkspaceLifecycleSection.tsx",
  );
  const translations = [
    read("i18n/additional/settings/settings.translation.ts"),
    read("i18n/additional/settings/settings.translation.locales.ts"),
  ].join("\n");

  assert.match(
    lifecycle,
    /const isOnlyWorkspace = workspaces\.length === 1;/,
    "the UI should identify when the selected Workspace is the sole available Workspace",
  );
  assert.match(
    lifecycle,
    /disabled=\{isOnlyWorkspace\}/,
    "archiving the sole Workspace should be unavailable in the client",
  );
  assert.match(
    lifecycle,
    /ui\.settings\.cannotArchiveOnlyWorkspace/,
    "the unavailable archive action should explain why it is disabled",
  );
  for (const locale of ["en", "es", "he", "hi"]) {
    assert.match(
      translations,
      new RegExp(
        `${locale}:\\s*\\{[\\s\\S]*?"ui\\.settings\\.cannotArchiveOnlyWorkspace":`,
      ),
      `the archive constraint needs a typed ${locale} translation`,
    );
  }
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("the only Workspace cannot be archived from settings", () => {
  const lifecycle = read(
    "components/SettingsPage/WorkspaceLifecycleSection.tsx",
  );
  const translations = read("i18n/locales/en.json");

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
      read(`i18n/locales/${locale}.json`),
      /"ui\.settings\.cannotArchiveOnlyWorkspace":/,
      `the archive constraint needs a typed ${locale} translation`,
    );
  }
});

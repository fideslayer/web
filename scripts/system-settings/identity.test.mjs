import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;

function read(path) {
  return readFileSync(`${root}${path}`, "utf8");
}

test("System Configuration lets a user rename a persisted System safely", () => {
  const page = read(
    "src/app/systems/[systemId]/settings/cards/SystemIdentitySettingsCard.tsx",
  );

  assert.match(page, /useRenameSystemMutation\(\)/);
  assert.match(page, /await renameSystem\.mutateAsync\(\{/);
  assert.match(page, /name: nameDraft\.trim\(\)/);
  assert.match(page, /nameDraft\.trim\(\) !== system\.name/);
  assert.match(page, /<form[\s\S]*type="submit"/);
  assert.match(page, /<Alert color="green" role="status">/);
  assert.match(page, /t\("ui\.system\.renameError"\)/);
});

test("System identity copy is localized in every supported language", () => {
  const translations = [
    "src/i18n/additional/settings/system-settings.translation.ts",
    "src/i18n/additional/settings/system-settings.translation.locales.ts",
  ]
    .map((path) => read(path))
    .join("\n");

  for (const key of [
    "ui.system.identityTitle",
    "ui.system.nameLabel",
    "ui.system.saveName",
    "ui.system.renameSaved",
    "ui.system.renameError",
  ]) {
    assert.equal(
      translations.split(key).length - 1,
      4,
      `${key} should be translated for all supported locales`,
    );
  }
});

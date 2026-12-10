import { expect, test } from "vitest";
import { TRANSLATIONS } from "../../../../i18n/translation";
import { WORKSPACE_SYSTEMS_TRANSLATIONS } from "./workspace-systems.translation";

const locales = ["en", "es", "he", "hi"] as const;

test("every locale has identical, non-empty keys and is composed centrally", () => {
  expect(Object.keys(WORKSPACE_SYSTEMS_TRANSLATIONS).sort()).toEqual([
    ...locales,
  ]);
  const keys = Object.keys(WORKSPACE_SYSTEMS_TRANSLATIONS.en).sort();
  for (const locale of locales) {
    const catalog = WORKSPACE_SYSTEMS_TRANSLATIONS[locale];
    expect(Object.keys(catalog).sort()).toEqual(keys);
    for (const value of Object.values(catalog)) expect(value).not.toBe("");
    expect(TRANSLATIONS[locale]).toMatchObject(catalog);
  }
});

test("interpolated copy keeps its placeholders in every locale", () => {
  for (const locale of locales) {
    const catalog = WORKSPACE_SYSTEMS_TRANSLATIONS[locale];
    expect(catalog["app.dashboard.workspaceSystems.select"]).toContain(
      "{name}",
    );
    expect(catalog["app.dashboard.workspaceSystems.selected"]).toContain(
      "{name}",
    );
  }
});

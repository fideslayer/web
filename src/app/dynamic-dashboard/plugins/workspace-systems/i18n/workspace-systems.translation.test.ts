import { expect, test } from "vitest";
import { TRANSLATIONS } from "../../../../../i18n/translation";
import { TRANSLATIONS_LOCALES } from "../../../../../i18n/translation.locales";
import { WORKSPACE_SYSTEMS_TRANSLATIONS } from "./workspace-systems.translation";
import { WORKSPACE_SYSTEMS_TRANSLATIONS_LOCALES } from "./workspace-systems.translation.locales";

const locales = ["en", "es", "he", "hi"] as const;
const catalogs = {
  en: WORKSPACE_SYSTEMS_TRANSLATIONS.en,
  ...WORKSPACE_SYSTEMS_TRANSLATIONS_LOCALES,
};
const dictionaries = { ...TRANSLATIONS, ...TRANSLATIONS_LOCALES };

test("every locale has identical, non-empty keys and is composed centrally", () => {
  expect(Object.keys(catalogs).sort()).toEqual([...locales]);
  const keys = Object.keys(catalogs.en).sort();
  for (const locale of locales) {
    const catalog = catalogs[locale];
    expect(Object.keys(catalog).sort()).toEqual(keys);
    for (const value of Object.values(catalog)) expect(value).not.toBe("");
    expect(dictionaries[locale]).toMatchObject(catalog);
  }
});

test("interpolated copy keeps its placeholders in every locale", () => {
  for (const locale of locales) {
    const catalog = catalogs[locale];
    expect(catalog["app.dashboard.workspaceSystems.select"]).toContain(
      "{name}",
    );
    expect(catalog["app.dashboard.workspaceSystems.selected"]).toContain(
      "{name}",
    );
  }
});

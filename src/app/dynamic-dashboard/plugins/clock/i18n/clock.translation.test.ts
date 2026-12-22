import { expect, test } from "vitest";
import { HOME_TRANSLATIONS } from "../../../../../i18n/additional/page-copy/home.translation";
import { TRANSLATIONS } from "../../../../../i18n/translation";
import { TRANSLATIONS_LOCALES } from "../../../../../i18n/translation.locales";
import { CLOCK_TRANSLATIONS } from "./clock.translation";
import { CLOCK_TRANSLATIONS_LOCALES } from "./clock.translation.locales";

const catalogs = { en: CLOCK_TRANSLATIONS.en, ...CLOCK_TRANSLATIONS_LOCALES };
const dictionaries = { ...TRANSLATIONS, ...TRANSLATIONS_LOCALES };

test("composes every plugin locale with identical keys", () => {
  expect(Object.keys(catalogs).sort()).toEqual(
    Object.keys(dictionaries).sort(),
  );
  for (const locale of ["en", "es", "he", "hi"] as const) {
    const catalog = catalogs[locale];
    expect(Object.keys(catalog).sort()).toEqual([...clockKeys].sort());
    expect(dictionaries[locale]).toMatchObject(catalog);
  }
});

const clockKeys = [
  "app.dashboard.clock",
  "app.dashboard.clockAt",
  "app.dashboard.clockDateTime",
  "app.dashboard.localTime",
] as const;

test("shared home catalogs do not own clock plugin copy", () => {
  for (const catalog of Object.values(HOME_TRANSLATIONS)) {
    for (const key of clockKeys) expect(catalog).not.toHaveProperty(key);
    expect(catalog).toHaveProperty("app.layout.dynamicDashboard");
  }
});

test.each([
  ["en", "Clock", "Local time"],
  ["es", "Reloj", "Hora local"],
  ["he", "שעון", "זמן מקומי"],
  ["hi", "घड़ी", "स्थानीय समय"],
] as const)(
  "preserves the %s clock translations",
  (locale, clock, localTime) => {
    expect(dictionaries[locale]["app.dashboard.clock"]).toBe(clock);
    expect(dictionaries[locale]["app.dashboard.clockAt"]).toBe(
      `${clock} · {timeZone}`,
    );
    expect(dictionaries[locale]["app.dashboard.clockDateTime"]).toBe(
      "{date}, {time} · {timeZone}",
    );
    expect(dictionaries[locale]["app.dashboard.localTime"]).toBe(localTime);
  },
);

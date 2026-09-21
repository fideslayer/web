import { expect, test } from "vitest";
import { HOME_TRANSLATIONS } from "../../../../i18n/additional/home.translation";
import { TRANSLATIONS } from "../../../../i18n/translation";

import { CLOCK_TRANSLATIONS } from "./clock.translation";

test("composes every plugin locale with identical keys", () => {
  expect(Object.keys(CLOCK_TRANSLATIONS).sort()).toEqual(
    Object.keys(TRANSLATIONS).sort(),
  );
  for (const locale of ["en", "es", "he", "hi"] as const) {
    const catalog = CLOCK_TRANSLATIONS[locale];
    expect(Object.keys(catalog).sort()).toEqual([...clockKeys].sort());
    expect(TRANSLATIONS[locale]).toMatchObject(catalog);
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
    expect(TRANSLATIONS[locale]["app.dashboard.clock"]).toBe(clock);
    expect(TRANSLATIONS[locale]["app.dashboard.clockAt"]).toBe(
      `${clock} · {timeZone}`,
    );
    expect(TRANSLATIONS[locale]["app.dashboard.clockDateTime"]).toBe(
      "{date}, {time} · {timeZone}",
    );
    expect(TRANSLATIONS[locale]["app.dashboard.localTime"]).toBe(localTime);
  },
);

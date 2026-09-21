// cspell:disable
import type { Locale } from "../../../../i18n/translation";

const ENGLISH_TRANSLATIONS = {
  "app.dashboard.clock": "Clock",
  "app.dashboard.clockAt": "Clock · {timeZone}",
  "app.dashboard.clockDateTime": "{date}, {time} · {timeZone}",
  "app.dashboard.localTime": "Local time",
} as const;

export type ClockTranslationKey = keyof typeof ENGLISH_TRANSLATIONS;

export const CLOCK_TRANSLATIONS = {
  en: ENGLISH_TRANSLATIONS,
  es: {
    "app.dashboard.clock": "Reloj",
    "app.dashboard.clockAt": "Reloj · {timeZone}",
    "app.dashboard.clockDateTime": "{date}, {time} · {timeZone}",
    "app.dashboard.localTime": "Hora local",
  },
  he: {
    "app.dashboard.clock": "שעון",
    "app.dashboard.clockAt": "שעון · {timeZone}",
    "app.dashboard.clockDateTime": "{date}, {time} · {timeZone}",
    "app.dashboard.localTime": "זמן מקומי",
  },
  hi: {
    "app.dashboard.clock": "घड़ी",
    "app.dashboard.clockAt": "घड़ी · {timeZone}",
    "app.dashboard.clockDateTime": "{date}, {time} · {timeZone}",
    "app.dashboard.localTime": "स्थानीय समय",
  },
} as const satisfies Record<Locale, Record<ClockTranslationKey, string>>;

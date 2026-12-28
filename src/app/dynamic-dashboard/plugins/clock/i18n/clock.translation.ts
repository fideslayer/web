// cspell:disable

const ENGLISH_TRANSLATIONS = {
  "app.dashboard.clock": "Clock",
  "app.dashboard.clockAt": "Clock · {timeZone}",
  "app.dashboard.clockDateTime": "{date}, {time} · {timeZone}",
  "app.dashboard.localTime": "Local time",
} as const;

export type ClockTranslationKey = keyof typeof ENGLISH_TRANSLATIONS;

export const CLOCK_TRANSLATIONS = {
  en: ENGLISH_TRANSLATIONS,
} as const satisfies Record<"en", Record<ClockTranslationKey, string>>;

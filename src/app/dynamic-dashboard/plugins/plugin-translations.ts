import type { Locale } from "../../../i18n/translation";
import {
  CLOCK_TRANSLATIONS,
  type ClockTranslationKey,
} from "./clock/clock.translation";
import {
  WORKSPACE_SYSTEMS_TRANSLATIONS,
  type WorkspaceSystemsTranslationKey,
} from "./workspace-systems/workspace-systems.translation";

export type PluginTranslationKey =
  ClockTranslationKey | WorkspaceSystemsTranslationKey;

/** Each plugin owns its catalog; this is the single place they are composed. */
export const PLUGIN_TRANSLATIONS = {
  en: {
    ...CLOCK_TRANSLATIONS.en,
    ...WORKSPACE_SYSTEMS_TRANSLATIONS.en,
  },
  es: {
    ...CLOCK_TRANSLATIONS.es,
    ...WORKSPACE_SYSTEMS_TRANSLATIONS.es,
  },
  he: {
    ...CLOCK_TRANSLATIONS.he,
    ...WORKSPACE_SYSTEMS_TRANSLATIONS.he,
  },
  hi: {
    ...CLOCK_TRANSLATIONS.hi,
    ...WORKSPACE_SYSTEMS_TRANSLATIONS.hi,
  },
} as const satisfies Record<Locale, Record<PluginTranslationKey, string>>;

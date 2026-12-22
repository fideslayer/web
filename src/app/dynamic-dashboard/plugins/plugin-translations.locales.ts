import { CLOCK_TRANSLATIONS_LOCALES } from "./clock/i18n/clock.translation.locales";
import { WORKSPACE_SYSTEMS_TRANSLATIONS_LOCALES } from "./workspace-systems/i18n/workspace-systems.translation.locales";

export const PLUGIN_TRANSLATIONS_LOCALES = {
  es: {
    ...CLOCK_TRANSLATIONS_LOCALES.es,
    ...WORKSPACE_SYSTEMS_TRANSLATIONS_LOCALES.es,
  },
  he: {
    ...CLOCK_TRANSLATIONS_LOCALES.he,
    ...WORKSPACE_SYSTEMS_TRANSLATIONS_LOCALES.he,
  },
  hi: {
    ...CLOCK_TRANSLATIONS_LOCALES.hi,
    ...WORKSPACE_SYSTEMS_TRANSLATIONS_LOCALES.hi,
  },
};

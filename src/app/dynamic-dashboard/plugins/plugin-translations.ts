import {
  CLOCK_TRANSLATIONS,
  type ClockTranslationKey,
} from "./clock/i18n/clock.translation";
import {
  WORKSPACE_SYSTEMS_TRANSLATIONS,
  type WorkspaceSystemsTranslationKey,
} from "./workspace-systems/i18n/workspace-systems.translation";

export type PluginTranslationKey =
  ClockTranslationKey | WorkspaceSystemsTranslationKey;

/** Each plugin owns its catalog; this is the single place they are composed. */
export const PLUGIN_TRANSLATIONS = {
  en: {
    ...CLOCK_TRANSLATIONS.en,
    ...WORKSPACE_SYSTEMS_TRANSLATIONS.en,
  },
} as const satisfies Record<"en", Record<PluginTranslationKey, string>>;

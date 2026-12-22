import { TRANSLATIONS, type Dictionary, type Locale } from "../translation";

// English loads with the entry bundle. Other dictionaries join it when their chunk loads.
export const LOADED_TRANSLATIONS: Partial<Record<Locale, Dictionary>> = {
  en: TRANSLATIONS.en,
};

export function registerTranslations(
  dictionaries: Partial<Record<Locale, Dictionary>>,
): void {
  Object.assign(LOADED_TRANSLATIONS, dictionaries);
}

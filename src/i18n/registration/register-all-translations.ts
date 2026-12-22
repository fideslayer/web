import { TRANSLATIONS_LOCALES } from "../translation.locales";
import { registerTranslations } from "./registry";

// Browser tests and Storybook render non-English text synchronously. The app loads these on demand.
registerTranslations(TRANSLATIONS_LOCALES);

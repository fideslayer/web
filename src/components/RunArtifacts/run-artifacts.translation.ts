// cspell:disable
import { useTranslation } from "../../i18n";

const EN = {
  "ui.runArtifacts.step": "Step {step}",
  "ui.runArtifacts.open": "Open",
  "ui.runArtifacts.newTab": "opens in a new tab",
  "ui.runArtifacts.missing": "Missing",
};

const TRANSLATIONS: Record<string, typeof EN> = {
  en: EN,
  es: {
    "ui.runArtifacts.step": "Paso {step}",
    "ui.runArtifacts.open": "Abrir",
    "ui.runArtifacts.newTab": "se abre en una pestaña nueva",
    "ui.runArtifacts.missing": "Falta",
  },
  he: {
    "ui.runArtifacts.step": "שלב {step}",
    "ui.runArtifacts.open": "פתיחה",
    "ui.runArtifacts.newTab": "נפתח בלשונית חדשה",
    "ui.runArtifacts.missing": "חסר",
  },
  hi: {
    "ui.runArtifacts.step": "चरण {step}",
    "ui.runArtifacts.open": "खोलें",
    "ui.runArtifacts.newTab": "नए टैब में खुलता है",
    "ui.runArtifacts.missing": "अनुपलब्ध",
  },
};

export function useRunArtifactsText() {
  const { locale } = useTranslation();
  const dictionary = TRANSLATIONS[locale] ?? EN;
  return (key: keyof typeof EN, step = "") =>
    dictionary[key].replace("{step}", step);
}

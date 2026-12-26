// cspell:disable
import { useTranslation } from "../../i18n";

const EN = {
  "ui.runArtifacts.step": "Step {step}",
  "ui.runArtifacts.open": "Open",
  "ui.runArtifacts.newTab": "opens in a new tab",
  "ui.runArtifacts.missing": "Missing",
  "ui.runArtifacts.loading": "Loading file…",
  "ui.runArtifacts.loadFailed": "This file did not load.",
  "ui.runArtifacts.listLoading": "Loading evidence files…",
  "ui.runArtifacts.listFailed":
    "Some evidence files did not load. Reload the page to try again.",
};

const TRANSLATIONS: Record<string, typeof EN> = {
  en: EN,
  es: {
    "ui.runArtifacts.step": "Paso {step}",
    "ui.runArtifacts.open": "Abrir",
    "ui.runArtifacts.newTab": "se abre en una pestaña nueva",
    "ui.runArtifacts.missing": "Falta",
    "ui.runArtifacts.loading": "Cargando archivo…",
    "ui.runArtifacts.loadFailed": "Este archivo no se cargó.",
    "ui.runArtifacts.listLoading": "Cargando archivos de evidencia…",
    "ui.runArtifacts.listFailed":
      "Algunos archivos de evidencia no se cargaron. Vuelva a cargar la página.",
  },
  he: {
    "ui.runArtifacts.step": "שלב {step}",
    "ui.runArtifacts.open": "פתיחה",
    "ui.runArtifacts.newTab": "נפתח בלשונית חדשה",
    "ui.runArtifacts.missing": "חסר",
    "ui.runArtifacts.loading": "הקובץ בטעינה…",
    "ui.runArtifacts.loadFailed": "טעינת הקובץ נכשלה.",
    "ui.runArtifacts.listLoading": "קבצי הראיות בטעינה…",
    "ui.runArtifacts.listFailed":
      "חלק מקבצי הראיות לא נטענו. טענו את העמוד מחדש.",
  },
  hi: {
    "ui.runArtifacts.step": "चरण {step}",
    "ui.runArtifacts.open": "खोलें",
    "ui.runArtifacts.newTab": "नए टैब में खुलता है",
    "ui.runArtifacts.missing": "अनुपलब्ध",
    "ui.runArtifacts.loading": "फ़ाइल लोड हो रही है…",
    "ui.runArtifacts.loadFailed": "यह फ़ाइल लोड नहीं हुई।",
    "ui.runArtifacts.listLoading": "साक्ष्य फ़ाइलें लोड हो रही हैं…",
    "ui.runArtifacts.listFailed": "कुछ साक्ष्य फ़ाइलें लोड नहीं हुईं। पेज फिर से लोड करें।",
  },
};

export function useRunArtifactsText() {
  const { locale } = useTranslation();
  const dictionary = TRANSLATIONS[locale] ?? EN;
  return (key: keyof typeof EN, step = "") =>
    dictionary[key].replace("{step}", step);
}

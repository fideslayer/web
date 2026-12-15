// cspell:disable

import { type Locale, useTranslation } from "../../../../../../i18n";

const RUN_REPORT_EN = {
  "ui.runReport.loading": "Loading report",
  "ui.runReport.loadError": "The report could not be loaded. Try again later.",
  "ui.runReport.opensNewTab": "opens in a new tab",
  "ui.runReport.summaryLabel": "Agent summary",
  "ui.runReport.evidenceLabel": "Evidence",
  "ui.runReport.noEvidence": "No evidence files.",
  "ui.runReport.flowsPassedOf": "{passed} of {total} flows passed",
  "ui.runReport.flowsHeading": "Flows · {count} passed",
  "ui.runReport.flowsFailedHeading":
    "Flows · {count} failed · press a flow to dive in",
  "ui.runReport.flowPassed": "Passed",
  "ui.runReport.flowFailed": "Failed",
  "ui.runReport.stepsOf": "{passed} of {total} steps",
  "ui.runReport.backToVerdict": "Back to verdict",
  "ui.runReport.forNerds": "For nerds",
  "ui.runReport.empty": "No report yet.",
};

export type RunReportTranslationKey = keyof typeof RUN_REPORT_EN;

// Typed per locale: a missing key in any locale fails tsc.
const RUN_REPORT_TRANSLATIONS: Record<
  Locale,
  Record<RunReportTranslationKey, string>
> = {
  en: RUN_REPORT_EN,
  es: {
    "ui.runReport.loading": "Cargando informe",
    "ui.runReport.loadError":
      "No se pudo cargar el informe. Inténtalo más tarde.",
    "ui.runReport.opensNewTab": "se abre en una pestaña nueva",
    "ui.runReport.summaryLabel": "Resumen del agente",
    "ui.runReport.evidenceLabel": "Evidencia",
    "ui.runReport.noEvidence": "No hay archivos de evidencia.",
    "ui.runReport.flowsPassedOf": "{passed} de {total} flujos superados",
    "ui.runReport.flowsHeading": "Flujos · {count} superados",
    "ui.runReport.flowsFailedHeading":
      "Flujos · {count} fallidos · pulsa un flujo para verlo",
    "ui.runReport.flowPassed": "Superado",
    "ui.runReport.flowFailed": "Fallido",
    "ui.runReport.stepsOf": "{passed} de {total} pasos",
    "ui.runReport.backToVerdict": "Volver al veredicto",
    "ui.runReport.forNerds": "Para expertos",
    "ui.runReport.empty": "Aún no hay informe.",
  },
  he: {
    "ui.runReport.loading": "טוען דוח",
    "ui.runReport.loadError": "לא ניתן לטעון את הדוח. נסו שוב מאוחר יותר.",
    "ui.runReport.opensNewTab": "נפתח בכרטיסייה חדשה",
    "ui.runReport.summaryLabel": "סיכום הסוכן",
    "ui.runReport.evidenceLabel": "ראיות",
    "ui.runReport.noEvidence": "אין קובצי ראיות.",
    "ui.runReport.flowsPassedOf": "{passed} מתוך {total} זרימות עברו",
    "ui.runReport.flowsHeading": "זרימות · {count} עברו",
    "ui.runReport.flowsFailedHeading":
      "זרימות · {count} נכשלו · לחצו על זרימה כדי להעמיק",
    "ui.runReport.flowPassed": "עבר",
    "ui.runReport.flowFailed": "נכשל",
    "ui.runReport.stepsOf": "{passed} מתוך {total} שלבים",
    "ui.runReport.backToVerdict": "חזרה לפסיקה",
    "ui.runReport.forNerds": "לחובבי טכנולוגיה",
    "ui.runReport.empty": "אין דוח עדיין.",
  },
  hi: {
    "ui.runReport.loading": "रिपोर्ट लोड हो रही है",
    "ui.runReport.loadError":
      "रिपोर्ट लोड नहीं हो सकी। बाद में फिर कोशिश करें।",
    "ui.runReport.opensNewTab": "नए टैब में खुलता है",
    "ui.runReport.summaryLabel": "एजेंट का सारांश",
    "ui.runReport.evidenceLabel": "साक्ष्य",
    "ui.runReport.noEvidence": "कोई साक्ष्य फ़ाइल नहीं।",
    "ui.runReport.flowsPassedOf": "{total} में से {passed} फ़्लो पास",
    "ui.runReport.flowsHeading": "फ़्लो · {count} पास",
    "ui.runReport.flowsFailedHeading":
      "फ़्लो · {count} विफल · किसी फ़्लो को खोलने के लिए दबाएँ",
    "ui.runReport.flowPassed": "पास",
    "ui.runReport.flowFailed": "विफल",
    "ui.runReport.stepsOf": "{total} में से {passed} चरण",
    "ui.runReport.backToVerdict": "निर्णय पर वापस",
    "ui.runReport.forNerds": "तकनीकी विवरण",
    "ui.runReport.empty": "अभी कोई रिपोर्ट नहीं।",
  },
};

/**
 * Reads one report string and fills {name} placeholders.
 * @param locale the signed-in user's locale
 * @param key the report string key
 * @param variables values for the {name} placeholders
 * @returns the filled string
 */
function runReportText(
  locale: Locale,
  key: RunReportTranslationKey,
  variables: Record<string, string | number> = {},
): string {
  const template = RUN_REPORT_TRANSLATIONS[locale][key];
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name: string) =>
    String(variables[name] ?? match),
  );
}

/** Returns the report translator for the signed-in user's locale. */
export function useRunReportText() {
  const { locale } = useTranslation();
  return (
    key: RunReportTranslationKey,
    variables?: Record<string, string | number>,
  ) => runReportText(locale, key, variables);
}

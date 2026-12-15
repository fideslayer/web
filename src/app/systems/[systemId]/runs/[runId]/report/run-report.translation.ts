// cspell:disable

import { type Locale, useTranslation } from "../../../../../../i18n";

const RUN_REPORT_TRANSLATIONS = {
  en: {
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
  },
  he: {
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
};

export type RunReportTranslationKey = keyof typeof RUN_REPORT_TRANSLATIONS.en;

/**
 * Reads one report string and fills {name} placeholders. Locales without their own strings
 * (es, hi) read English.
 * @param locale
 * @param key
 * @param variables
 */
export function runReportText(
  locale: Locale,
  key: RunReportTranslationKey,
  variables: Record<string, string | number> = {},
): string {
  const dictionary =
    RUN_REPORT_TRANSLATIONS[locale as "en" | "he"] ??
    RUN_REPORT_TRANSLATIONS.en;
  const template: string = dictionary[key];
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

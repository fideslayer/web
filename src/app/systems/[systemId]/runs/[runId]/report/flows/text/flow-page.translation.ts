// cspell:disable

import { type Locale, useTranslation } from "../../../../../../../../i18n";
import { FLOW_PAGE_TRANSLATIONS_LOCALES } from "./flow-page.translation.locales";

const FLOW_PAGE_TRANSLATIONS = {
  en: {
    "ui.flowPage.reportCrumb": "Run report",
    "ui.flowPage.crumb": "{flow} · flow {index} of {total}",
    "ui.flowPage.failed": "FAILED",
    "ui.flowPage.passed": "PASSED",
    "ui.flowPage.stepsPassed": "{passed} of {total} steps passed",
    "ui.flowPage.whatHappened": "What happened",
    "ui.flowPage.noText": "No agent text.",
    "ui.flowPage.stepsLabel": "Steps",
    "ui.flowPage.stepPassed": "Passed",
    "ui.flowPage.stepFailed": "Failed",
    "ui.flowPage.stepSkipped": "Skipped",
    "ui.flowPage.evidenceLabel": "Evidence",
    "ui.flowPage.evidenceFailedStep": "Failed step {step} · Evidence",
    "ui.flowPage.evidenceLastStep": "Last step {step} · Evidence",
    "ui.flowPage.screenshotStep": "Screenshot · Step {step}",
    "ui.flowPage.videoStep": "Video · Step {step}",
    "ui.flowPage.failedAtStep": "failed at step {step}",
    "ui.flowPage.noEvidence": "No evidence files.",
    "ui.flowPage.backToReport": "Back to the report",
    "ui.flowPage.nextFailing": "Next failing flow: {name}",
    "ui.flowPage.next": "Next flow: {name}",
    "ui.flowPage.notFound": "This flow is not in the report.",
    "ui.flowPage.opensNewTab": "opens in a new tab",
    "ui.flowPage.loading": "Loading flow",
    "ui.flowPage.loadError": "The flow could not be loaded. Try again later.",
    "ui.flowPage.breadcrumbLabel": "Breadcrumb",
    "ui.flowPage.actionsLabel": "Flow actions",
  },
  he: {
    "ui.flowPage.reportCrumb": "דוח הרצה",
    "ui.flowPage.crumb": "{flow} · זרימה {index} מתוך {total}",
    "ui.flowPage.failed": "נכשל",
    "ui.flowPage.passed": "עבר",
    "ui.flowPage.stepsPassed": "{passed} מתוך {total} שלבים עברו",
    "ui.flowPage.whatHappened": "מה קרה",
    "ui.flowPage.noText": "אין טקסט של הסוכן.",
    "ui.flowPage.stepsLabel": "שלבים",
    "ui.flowPage.stepPassed": "עבר",
    "ui.flowPage.stepFailed": "נכשל",
    "ui.flowPage.stepSkipped": "דולג",
    "ui.flowPage.evidenceLabel": "ראיות",
    "ui.flowPage.evidenceFailedStep": "שלב {step} שנכשל · ראיות",
    "ui.flowPage.evidenceLastStep": "שלב אחרון {step} · ראיות",
    "ui.flowPage.screenshotStep": "צילום מסך · שלב {step}",
    "ui.flowPage.videoStep": "סרטון · שלב {step}",
    "ui.flowPage.failedAtStep": "נכשל בשלב {step}",
    "ui.flowPage.noEvidence": "אין קובצי ראיות.",
    "ui.flowPage.backToReport": "חזרה לדוח",
    "ui.flowPage.nextFailing": "הזרימה הנכשלת הבאה: {name}",
    "ui.flowPage.next": "הזרימה הבאה: {name}",
    "ui.flowPage.notFound": "הזרימה לא נמצאת בדוח.",
    "ui.flowPage.opensNewTab": "נפתח בכרטיסייה חדשה",
    "ui.flowPage.loading": "טוען זרימה",
    "ui.flowPage.loadError": "לא ניתן לטעון את הזרימה. נסו שוב מאוחר יותר.",
    "ui.flowPage.breadcrumbLabel": "נתיב ניווט",
    "ui.flowPage.actionsLabel": "פעולות הזרימה",
  },
} as const;

export type FlowPageTranslationKey = keyof typeof FLOW_PAGE_TRANSLATIONS.en;

const DICTIONARIES: Record<Locale, Record<FlowPageTranslationKey, string>> = {
  ...FLOW_PAGE_TRANSLATIONS,
  ...FLOW_PAGE_TRANSLATIONS_LOCALES,
};

/**
 * Reads one flow page string and fills {name} placeholders.
 * @param locale the signed-in user's locale
 * @param key the translation key
 * @param variables values for the {name} placeholders
 * @returns the filled string
 */
function flowPageText(
  locale: Locale,
  key: FlowPageTranslationKey,
  variables: Record<string, string | number> = {},
): string {
  const template = DICTIONARIES[locale][key];
  return template.replaceAll(/\{([a-zA-Z0-9_]+)\}/g, (match, name: string) =>
    String(variables[name] ?? match),
  );
}

/**
 * Returns the flow page translator for the signed-in user's locale.
 * @returns a function that reads one flow page string
 */
export function useFlowPageText() {
  const { locale } = useTranslation();
  return (
    key: FlowPageTranslationKey,
    variables?: Record<string, string | number>,
  ) => flowPageText(locale, key, variables);
}

// cspell:disable

import { type Locale, useTranslation } from "../../../../../../../i18n";
import { RUN_REPORT_TRANSLATIONS_LOCALES } from "./run-report.translation.locales";

const RUN_REPORT_EN = {
  "ui.runReport.title": "Run report",
  "ui.runReport.actionsLabel": "Report actions",
  "ui.runReport.loading": "Loading report",
  "ui.runReport.loadError": "The report could not be loaded. Try again later.",
  "ui.runReport.opensNewTab": "opens in a new tab",
  "ui.runReport.summaryLabel": "Agent summary",
  "ui.runReport.evidenceLabel": "Evidence",
  "ui.runReport.noEvidence": "No evidence files.",
  "ui.runReport.flowsPassedOf": "{passed} of {total} flows passed",
  "ui.runReport.flowsHeading": "Flows · {count} passed",
  "ui.runReport.flowsFailedHeading": "Flows · {count} failed",
  "ui.runReport.flowPassed": "Passed",
  "ui.runReport.flowFailed": "Failed",
  "ui.runReport.stepsOf": "{passed} of {total} steps",
  "ui.runReport.backToVerdict": "Back to verdict",
  "ui.runReport.forNerds": "For nerds",
  "ui.runReport.empty": "No report yet.",
  "ui.runReport.evidenceKicker": "Evidence for this sentence",
  "ui.runReport.evidenceClose": "Close",
  "ui.runReport.evidenceOpenStep": "Open step in the report",
  "ui.runReport.evidenceOpenFlow": "Open the flow: {name}",
  "ui.runReport.evidenceStep": "Step {key}",
  "ui.runReport.evidenceArtifact": "Artifact",
  "ui.runReport.evidenceVideoAt": "Video at {time}",
  "ui.runReport.evidenceClip": "Video clip {start} to {end}",
  "ui.runReport.evidenceLines": "Log lines {start} to {end}",
  "ui.runReport.evidenceStepLabel": "Step",
  "ui.runReport.evidenceScreenshot": "Screenshot",
  "ui.runReport.evidenceVideo": "Video clip",
  "ui.runReport.evidenceLog": "Log",
};

export type RunReportTranslationKey = keyof typeof RUN_REPORT_EN;

// Typed per locale: a missing key in any locale fails tsc.
const RUN_REPORT_TRANSLATIONS: Record<
  Locale,
  Record<RunReportTranslationKey, string>
> = {
  en: RUN_REPORT_EN,
  ...RUN_REPORT_TRANSLATIONS_LOCALES,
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

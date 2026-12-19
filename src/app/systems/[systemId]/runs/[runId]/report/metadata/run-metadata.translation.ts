import type { Locale } from "../../../../../../../i18n";

const RUN_METADATA_TRANSLATIONS_EN = {
  "ui.runMetadata.title": "Run metadata",
  "ui.runMetadata.subtitle": "Technical details of this run",
  "ui.runMetadata.back": "Back to the report",
  "ui.runMetadata.loading": "Loading run metadata",
  "ui.runMetadata.loadFailed": "Run metadata did not load",
  "ui.runMetadata.loadFailedDescription":
    "Reload the page to try again. If it keeps failing, contact support.",
  "ui.runMetadata.empty": "This run has no metadata yet.",
  "ui.runMetadata.column.run": "Run",
  "ui.runMetadata.column.timingAndCost": "Timing and cost",
  "ui.runMetadata.column.evidenceAndReview": "Evidence and review",
  "ui.runMetadata.row.runId": "Run id",
  "ui.runMetadata.row.status": "Status",
  "ui.runMetadata.row.flow": "Flow",
  "ui.runMetadata.row.environment": "Environment",
  "ui.runMetadata.row.executionTarget": "Execution target",
  "ui.runMetadata.row.trigger": "Trigger",
  "ui.runMetadata.row.createdBy": "Created by",
  "ui.runMetadata.row.created": "Created",
  "ui.runMetadata.row.finished": "Finished",
  "ui.runMetadata.row.runTime": "Run time",
  "ui.runMetadata.row.artifacts": "Artifacts",
  "ui.runMetadata.row.video": "Video",
  "ui.runMetadata.row.logLines": "Log lines",
  "ui.runMetadata.row.agentResult": "Agent result",
  "ui.runMetadata.row.reviewedBy": "Reviewed by",
  "ui.runMetadata.row.reviewDecision": "Review decision",
  "ui.runMetadata.row.reviewedAt": "Reviewed at",
};

export type RunMetadataTranslationKey =
  keyof typeof RUN_METADATA_TRANSLATIONS_EN;

// cspell:disable
const RUN_METADATA_TRANSLATIONS_HE: Record<RunMetadataTranslationKey, string> =
  {
    "ui.runMetadata.title": "מטא-נתונים של הרצה",
    "ui.runMetadata.subtitle": "פרטים טכניים על ההרצה",
    "ui.runMetadata.back": "חזרה לדוח",
    "ui.runMetadata.loading": "טוען מטא-נתונים של ההרצה",
    "ui.runMetadata.loadFailed": "טעינת המטא-נתונים של ההרצה נכשלה",
    "ui.runMetadata.loadFailedDescription":
      "טענו את הדף מחדש כדי לנסות שוב. אם הבעיה נמשכת, פנו לתמיכה.",
    "ui.runMetadata.empty": "עדיין אין מטא-נתונים להרצה הזו.",
    "ui.runMetadata.column.run": "הרצה",
    "ui.runMetadata.column.timingAndCost": "זמנים ועלות",
    "ui.runMetadata.column.evidenceAndReview": "ראיות וסקירה",
    "ui.runMetadata.row.runId": "מזהה הרצה",
    "ui.runMetadata.row.status": "סטטוס",
    "ui.runMetadata.row.flow": "תהליך",
    "ui.runMetadata.row.environment": "סביבה",
    "ui.runMetadata.row.executionTarget": "יעד ביצוע",
    "ui.runMetadata.row.trigger": "מקור הפעלה",
    "ui.runMetadata.row.createdBy": "נוצר על ידי",
    "ui.runMetadata.row.created": "נוצר",
    "ui.runMetadata.row.finished": "הסתיים",
    "ui.runMetadata.row.runTime": "זמן הרצה",
    "ui.runMetadata.row.artifacts": "ארטיפקטים",
    "ui.runMetadata.row.video": "וידאו",
    "ui.runMetadata.row.logLines": "שורות לוג",
    "ui.runMetadata.row.agentResult": "תוצאת הסוכן",
    "ui.runMetadata.row.reviewedBy": "נסקר על ידי",
    "ui.runMetadata.row.reviewDecision": "החלטת סקירה",
    "ui.runMetadata.row.reviewedAt": "נסקר ב",
  };
// cspell:enable

const RUN_METADATA_TRANSLATIONS: Partial<
  Record<Locale, Record<RunMetadataTranslationKey, string>>
> = {
  en: RUN_METADATA_TRANSLATIONS_EN,
  he: RUN_METADATA_TRANSLATIONS_HE,
};

/**
 * Reads one metadata string. Locales without their own dictionary fall back to English.
 * @param locale
 * @param key
 */
export function runMetadataText(
  locale: Locale,
  key: RunMetadataTranslationKey,
): string {
  return (RUN_METADATA_TRANSLATIONS[locale] ?? RUN_METADATA_TRANSLATIONS_EN)[
    key
  ];
}

// cspell:disable

const RUN_VERDICT_TRANSLATIONS = {
  en: {
    "ui.runVerdict.verdictLabel": "Verdict",
    "ui.runVerdict.subtitleRun": "Run {runId}",
    "ui.runVerdict.confidence": "confidence",
    "ui.runVerdict.pendingReviewBody":
      "The run finished and is waiting for a review decision.",
    "ui.runVerdict.noRunBody": "No run exists for this link.",
    "ui.runVerdict.notRunYetBody": "The run is ready and has not started.",
    "ui.runVerdict.progressLabel": "Run progress",
    "ui.runVerdict.phaseComplete": "Complete",
    "ui.runVerdict.liveLogLabel": "Live log",
    "ui.runVerdict.bugVideoCaption": "Bug video recorded by the agent",
    "ui.runVerdict.openRun": "Open run",
    "ui.runVerdict.promptText":
      "Open the FidesLayer run {runId} and check its verdict: {runUrl}",
  },
  hi: {
    "ui.runVerdict.verdictLabel": "निर्णय",
    "ui.runVerdict.subtitleRun": "रन {runId}",
    "ui.runVerdict.confidence": "भरोसा",
    "ui.runVerdict.pendingReviewBody":
      "रन पूरा हो गया है और समीक्षा के निर्णय की प्रतीक्षा कर रहा है।",
    "ui.runVerdict.noRunBody": "इस लिंक के लिए कोई रन नहीं है।",
    "ui.runVerdict.notRunYetBody": "रन तैयार है और अभी शुरू नहीं हुआ है।",
    "ui.runVerdict.progressLabel": "रन की प्रगति",
    "ui.runVerdict.phaseComplete": "पूर्ण",
    "ui.runVerdict.liveLogLabel": "लाइव लॉग",
    "ui.runVerdict.bugVideoCaption": "एजेंट द्वारा रिकॉर्ड किया गया बग वीडियो",
    "ui.runVerdict.openRun": "रन खोलें",
    "ui.runVerdict.promptText":
      "FidesLayer रन {runId} खोलें और उसका निर्णय जांचें: {runUrl}",
  },
  es: {
    "ui.runVerdict.verdictLabel": "Veredicto",
    "ui.runVerdict.subtitleRun": "Ejecución {runId}",
    "ui.runVerdict.confidence": "confianza",
    "ui.runVerdict.pendingReviewBody":
      "La ejecución terminó y espera una decisión de revisión.",
    "ui.runVerdict.noRunBody": "No existe una ejecución para este enlace.",
    "ui.runVerdict.notRunYetBody":
      "La ejecución está lista y aún no ha empezado.",
    "ui.runVerdict.progressLabel": "Progreso de la ejecución",
    "ui.runVerdict.phaseComplete": "Completada",
    "ui.runVerdict.liveLogLabel": "Registro en vivo",
    "ui.runVerdict.bugVideoCaption": "Video del error grabado por el agente",
    "ui.runVerdict.openRun": "Abrir ejecución",
    "ui.runVerdict.promptText":
      "Abre la ejecución {runId} de FidesLayer y revisa su veredicto: {runUrl}",
  },
  he: {
    "ui.runVerdict.verdictLabel": "פסיקה",
    "ui.runVerdict.subtitleRun": "הרצה {runId}",
    "ui.runVerdict.confidence": "ביטחון",
    "ui.runVerdict.pendingReviewBody": "ההרצה הסתיימה וממתינה להחלטת הבדיקה.",
    "ui.runVerdict.noRunBody": "אין הרצה לקישור הזה.",
    "ui.runVerdict.notRunYetBody": "ההרצה מוכנה ועוד לא התחילה.",
    "ui.runVerdict.progressLabel": "התקדמות ההרצה",
    "ui.runVerdict.phaseComplete": "הושלמה",
    "ui.runVerdict.liveLogLabel": "יומן חי",
    "ui.runVerdict.bugVideoCaption": "סרטון באג שהוקלט על ידי הסוכן",
    "ui.runVerdict.openRun": "פתיחת הרצה",
    "ui.runVerdict.promptText":
      "פתחו את ההרצה {runId} ב-FidesLayer ובדקו את הפסיקה: {runUrl}",
  },
};

export type RunVerdictTranslationKey = keyof typeof RUN_VERDICT_TRANSLATIONS.en;

export type RunVerdictLocale = keyof typeof RUN_VERDICT_TRANSLATIONS;

/**
 * Reads one verdict string for a locale and fills {name} placeholders. Only the verdict
 * page reads these strings, so they stay out of the shared translation dictionary.
 * @param locale
 * @param key
 * @param variables
 */
export function runVerdictText(
  locale: RunVerdictLocale,
  key: RunVerdictTranslationKey,
  variables: Record<string, string | number> = {},
): string {
  const template: string = RUN_VERDICT_TRANSLATIONS[locale][key];
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name: string) =>
    String(variables[name] ?? match),
  );
}

// cspell:disable

export const RUN_VERDICT_TRANSLATIONS = {
  en: {
    "ui.runVerdict.verdictLabel": "Verdict",
    "ui.runVerdict.subtitleRun": "Run {runId}",
    "ui.runVerdict.confidence": "confidence",
    "ui.runVerdict.pendingReviewBody":
      "The run passed review but a person must record the decision.",
    "ui.runVerdict.noRunBody": "No run exists for this link.",
    "ui.runVerdict.notRunYetBody": "The run is ready and has not started.",
    "ui.runVerdict.progressLabel": "Run progress",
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
      "रन समीक्षा पास कर चुका है, लेकिन निर्णय एक व्यक्ति को दर्ज करना होगा।",
    "ui.runVerdict.noRunBody": "इस लिंक के लिए कोई रन नहीं है।",
    "ui.runVerdict.notRunYetBody": "रन तैयार है और अभी शुरू नहीं हुआ है।",
    "ui.runVerdict.progressLabel": "रन की प्रगति",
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
      "La ejecución pasó la revisión, pero una persona debe registrar la decisión.",
    "ui.runVerdict.noRunBody": "No existe una ejecución para este enlace.",
    "ui.runVerdict.notRunYetBody":
      "La ejecución está lista y aún no ha empezado.",
    "ui.runVerdict.progressLabel": "Progreso de la ejecución",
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
    "ui.runVerdict.pendingReviewBody":
      "ההרצה עברה בדיקה, אך יש לתעד את ההחלטה באופן ידני.",
    "ui.runVerdict.noRunBody": "אין הרצה לקישור הזה.",
    "ui.runVerdict.notRunYetBody": "ההרצה מוכנה ועוד לא התחילה.",
    "ui.runVerdict.progressLabel": "התקדמות ההרצה",
    "ui.runVerdict.liveLogLabel": "יומן חי",
    "ui.runVerdict.bugVideoCaption": "סרטון באג שהוקלט על ידי הסוכן",
    "ui.runVerdict.openRun": "פתיחת הרצה",
    "ui.runVerdict.promptText":
      "פתחו את ההרצה {runId} ב-FidesLayer ובדקו את הפסיקה: {runUrl}",
  },
};

export type RunVerdictTranslationKey = keyof typeof RUN_VERDICT_TRANSLATIONS.en;

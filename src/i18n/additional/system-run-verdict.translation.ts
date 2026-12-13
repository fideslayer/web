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
    "ui.runVerdict.liveLogLabel": "Live log",
    "ui.runVerdict.bugVideoCaption": "Bug video recorded by the agent",
    "ui.runVerdict.openRun": "Open run",
    "ui.runVerdict.promptText":
      "Open the FidesLayer run {runId} and check its verdict: {runUrl}",
    "ui.runVerdict.headSha": "head {sha}",
    "ui.runVerdict.checkRed": "check red",
    "ui.runVerdict.noRunPromptTarget": "{repository}#{pr}",
    "ui.runVerdict.noRunPromptTargetUnknown": "the pull request",
    "ui.runVerdict.noRunPromptText":
      "FidesLayer has no run for {target}. Run the System flows for this pull request so the gate can validate it: {flowsUrl}",
    "ui.runVerdict.noRunCopyTitle": "Copy prompt",
    "ui.runVerdict.noRunCopyBody":
      "Paste it into your AI agent. It runs the flows and submits the result.",
    "ui.runVerdict.noRunManualTitle": "Run manually",
    "ui.runVerdict.noRunManualBody":
      "Test the flows yourself and upload the evidence.",
    "ui.runVerdict.noRunSetupTitle": "FidesLayer setup",
    "ui.runVerdict.noRunSetupBody":
      "Connect the MCP server and GitHub App so runs start on every push.",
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
    "ui.runVerdict.liveLogLabel": "लाइव लॉग",
    "ui.runVerdict.bugVideoCaption": "एजेंट द्वारा रिकॉर्ड किया गया बग वीडियो",
    "ui.runVerdict.openRun": "रन खोलें",
    "ui.runVerdict.promptText":
      "FidesLayer रन {runId} खोलें और उसका निर्णय जांचें: {runUrl}",
    "ui.runVerdict.headSha": "head {sha}",
    "ui.runVerdict.checkRed": "check लाल",
    "ui.runVerdict.noRunPromptTarget": "{repository}#{pr}",
    "ui.runVerdict.noRunPromptTargetUnknown": "पुल रिक्वेस्ट",
    "ui.runVerdict.noRunPromptText":
      "FidesLayer के पास {target} के लिए कोई रन नहीं है। गेट इसे जाँच सके, इसलिए इस पुल रिक्वेस्ट के लिए System के flows चलाएँ: {flowsUrl}",
    "ui.runVerdict.noRunCopyTitle": "प्रॉम्प्ट कॉपी करें",
    "ui.runVerdict.noRunCopyBody":
      "इसे अपने AI एजेंट में चिपकाएँ। वह flows चलाता है और परिणाम भेजता है।",
    "ui.runVerdict.noRunManualTitle": "मैन्युअली चलाएँ",
    "ui.runVerdict.noRunManualBody": "flows स्वयं जाँचें और सबूत अपलोड करें।",
    "ui.runVerdict.noRunSetupTitle": "FidesLayer सेटअप",
    "ui.runVerdict.noRunSetupBody":
      "MCP सर्वर और GitHub App कनेक्ट करें ताकि हर push पर रन शुरू हों।",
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
    "ui.runVerdict.liveLogLabel": "Registro en vivo",
    "ui.runVerdict.bugVideoCaption": "Video del error grabado por el agente",
    "ui.runVerdict.openRun": "Abrir ejecución",
    "ui.runVerdict.promptText":
      "Abre la ejecución {runId} de FidesLayer y revisa su veredicto: {runUrl}",
    "ui.runVerdict.headSha": "head {sha}",
    "ui.runVerdict.checkRed": "check en rojo",
    "ui.runVerdict.noRunPromptTarget": "{repository}#{pr}",
    "ui.runVerdict.noRunPromptTargetUnknown": "el pull request",
    "ui.runVerdict.noRunPromptText":
      "FidesLayer no tiene una ejecución para {target}. Ejecuta los flows del System para este pull request para que la puerta pueda validarlo: {flowsUrl}",
    "ui.runVerdict.noRunCopyTitle": "Copiar prompt",
    "ui.runVerdict.noRunCopyBody":
      "Pégalo en tu agente de IA. Ejecuta los flows y envía el resultado.",
    "ui.runVerdict.noRunManualTitle": "Ejecutar manualmente",
    "ui.runVerdict.noRunManualBody":
      "Prueba los flows tú mismo y sube la evidencia.",
    "ui.runVerdict.noRunSetupTitle": "Configuración de FidesLayer",
    "ui.runVerdict.noRunSetupBody":
      "Conecta el servidor MCP y la GitHub App para que las ejecuciones empiecen en cada push.",
  },
  he: {
    "ui.runVerdict.verdictLabel": "פסיקה",
    "ui.runVerdict.subtitleRun": "הרצה {runId}",
    "ui.runVerdict.confidence": "ביטחון",
    "ui.runVerdict.pendingReviewBody": "ההרצה הסתיימה וממתינה להחלטת הבדיקה.",
    "ui.runVerdict.noRunBody": "אין הרצה לקישור הזה.",
    "ui.runVerdict.notRunYetBody": "ההרצה מוכנה ועוד לא התחילה.",
    "ui.runVerdict.progressLabel": "התקדמות ההרצה",
    "ui.runVerdict.liveLogLabel": "יומן חי",
    "ui.runVerdict.bugVideoCaption": "סרטון באג שהוקלט על ידי הסוכן",
    "ui.runVerdict.openRun": "פתיחת הרצה",
    "ui.runVerdict.promptText":
      "פתחו את ההרצה {runId} ב-FidesLayer ובדקו את הפסיקה: {runUrl}",
    "ui.runVerdict.headSha": "head {sha}",
    "ui.runVerdict.checkRed": "check אדום",
    "ui.runVerdict.noRunPromptTarget": "{repository}#{pr}",
    "ui.runVerdict.noRunPromptTargetUnknown": "בקשת המשיכה",
    "ui.runVerdict.noRunPromptText":
      "ל-FidesLayer אין הרצה עבור {target}. הרץ את ה-flows של המערכת לבקשת המשיכה הזו כדי שהשער יוכל לבדוק אותה: {flowsUrl}",
    "ui.runVerdict.noRunCopyTitle": "העתק prompt",
    "ui.runVerdict.noRunCopyBody":
      "הדבק אותו בסוכן ה-AI שלך. הוא מריץ את ה-flows ושולח את התוצאה.",
    "ui.runVerdict.noRunManualTitle": "הרצה ידנית",
    "ui.runVerdict.noRunManualBody": "בדוק את ה-flows בעצמך והעלה את הראיות.",
    "ui.runVerdict.noRunSetupTitle": "הגדרת FidesLayer",
    "ui.runVerdict.noRunSetupBody":
      "חבר את שרת ה-MCP ואת ה-GitHub App כדי שהרצות יתחילו בכל push.",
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

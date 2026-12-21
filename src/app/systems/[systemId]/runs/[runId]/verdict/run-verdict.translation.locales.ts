// cspell:disable

export const RUN_VERDICT_TRANSLATIONS_LOCALES = {
  hi: {
    "ui.runVerdict.verdictLabel": "निर्णय",
    "ui.runVerdict.subtitleRun": "रन {runId}",
    "ui.runVerdict.confidence": "भरोसा",
    "ui.runVerdict.pendingReviewBody":
      "रन पूरा हो गया है और समीक्षा के निर्णय की प्रतीक्षा कर रहा है।",
    "ui.runVerdict.noRunBody": "इस लिंक के लिए कोई रन नहीं है।",
    "ui.runVerdict.notRunYetBody": "रन तैयार है और अभी शुरू नहीं हुआ है।",
    "ui.runVerdict.gateLoadingBody":
      "इस कमिट के लिए रजिस्ट्री का निर्णय लोड हो रहा है।",
    "ui.runVerdict.gateErrorBody":
      "रजिस्ट्री का निर्णय लोड नहीं हो सका। पेज दोबारा लोड करें।",
    "ui.runVerdict.progressLabel": "रन की प्रगति",
    "ui.runVerdict.phaseComplete": "पूर्ण",
    "ui.runVerdict.liveLogLabel": "लाइव लॉग",
    "ui.runVerdict.bugVideoCaption": "एजेंट द्वारा रिकॉर्ड किया गया बग वीडियो",
    "ui.runVerdict.openRun": "रन खोलें",
    "ui.runVerdict.seeRunReport": "रन रिपोर्ट देखें",
    "ui.runVerdict.promptText":
      "FidesLayer रन {runId} खोलें और उसका निर्णय जांचें: {runUrl}",
    "ui.runVerdict.previewGoal":
      "आपका AI एजेंट रन {runId} खोलता है और उसका निर्णय बताता है।",
    "ui.runVerdict.previewPrompt": "प्रॉम्प्ट",
    "ui.runVerdict.previewHint": "कॉपी करने के लिए क्लिक करें",
    "ui.notApplicable.missing": "इस कमिट के लिए कोई लागू-नहीं रिकॉर्ड नहीं है।",
    "ui.notApplicable.openPullRequest": "पुल रिक्वेस्ट खोलें",
    "ui.notApplicable.promptText":
      "Pull request {repository} #{pr} खोलें और लागू-नहीं कारण यहां देखें: {url}",
    "ui.notApplicable.reasonLabel": "कारण",
    "ui.notApplicable.showFull": "पूरा कारण दिखाएं",
    "ui.notApplicable.showLess": "कम दिखाएं",
    "ui.notApplicable.subtitle": "{repository} · PR #{pr} · head {sha}",
    "ui.notApplicable.verdictWord": "लागू नहीं",
    "ui.runVerdict.headSha": "head {sha}",
    "ui.runVerdict.flowsFailed": "फ़्लो विफल",
    "ui.runVerdict.stepsFailed": "स्टेप विफल",
    "ui.runVerdict.flowsFailedLine": "{total} में से {failed} फ़्लो विफल",
    "ui.runVerdict.checkRed": "check लाल",
    "ui.runVerdict.noRunPromptTarget": "{repository}#{pr}",
    "ui.runVerdict.noRunPromptTargetUnknown": "पुल रिक्वेस्ट",
    "ui.runVerdict.noRunPromptText":
      "FidesLayer के पास {target} के लिए कोई रन नहीं है। गेट इसे जाँच सके, इसलिए इस पुल रिक्वेस्ट के लिए System के flows चलाएँ: {flowsUrl}",
    "ui.runVerdict.noRunCopyTitle": "प्रॉम्प्ट कॉपी करें",
    "ui.runVerdict.noRunCopyBody":
      "इसे अपने AI एजेंट में चिपकाएँ। वह योजना लिखता है, flows चलाता है और परिणाम भेजता है।",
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
    "ui.runVerdict.gateLoadingBody":
      "Cargando el veredicto del registro para este commit.",
    "ui.runVerdict.gateErrorBody":
      "No se pudo cargar el veredicto del registro. Recarga la página para intentarlo de nuevo.",
    "ui.runVerdict.progressLabel": "Progreso de la ejecución",
    "ui.runVerdict.phaseComplete": "Completada",
    "ui.runVerdict.liveLogLabel": "Registro en vivo",
    "ui.runVerdict.bugVideoCaption": "Video del error grabado por el agente",
    "ui.runVerdict.openRun": "Abrir ejecución",
    "ui.runVerdict.seeRunReport": "Ver el informe de la ejecución",
    "ui.runVerdict.promptText":
      "Abre la ejecución {runId} de FidesLayer y revisa su veredicto: {runUrl}",
    "ui.runVerdict.previewGoal":
      "Tu agente de IA abre la ejecución {runId} e informa de su veredicto.",
    "ui.runVerdict.previewPrompt": "Prompt",
    "ui.runVerdict.previewHint": "Haz clic para copiar",
    "ui.notApplicable.missing":
      "Ningún registro de no aplicable cubre este commit.",
    "ui.notApplicable.openPullRequest": "Abrir pull request",
    "ui.notApplicable.promptText":
      "Abre el pull request {repository} #{pr} y revisa el motivo de no aplicable en {url}.",
    "ui.notApplicable.reasonLabel": "Motivo",
    "ui.notApplicable.showFull": "Mostrar motivo completo",
    "ui.notApplicable.showLess": "Mostrar menos",
    "ui.notApplicable.subtitle": "{repository} · PR #{pr} · head {sha}",
    "ui.notApplicable.verdictWord": "No aplica",
    "ui.runVerdict.headSha": "head {sha}",
    "ui.runVerdict.flowsFailed": "flujos fallidos",
    "ui.runVerdict.stepsFailed": "pasos fallidos",
    "ui.runVerdict.flowsFailedLine": "{failed} de {total} flujos fallidos",
    "ui.runVerdict.checkRed": "check en rojo",
    "ui.runVerdict.noRunPromptTarget": "{repository}#{pr}",
    "ui.runVerdict.noRunPromptTargetUnknown": "el pull request",
    "ui.runVerdict.noRunPromptText":
      "FidesLayer no tiene una ejecución para {target}. Ejecuta los flows del System para este pull request para que la puerta pueda validarlo: {flowsUrl}",
    "ui.runVerdict.noRunCopyTitle": "Copiar prompt",
    "ui.runVerdict.noRunCopyBody":
      "Pégalo en tu agente de IA. Escribe un plan, ejecuta los flows y envía el resultado.",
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
    "ui.runVerdict.gateLoadingBody": "טוען את פסק הרישום של ה-commit הזה.",
    "ui.runVerdict.gateErrorBody":
      "לא ניתן לטעון את פסק הרישום. רענן את הדף כדי לנסות שוב.",
    "ui.runVerdict.progressLabel": "התקדמות ההרצה",
    "ui.runVerdict.phaseComplete": "הושלמה",
    "ui.runVerdict.liveLogLabel": "יומן חי",
    "ui.runVerdict.bugVideoCaption": "סרטון באג שהוקלט על ידי הסוכן",
    "ui.runVerdict.openRun": "פתיחת הרצה",
    "ui.runVerdict.seeRunReport": "צפייה בדוח ההרצה",
    "ui.runVerdict.promptText":
      "פתחו את ההרצה {runId} ב-FidesLayer ובדקו את הפסיקה: {runUrl}",
    "ui.runVerdict.previewGoal":
      "סוכן ה-AI שלך פותח את ההרצה {runId} ומדווח על הפסיקה שלה.",
    "ui.runVerdict.previewPrompt": "הנחיה",
    "ui.runVerdict.previewHint": "לחצו כדי להעתיק",
    "ui.notApplicable.missing": "אין רשומת לא רלוונטי שמכסה את הקומיט הזה.",
    "ui.notApplicable.openPullRequest": "פתיחת Pull Request",
    "ui.notApplicable.promptText":
      "פתיחת ה-Pull Request {repository} #{pr} ובדיקת הסיבה בכתובת: {url}",
    "ui.notApplicable.reasonLabel": "סיבה",
    "ui.notApplicable.showFull": "הצגת הסיבה המלאה",
    "ui.notApplicable.showLess": "הצגה מקוצרת",
    "ui.notApplicable.subtitle": "{repository} · PR #{pr} · ראש {sha}",
    "ui.notApplicable.verdictWord": "לא רלוונטי",
    "ui.runVerdict.headSha": "head {sha}",
    "ui.runVerdict.flowsFailed": "תהליכים נכשלו",
    "ui.runVerdict.stepsFailed": "שלבים נכשלו",
    "ui.runVerdict.flowsFailedLine": "{failed} מתוך {total} תהליכים נכשלו",
    "ui.runVerdict.checkRed": "check אדום",
    "ui.runVerdict.noRunPromptTarget": "{repository}#{pr}",
    "ui.runVerdict.noRunPromptTargetUnknown": "בקשת המשיכה",
    "ui.runVerdict.noRunPromptText":
      "ל-FidesLayer אין הרצה עבור {target}. הרץ את ה-flows של המערכת לבקשת המשיכה הזו כדי שהשער יוכל לבדוק אותה: {flowsUrl}",
    "ui.runVerdict.noRunCopyTitle": "העתק prompt",
    "ui.runVerdict.noRunCopyBody":
      "הדבק אותו בסוכן ה-AI שלך. הוא כותב תוכנית, מריץ את ה-flows ושולח את התוצאה.",
    "ui.runVerdict.noRunManualTitle": "הרצה ידנית",
    "ui.runVerdict.noRunManualBody": "בדוק את ה-flows בעצמך והעלה את הראיות.",
    "ui.runVerdict.noRunSetupTitle": "הגדרת FidesLayer",
    "ui.runVerdict.noRunSetupBody":
      "חבר את שרת ה-MCP ואת ה-GitHub App כדי שהרצות יתחילו בכל push.",
  },
};

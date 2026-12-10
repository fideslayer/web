import type { Locale } from "../../i18n/translation";

// Verdict copy. Only the lazy-loaded verdict modules import this file, so these strings stay out of the shared bundle.
export type VerdictCopy = {
  notApplicable: {
    missing: string;
    openPullRequest: string;
    promptText: string;
    reasonLabel: string;
    showFull: string;
    showLess: string;
    subtitle: string;
    verdictWord: string;
  };
  runVerdict: {
    bugVideoCaption: string;
    confidence: string;
    liveLogLabel: string;
    noRunBody: string;
    notRunYetBody: string;
    openRun: string;
    pendingReviewBody: string;
    progressLabel: string;
    promptText: string;
    subtitleRun: string;
    verdictLabel: string;
  };
};

export const COPY_VERDICT: Record<Locale, VerdictCopy> = {
  en: {
    notApplicable: {
      missing: "No not-applicable record passes this commit.",
      openPullRequest: "Open pull request",
      promptText:
        "Open pull request {repository} #{pr} and check the not-applicable reason at {url}.",
      reasonLabel: "Reason",
      showFull: "Show full reason",
      showLess: "Show less",
      subtitle: "{repository} · PR #{pr} · head {sha}",
      verdictWord: "Not applicable",
    },
    runVerdict: {
      bugVideoCaption: "Bug video recorded by the agent",
      confidence: "confidence",
      liveLogLabel: "Live log",
      noRunBody: "No run exists for this link.",
      notRunYetBody: "The run is ready and has not started.",
      openRun: "Open run",
      pendingReviewBody:
        "The run passed review but a person must record the decision.",
      progressLabel: "Run progress",
      promptText:
        "Open the FidesLayer run {runId} and check its verdict: {runUrl}",
      subtitleRun: "Run {runId}",
      verdictLabel: "Verdict",
    },
  },
  hi: {
    notApplicable: {
      missing: "इस कमिट के लिए कोई लागू-नहीं रिकॉर्ड नहीं है।",
      openPullRequest: "पुल रिक्वेस्ट खोलें",
      promptText:
        "Pull request {repository} #{pr} खोलें और लागू-नहीं कारण यहां देखें: {url}",
      reasonLabel: "कारण",
      showFull: "पूरा कारण दिखाएं",
      showLess: "कम दिखाएं",
      subtitle: "{repository} · PR #{pr} · head {sha}",
      verdictWord: "लागू नहीं",
    },
    runVerdict: {
      bugVideoCaption: "एजेंट द्वारा रिकॉर्ड किया गया बग वीडियो",
      confidence: "भरोसा",
      liveLogLabel: "लाइव लॉग",
      noRunBody: "इस लिंक के लिए कोई रन नहीं है।",
      notRunYetBody: "रन तैयार है और अभी शुरू नहीं हुआ है।",
      openRun: "रन खोलें",
      pendingReviewBody:
        "रन समीक्षा पास कर चुका है, लेकिन निर्णय एक व्यक्ति को दर्ज करना होगा।",
      progressLabel: "रन की प्रगति",
      promptText: "FidesLayer रन {runId} खोलें और उसका निर्णय जांचें: {runUrl}",
      subtitleRun: "रन {runId}",
      verdictLabel: "निर्णय",
    },
  },
  es: {
    notApplicable: {
      missing: "Ningún registro de no aplicable cubre este commit.",
      openPullRequest: "Abrir pull request",
      promptText:
        "Abre el pull request {repository} #{pr} y revisa el motivo de no aplicable en {url}.",
      reasonLabel: "Motivo",
      showFull: "Mostrar motivo completo",
      showLess: "Mostrar menos",
      subtitle: "{repository} · PR #{pr} · head {sha}",
      verdictWord: "No aplica",
    },
    runVerdict: {
      bugVideoCaption: "Video del error grabado por el agente",
      confidence: "confianza",
      liveLogLabel: "Registro en vivo",
      noRunBody: "No existe una ejecución para este enlace.",
      notRunYetBody: "La ejecución está lista y aún no ha empezado.",
      openRun: "Abrir ejecución",
      pendingReviewBody:
        "La ejecución pasó la revisión, pero una persona debe registrar la decisión.",
      progressLabel: "Progreso de la ejecución",
      promptText:
        "Abre la ejecución {runId} de FidesLayer y revisa su veredicto: {runUrl}",
      subtitleRun: "Ejecución {runId}",
      verdictLabel: "Veredicto",
    },
  },
  he: {
    notApplicable: {
      missing: "אין רשומת לא רלוונטי שמכסה את הקומיט הזה.",
      openPullRequest: "פתיחת Pull Request",
      promptText:
        "פתיחת ה-Pull Request {repository} #{pr} ובדיקת הסיבה בכתובת: {url}",
      reasonLabel: "סיבה",
      showFull: "הצגת הסיבה המלאה",
      showLess: "הצגה מקוצרת",
      subtitle: "{repository} · PR #{pr} · ראש {sha}",
      verdictWord: "לא רלוונטי",
    },
    runVerdict: {
      bugVideoCaption: "סרטון באג שהוקלט על ידי הסוכן",
      confidence: "ביטחון",
      liveLogLabel: "יומן חי",
      noRunBody: "אין הרצה לקישור הזה.",
      notRunYetBody: "ההרצה מוכנה ועוד לא התחילה.",
      openRun: "פתיחת הרצה",
      pendingReviewBody: "ההרצה עברה בדיקה, אך יש לתעד את ההחלטה באופן ידני.",
      progressLabel: "התקדמות ההרצה",
      promptText:
        "פתחו את ההרצה {runId} ב-FidesLayer ובדקו את הפסיקה: {runUrl}",
      subtitleRun: "הרצה {runId}",
      verdictLabel: "פסיקה",
    },
  },
};

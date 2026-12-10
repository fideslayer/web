import type { Locale } from "../../i18n/translation";

// Verdict copy. Only the lazy-loaded verdict modules import this file, so these strings stay out of the shared bundle.
export type RunCopy = {
  copyPrompt: {
    copyHint: string;
    goal: string;
    goalLabel: string;
    promptLabel: string;
  };
  runReport: {
    agentScore: string;
    confidence: string;
    duration: string;
    steps: string;
    title: string;
  };
  runRunning: {
    environment: string;
    liveLog: string;
    localAgent: string;
    manual: string;
    remote: string;
    startedAt: string;
    steps: string;
    subtitle: string;
    target: string;
    title: string;
    trigger: string;
  };
};

export const COPY_RUN: Record<Locale, RunCopy> = {
  en: {
    copyPrompt: {
      copyHint: "Click to copy",
      goal: "Your AI agent runs the matching FidesLayer flows on this pull request and submits the result, so this check can turn green.",
      goalLabel: "Goal",
      promptLabel: "Prompt",
    },
    runReport: {
      agentScore: "agent score",
      confidence: "confidence",
      duration: "duration",
      steps: "Run steps",
      title: "Run report · {runId}",
    },
    runRunning: {
      environment: "Environment",
      liveLog: "Live log",
      localAgent: "Local agent",
      manual: "Manual",
      remote: "Remote",
      startedAt: "Started",
      steps: "Run steps",
      subtitle: "Run {runId} · elapsed {elapsed}",
      target: "Execution",
      title: "Running now",
      trigger: "Trigger",
    },
  },
  hi: {
    copyPrompt: {
      copyHint: "कॉपी करने के लिए क्लिक करें",
      goal: "आपका AI एजेंट इस पुल रिक्वेस्ट पर मेल खाने वाले FidesLayer फ़्लो चलाता है और परिणाम भेजता है, ताकि यह जांच हरी हो सके।",
      goalLabel: "लक्ष्य",
      promptLabel: "प्रॉम्प्ट",
    },
    runReport: {
      agentScore: "एजेंट स्कोर",
      confidence: "भरोसा",
      duration: "अवधि",
      steps: "रन के चरण",
      title: "रन रिपोर्ट · {runId}",
    },
    runRunning: {
      environment: "वातावरण",
      liveLog: "लाइव लॉग",
      localAgent: "लोकल एजेंट",
      manual: "मैन्युअल",
      remote: "रिमोट",
      startedAt: "शुरू हुआ",
      steps: "रन के चरण",
      subtitle: "रन {runId} · बीता समय {elapsed}",
      target: "निष्पादन",
      title: "अभी चल रहा है",
      trigger: "ट्रिगर",
    },
  },
  es: {
    copyPrompt: {
      copyHint: "Haz clic para copiar",
      goal: "Tu agente de IA ejecuta los flujos de FidesLayer que coinciden con este pull request y envía el resultado, para que esta comprobación pase a verde.",
      goalLabel: "Objetivo",
      promptLabel: "Prompt",
    },
    runReport: {
      agentScore: "puntuación del agente",
      confidence: "confianza",
      duration: "duración",
      steps: "Pasos de la ejecución",
      title: "Informe de ejecución · {runId}",
    },
    runRunning: {
      environment: "Entorno",
      liveLog: "Registro en vivo",
      localAgent: "Agente local",
      manual: "Manual",
      remote: "Remoto",
      startedAt: "Inicio",
      steps: "Pasos de la ejecución",
      subtitle: "Ejecución {runId} · transcurrido {elapsed}",
      target: "Ejecución en",
      title: "Ejecutándose ahora",
      trigger: "Disparador",
    },
  },
  he: {
    copyPrompt: {
      copyHint: "לחיצה להעתקה",
      goal: "הסוכן שלכם מריץ את ה-Flows המתאימים של FidesLayer על ה-Pull Request הזה ושולח את התוצאה, כדי שהבדיקה תהפוך לירוקה.",
      goalLabel: "מטרה",
      promptLabel: "פרומפט",
    },
    runReport: {
      agentScore: "ציון הסוכן",
      confidence: "ביטחון",
      duration: "משך",
      steps: "שלבי ההרצה",
      title: "דוח הרצה · {runId}",
    },
    runRunning: {
      environment: "סביבה",
      liveLog: "יומן חי",
      localAgent: "סוכן מקומי",
      manual: "ידני",
      remote: "מרוחק",
      startedAt: "התחיל",
      steps: "שלבי ההרצה",
      subtitle: "הרצה {runId} · זמן שחלף {elapsed}",
      target: "מקום הרצה",
      title: "רץ עכשיו",
      trigger: "הפעלה",
    },
  },
};

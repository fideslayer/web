import { literal } from "../type-assertions";
// cspell:disable

export const AGENT_TRANSLATIONS = literal({
  en: {
    "agent.productResults.aria": "Agent action results",
    "agent.productResults.heading": "Open in workspace",
    "agent.productResults.system": "System",
    "agent.productResults.run": "Run",
    "agent.productResults.evidence": "Evidence",
    "agent.sessionExpired.action": "Sign in again",
    "agent.sessionExpired.detail":
      "Your session has expired. Sign in again to continue using the assistant.",
    "agent.sessionExpired.title": "Your session expired",
    "agent.suggestions.aria": "Suggested agent questions",
    "agent.suggestions.prompt": "Try asking",
  },
  hi: {
    "agent.productResults.aria": "एजेंट कार्रवाई परिणाम",
    "agent.productResults.heading": "कार्यस्थान में खोलें",
    "agent.productResults.system": "सिस्टम",
    "agent.productResults.run": "रन",
    "agent.productResults.evidence": "साक्ष्य",
    "agent.sessionExpired.action": "फिर से साइन इन करें",
    "agent.sessionExpired.detail":
      "आपका सत्र समाप्त हो गया है। सहायक का उपयोग जारी रखने के लिए फिर से साइन इन करें।",
    "agent.sessionExpired.title": "आपका सत्र समाप्त हो गया है",
    "agent.suggestions.aria": "सुझाए गए एजेंट प्रश्न",
    "agent.suggestions.prompt": "पूछने का प्रयास करें",
  },
  es: {
    "agent.productResults.aria": "Resultados de acciones del agente",
    "agent.productResults.heading": "Abrir en el espacio de trabajo",
    "agent.productResults.system": "Sistema",
    "agent.productResults.run": "Ejecución",
    "agent.productResults.evidence": "Evidencia",
    "agent.sessionExpired.action": "Inicia sesión de nuevo",
    "agent.sessionExpired.detail":
      "Tu sesión expiró. Inicia sesión de nuevo para seguir usando el asistente.",
    "agent.sessionExpired.title": "Tu sesión expiró",
    "agent.suggestions.aria": "Preguntas sugeridas para el agente",
    "agent.suggestions.prompt": "Prueba a preguntar",
  },
  he: {
    "agent.productResults.aria": "תוצאות פעולות הסוכן",
    "agent.productResults.heading": "פתיחה במרחב העבודה",
    "agent.productResults.system": "מערכת",
    "agent.productResults.run": "הרצה",
    "agent.productResults.evidence": "ראיות",
    "agent.sessionExpired.action": "כניסה מחדש",
    "agent.sessionExpired.detail":
      "תוקף ההפעלה פג. יש להיכנס מחדש כדי להמשיך להשתמש בסוכן.",
    "agent.sessionExpired.title": "תוקף ההפעלה פג",
    "agent.suggestions.aria": "שאלות מוצעות לסוכן",
    "agent.suggestions.prompt": "אפשר לשאול",
  },
});

export type AgentTranslationKey = keyof typeof AGENT_TRANSLATIONS.en;

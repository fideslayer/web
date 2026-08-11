// cspell:disable

export const AGENT_TRANSLATIONS = {
  en: {
    "agent.sessionExpired.action": "Sign in again",
    "agent.sessionExpired.detail":
      "Your session has expired. Sign in again to continue using the assistant.",
    "agent.sessionExpired.title": "Your session expired",
    "agent.suggestions.aria": "Suggested agent questions",
    "agent.suggestions.prompt": "Try asking",
  },
  es: {
    "agent.sessionExpired.action": "Inicia sesión de nuevo",
    "agent.sessionExpired.detail":
      "Tu sesión expiró. Inicia sesión de nuevo para seguir usando el asistente.",
    "agent.sessionExpired.title": "Tu sesión expiró",
    "agent.suggestions.aria": "Preguntas sugeridas para el agente",
    "agent.suggestions.prompt": "Prueba a preguntar",
  },
  he: {
    "agent.sessionExpired.action": "כניסה מחדש",
    "agent.sessionExpired.detail":
      "תוקף ההפעלה פג. יש להיכנס מחדש כדי להמשיך להשתמש בסוכן.",
    "agent.sessionExpired.title": "תוקף ההפעלה פג",
    "agent.suggestions.aria": "שאלות מוצעות לסוכן",
    "agent.suggestions.prompt": "אפשר לשאול",
  },
} as const;

export type AgentTranslationKey = keyof typeof AGENT_TRANSLATIONS.en;

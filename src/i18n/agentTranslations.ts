// cspell:disable

export const AGENT_TRANSLATIONS = {
  en: {
    "agent.suggestions.aria": "Suggested agent questions",
    "agent.suggestions.prompt": "Try asking",
  },
  es: {
    "agent.suggestions.aria": "Preguntas sugeridas para el agente",
    "agent.suggestions.prompt": "Prueba a preguntar",
  },
  he: {
    "agent.suggestions.aria": "שאלות מוצעות לסוכן",
    "agent.suggestions.prompt": "אפשר לשאול",
  },
} as const;

export type AgentTranslationKey = keyof typeof AGENT_TRANSLATIONS.en;

// cspell:disable

export const ENVIRONMENT_SETTINGS_RESOURCE_STATE_TRANSLATIONS = {
  en: {
    "ui.env.loadFailed": "System environments could not be loaded",
    "ui.env.loadFailedDescription":
      "Your saved System environments are unavailable right now. Retry to load them before making changes.",
    "ui.env.retry": "Retry loading System environments",
  },
  hi: {
    "ui.env.loadFailed": "सिस्टम वातावरण लोड नहीं हो सके",
    "ui.env.loadFailedDescription":
      "आपके सहेजे गए सिस्टम वातावरण अभी उपलब्ध नहीं हैं। बदलाव करने से पहले उन्हें लोड करने के लिए फिर से प्रयास करें।",
    "ui.env.retry": "सिस्टम वातावरण लोड करने का पुनः प्रयास करें",
  },
  es: {
    "ui.env.loadFailed": "No se pudieron cargar los entornos del sistema",
    "ui.env.loadFailedDescription":
      "Tus entornos de sistema guardados no están disponibles en este momento. Vuelve a cargarlos antes de hacer cambios.",
    "ui.env.retry": "Reintentar cargar entornos del sistema",
  },
  he: {
    "ui.env.loadFailed": "לא ניתן לטעון את סביבות המערכת",
    "ui.env.loadFailedDescription":
      "סביבות המערכת השמורות שלך אינן זמינות כעת. יש לנסות לטעון אותן שוב לפני ביצוע שינויים.",
    "ui.env.retry": "ניסיון נוסף לטעון סביבות מערכת",
  },
} as const;

export type EnvironmentSettingsResourceStateTranslationKey =
  keyof typeof ENVIRONMENT_SETTINGS_RESOURCE_STATE_TRANSLATIONS.en;

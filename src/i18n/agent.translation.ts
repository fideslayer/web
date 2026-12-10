// cspell:disable
import { WRITE_APPROVAL_TRANSLATIONS } from "./write-approval.translation";

export const AGENT_TRANSLATIONS = {
  en: {
    ...WRITE_APPROVAL_TRANSLATIONS.en,
    "agent.composer.send": "Send message",
    "agent.composer.stop": "Stop response",
    "agent.newThread.label": "New thread",
    "agent.newThread.hint":
      "Start a separate conversation after the current response finishes.",
    "agent.productResults.aria": "Agent action results",
    "agent.productResults.heading": "Open in workspace",
    "agent.productResults.system": "System",
    "agent.productResults.run": "Run",
    "agent.productResults.evidence": "Evidence",
    "agent.recovery.connecting.action": "Reconnecting assistant…",
    "agent.recovery.connecting.detail":
      "FidesLayer is checking the assistant connection. Your workspace remains available.",
    "agent.recovery.connecting.title": "Reconnecting assistant",
    "agent.recovery.consent.detail":
      "The assistant needs permission before it can help. Reconnect to continue.",
    "agent.recovery.consent.title": "Assistant permission needed",
    "agent.recovery.network.detail":
      "FidesLayer could not reach the assistant. Check your connection, then try again.",
    "agent.recovery.network.title": "Assistant connection interrupted",
    "agent.recovery.reconnect": "Reconnect assistant",
    "agent.recovery.session.detail":
      "Your assistant session needs to be refreshed. Reconnect to continue.",
    "agent.recovery.session.title": "Assistant session expired",
    "agent.recovery.unavailable.detail":
      "The assistant is temporarily unavailable. Your workspace remains available.",
    "agent.recovery.unavailable.title": "Assistant unavailable",
    "agent.sessionExpired.action": "Sign in again",
    "agent.sessionExpired.detail":
      "Your session has expired. Sign in again to continue using the assistant.",
    "agent.sessionExpired.title": "Your session expired",
    "agent.suggestions.aria": "Suggested agent questions",
    "agent.suggestions.prompt": "Try asking",
  },
  hi: {
    ...WRITE_APPROVAL_TRANSLATIONS.hi,
    "agent.composer.send": "संदेश भेजें",
    "agent.composer.stop": "जवाब रोकें",
    "agent.newThread.label": "नई बातचीत",
    "agent.newThread.hint":
      "मौजूदा जवाब पूरा होने के बाद अलग बातचीत शुरू करें।",
    "agent.productResults.aria": "एजेंट कार्रवाई परिणाम",
    "agent.productResults.heading": "कार्यस्थान में खोलें",
    "agent.productResults.system": "सिस्टम",
    "agent.productResults.run": "रन",
    "agent.productResults.evidence": "साक्ष्य",
    "agent.recovery.connecting.action":
      "सहायक से फिर से कनेक्ट किया जा रहा है…",
    "agent.recovery.connecting.detail":
      "FidesLayer सहायक कनेक्शन की जांच कर रहा है। आपका कार्यस्थान उपलब्ध है।",
    "agent.recovery.connecting.title": "सहायक से फिर से कनेक्ट हो रहा है",
    "agent.recovery.consent.detail":
      "सहायक को मदद करने से पहले अनुमति चाहिए। जारी रखने के लिए फिर से कनेक्ट करें।",
    "agent.recovery.consent.title": "सहायक की अनुमति चाहिए",
    "agent.recovery.network.detail":
      "FidesLayer सहायक तक नहीं पहुंच सका। अपना कनेक्शन जांचें और फिर कोशिश करें।",
    "agent.recovery.network.title": "सहायक कनेक्शन बाधित हुआ",
    "agent.recovery.reconnect": "सहायक से फिर से कनेक्ट करें",
    "agent.recovery.session.detail":
      "आपके सहायक सत्र को रीफ़्रेश करने की आवश्यकता है। जारी रखने के लिए फिर से कनेक्ट करें।",
    "agent.recovery.session.title": "सहायक सत्र समाप्त हो गया",
    "agent.recovery.unavailable.detail":
      "सहायक अस्थायी रूप से अनुपलब्ध है। आपका कार्यस्थान उपलब्ध है।",
    "agent.recovery.unavailable.title": "सहायक अनुपलब्ध है",
    "agent.sessionExpired.action": "फिर से साइन इन करें",
    "agent.sessionExpired.detail":
      "आपका सत्र समाप्त हो गया है। सहायक का उपयोग जारी रखने के लिए फिर से साइन इन करें।",
    "agent.sessionExpired.title": "आपका सत्र समाप्त हो गया है",
    "agent.suggestions.aria": "सुझाए गए एजेंट प्रश्न",
    "agent.suggestions.prompt": "पूछने का प्रयास करें",
  },
  es: {
    ...WRITE_APPROVAL_TRANSLATIONS.es,
    "agent.composer.send": "Enviar mensaje",
    "agent.composer.stop": "Detener respuesta",
    "agent.newThread.label": "Nueva conversación",
    "agent.newThread.hint":
      "Inicia otra conversación cuando termine la respuesta actual.",
    "agent.productResults.aria": "Resultados de acciones del agente",
    "agent.productResults.heading": "Abrir en el espacio de trabajo",
    "agent.productResults.system": "Sistema",
    "agent.productResults.run": "Ejecución",
    "agent.productResults.evidence": "Evidencia",
    "agent.recovery.connecting.action": "Reconectando el asistente…",
    "agent.recovery.connecting.detail":
      "FidesLayer está comprobando la conexión del asistente. Tu espacio de trabajo sigue disponible.",
    "agent.recovery.connecting.title": "Reconectando el asistente",
    "agent.recovery.consent.detail":
      "El asistente necesita permiso antes de poder ayudarte. Reconéctate para continuar.",
    "agent.recovery.consent.title": "El asistente necesita permiso",
    "agent.recovery.network.detail":
      "FidesLayer no pudo conectar con el asistente. Comprueba tu conexión e inténtalo de nuevo.",
    "agent.recovery.network.title": "Se interrumpió la conexión del asistente",
    "agent.recovery.reconnect": "Reconectar asistente",
    "agent.recovery.session.detail":
      "La sesión del asistente debe actualizarse. Reconéctate para continuar.",
    "agent.recovery.session.title": "La sesión del asistente expiró",
    "agent.recovery.unavailable.detail":
      "El asistente no está disponible temporalmente. Tu espacio de trabajo sigue disponible.",
    "agent.recovery.unavailable.title": "Asistente no disponible",
    "agent.sessionExpired.action": "Inicia sesión de nuevo",
    "agent.sessionExpired.detail":
      "Tu sesión expiró. Inicia sesión de nuevo para seguir usando el asistente.",
    "agent.sessionExpired.title": "Tu sesión expiró",
    "agent.suggestions.aria": "Preguntas sugeridas para el agente",
    "agent.suggestions.prompt": "Prueba a preguntar",
  },
  he: {
    ...WRITE_APPROVAL_TRANSLATIONS.he,
    "agent.composer.send": "שליחת הודעה",
    "agent.composer.stop": "עצירת התשובה",
    "agent.newThread.label": "שיחה חדשה",
    "agent.newThread.hint": "אפשר להתחיל שיחה נפרדת לאחר סיום התשובה הנוכחית.",
    "agent.productResults.aria": "תוצאות פעולות הסוכן",
    "agent.productResults.heading": "פתיחה במרחב העבודה",
    "agent.productResults.system": "מערכת",
    "agent.productResults.run": "הרצה",
    "agent.productResults.evidence": "ראיות",
    "agent.recovery.connecting.action": "מתחבר מחדש לסוכן…",
    "agent.recovery.connecting.detail":
      "FidesLayer בודקת את חיבור הסוכן. סביבת העבודה שלך נשארת זמינה.",
    "agent.recovery.connecting.title": "מתחבר מחדש לסוכן",
    "agent.recovery.consent.detail":
      "הסוכן זקוק להרשאה לפני שיוכל לעזור. יש להתחבר מחדש כדי להמשיך.",
    "agent.recovery.consent.title": "נדרשת הרשאה לסוכן",
    "agent.recovery.network.detail":
      "FidesLayer לא הצליחה להגיע לסוכן. יש לבדוק את החיבור ולנסות שוב.",
    "agent.recovery.network.title": "חיבור הסוכן נותק",
    "agent.recovery.reconnect": "התחברות מחדש לסוכן",
    "agent.recovery.session.detail":
      "צריך לרענן את הפעלת הסוכן. יש להתחבר מחדש כדי להמשיך.",
    "agent.recovery.session.title": "תוקף הפעלת הסוכן פג",
    "agent.recovery.unavailable.detail":
      "הסוכן אינו זמין זמנית. סביבת העבודה שלך נשארת זמינה.",
    "agent.recovery.unavailable.title": "הסוכן אינו זמין",
    "agent.sessionExpired.action": "כניסה מחדש",
    "agent.sessionExpired.detail":
      "תוקף ההפעלה פג. יש להיכנס מחדש כדי להמשיך להשתמש בסוכן.",
    "agent.sessionExpired.title": "תוקף ההפעלה פג",
    "agent.suggestions.aria": "שאלות מוצעות לסוכן",
    "agent.suggestions.prompt": "אפשר לשאול",
  },
} as const;
export type AgentTranslationKey = keyof typeof AGENT_TRANSLATIONS.en;

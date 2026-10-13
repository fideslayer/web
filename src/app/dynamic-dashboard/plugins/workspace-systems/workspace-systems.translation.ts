// cspell:disable
import type { Locale } from "../../../../i18n/translation";

const ENGLISH_TRANSLATIONS = {
  "app.dashboard.workspaceSystems": "Workspace systems",
  "app.dashboard.workspaceSystems.cue": "Context",
  "app.dashboard.workspaceSystems.list": "Systems in this workspace",
  "app.dashboard.workspaceSystems.loading": "Loading systems…",
  "app.dashboard.workspaceSystems.error": "We could not load your systems.",
  "app.dashboard.workspaceSystems.retry": "Try again",
  "app.dashboard.workspaceSystems.empty": "This workspace has no systems yet.",
  "app.dashboard.workspaceSystems.select":
    "Use {name} as the conversation context",
  "app.dashboard.workspaceSystems.selectedBadge": "Selected",
  "app.dashboard.workspaceSystems.selected":
    "The assistant is using {name} as context.",
  "app.dashboard.workspaceSystems.none":
    "No system selected. The assistant uses workspace-level context.",
  "app.dashboard.workspaceSystems.clear": "Clear selection",
  "app.dashboard.workspaceSystems.noSelection": "No system selected",
  "app.dashboard.workspaceSystems.search": "Search systems",
  "app.dashboard.workspaceSystems.searchPlaceholder": "Search systems",
  "app.dashboard.workspaceSystems.resultCount":
    "Showing {filtered} of {total} systems",
  "app.dashboard.workspaceSystems.searchEmpty": "No systems match your search.",
  "app.dashboard.workspaceSystems.clearSearch": "Clear search",
} as const;

export type WorkspaceSystemsTranslationKey = keyof typeof ENGLISH_TRANSLATIONS;

export const WORKSPACE_SYSTEMS_TRANSLATIONS = {
  en: ENGLISH_TRANSLATIONS,
  es: {
    "app.dashboard.workspaceSystems": "Sistemas del workspace",
    "app.dashboard.workspaceSystems.cue": "Contexto",
    "app.dashboard.workspaceSystems.list": "Sistemas de este workspace",
    "app.dashboard.workspaceSystems.loading": "Cargando sistemas…",
    "app.dashboard.workspaceSystems.error": "No pudimos cargar tus sistemas.",
    "app.dashboard.workspaceSystems.retry": "Intentar de nuevo",
    "app.dashboard.workspaceSystems.empty":
      "Este workspace todavía no tiene sistemas.",
    "app.dashboard.workspaceSystems.select":
      "Usar {name} como contexto de la conversación",
    "app.dashboard.workspaceSystems.selectedBadge": "Seleccionado",
    "app.dashboard.workspaceSystems.selected":
      "El asistente usa {name} como contexto.",
    "app.dashboard.workspaceSystems.none":
      "Ningún sistema seleccionado. El asistente usa el contexto del workspace.",
    "app.dashboard.workspaceSystems.clear": "Borrar selección",
    "app.dashboard.workspaceSystems.noSelection": "Ningún sistema seleccionado",
    "app.dashboard.workspaceSystems.search": "Buscar sistemas",
    "app.dashboard.workspaceSystems.searchPlaceholder": "Buscar sistemas",
    "app.dashboard.workspaceSystems.resultCount":
      "Mostrando {filtered} de {total} sistemas",
    "app.dashboard.workspaceSystems.searchEmpty":
      "Ningún sistema coincide con tu búsqueda.",
    "app.dashboard.workspaceSystems.clearSearch": "Borrar búsqueda",
  },
  he: {
    "app.dashboard.workspaceSystems": "מערכות סביבת העבודה",
    "app.dashboard.workspaceSystems.cue": "הקשר",
    "app.dashboard.workspaceSystems.list": "מערכות בסביבת העבודה הזו",
    "app.dashboard.workspaceSystems.loading": "טוען מערכות…",
    "app.dashboard.workspaceSystems.error": "לא הצלחנו לטעון את המערכות שלך.",
    "app.dashboard.workspaceSystems.retry": "ניסיון חוזר",
    "app.dashboard.workspaceSystems.empty":
      "בסביבת העבודה הזו עדיין אין מערכות.",
    "app.dashboard.workspaceSystems.select": "שימוש ב־{name} כהקשר לשיחה",
    "app.dashboard.workspaceSystems.selectedBadge": "נבחרה",
    "app.dashboard.workspaceSystems.selected": "העוזר משתמש ב־{name} כהקשר.",
    "app.dashboard.workspaceSystems.none":
      "לא נבחרה מערכת. העוזר משתמש בהקשר של סביבת העבודה.",
    "app.dashboard.workspaceSystems.clear": "ניקוי הבחירה",
    "app.dashboard.workspaceSystems.noSelection": "לא נבחרה מערכת",
    "app.dashboard.workspaceSystems.search": "חיפוש מערכות",
    "app.dashboard.workspaceSystems.searchPlaceholder": "חיפוש מערכות",
    "app.dashboard.workspaceSystems.resultCount":
      "מוצגות {filtered} מתוך {total} מערכות",
    "app.dashboard.workspaceSystems.searchEmpty": "אין מערכות שתואמות לחיפוש.",
    "app.dashboard.workspaceSystems.clearSearch": "ניקוי החיפוש",
  },
  hi: {
    "app.dashboard.workspaceSystems": "कार्यस्थान के सिस्टम",
    "app.dashboard.workspaceSystems.cue": "संदर्भ",
    "app.dashboard.workspaceSystems.list": "इस कार्यस्थान के सिस्टम",
    "app.dashboard.workspaceSystems.loading": "सिस्टम लोड हो रहे हैं…",
    "app.dashboard.workspaceSystems.error": "हम आपके सिस्टम लोड नहीं कर सके।",
    "app.dashboard.workspaceSystems.retry": "फिर से कोशिश करें",
    "app.dashboard.workspaceSystems.empty":
      "इस कार्यस्थान में अभी कोई सिस्टम नहीं है।",
    "app.dashboard.workspaceSystems.select":
      "{name} को बातचीत के संदर्भ के रूप में उपयोग करें",
    "app.dashboard.workspaceSystems.selectedBadge": "चयनित",
    "app.dashboard.workspaceSystems.selected":
      "सहायक {name} को संदर्भ के रूप में उपयोग कर रहा है।",
    "app.dashboard.workspaceSystems.none":
      "कोई सिस्टम चयनित नहीं है। सहायक कार्यस्थान-स्तरीय संदर्भ का उपयोग करता है।",
    "app.dashboard.workspaceSystems.clear": "चयन हटाएँ",
    "app.dashboard.workspaceSystems.noSelection": "कोई सिस्टम चयनित नहीं",
    "app.dashboard.workspaceSystems.search": "सिस्टम खोजें",
    "app.dashboard.workspaceSystems.searchPlaceholder": "सिस्टम खोजें",
    "app.dashboard.workspaceSystems.resultCount":
      "{total} में से {filtered} सिस्टम दिखाए जा रहे हैं",
    "app.dashboard.workspaceSystems.searchEmpty":
      "कोई सिस्टम आपकी खोज से मेल नहीं खाता।",
    "app.dashboard.workspaceSystems.clearSearch": "खोज साफ़ करें",
  },
} as const satisfies Record<
  Locale,
  Record<WorkspaceSystemsTranslationKey, string>
>;

import type { Locale } from "../../i18n/translation";
const english = {
  "app.dashboard.picker.change": "Change system",
  "app.dashboard.picker.previous": "Previous systems",
  "app.dashboard.picker.next": "Next systems",
  "app.dashboard.picker.close": "Return to dashboard",
  "app.dashboard.picker.page": "Page {page} of {pages}",
  "app.dashboard.picker.heading": "Choose a system",
  "app.dashboard.picker.helper": "Pick a system to continue the conversation.",
  "app.dashboard.picker.error":
    "The dashboard change could not be saved. Please try again.",
  "app.dashboard.picker.busy":
    "Finish the current response or approval before changing the system view.",
  "app.dashboard.picker.search": "Search systems",
  "app.dashboard.picker.searchPlaceholder": "Search by system name",
  "app.dashboard.picker.resultCount": "Showing {filtered} of {total} systems.",
  "app.dashboard.picker.clearSearch": "Clear search",
  "app.dashboard.picker.noResults": "No systems match your search.",
} as const;
export type SystemsPickerTranslationKey = keyof typeof english;
export const SYSTEMS_PICKER_TRANSLATIONS = {
  en: english,
  es: {
    "app.dashboard.picker.change": "Cambiar sistema",
    "app.dashboard.picker.previous": "Sistemas anteriores",
    "app.dashboard.picker.next": "Sistemas siguientes",
    "app.dashboard.picker.close": "Volver al panel",
    "app.dashboard.picker.page": "Página {page} de {pages}",
    "app.dashboard.picker.heading": "Elige un sistema",
    "app.dashboard.picker.helper":
      "Elige un sistema para continuar la conversación.",
    "app.dashboard.picker.error":
      "No se pudo guardar el cambio del panel. Inténtalo de nuevo.",
    "app.dashboard.picker.busy":
      "Finaliza la respuesta o aprobación actual antes de cambiar la vista.",
    "app.dashboard.picker.search": "Buscar sistemas",
    "app.dashboard.picker.searchPlaceholder": "Buscar por nombre del sistema",
    "app.dashboard.picker.resultCount":
      "Mostrando {filtered} de {total} sistemas.",
    "app.dashboard.picker.clearSearch": "Borrar búsqueda",
    "app.dashboard.picker.noResults":
      "Ningún sistema coincide con tu búsqueda.",
  },
  he: {
    "app.dashboard.picker.change": "החלפת מערכת",
    "app.dashboard.picker.previous": "המערכות הקודמות",
    "app.dashboard.picker.next": "המערכות הבאות",
    "app.dashboard.picker.close": "חזרה ללוח הבקרה",
    "app.dashboard.picker.page": "עמוד {page} מתוך {pages}",
    "app.dashboard.picker.heading": "בחירת מערכת",
    "app.dashboard.picker.helper": "יש לבחור מערכת כדי להמשיך בשיחה.",
    "app.dashboard.picker.error":
      "לא ניתן לשמור את השינוי בלוח הבקרה. יש לנסות שוב.",
    "app.dashboard.picker.busy":
      "יש לסיים את התשובה או האישור הנוכחיים לפני החלפת התצוגה.",
    "app.dashboard.picker.search": "חיפוש מערכות",
    "app.dashboard.picker.searchPlaceholder": "חיפוש לפי שם מערכת",
    "app.dashboard.picker.resultCount":
      "מוצגות {filtered} מתוך {total} מערכות.",
    "app.dashboard.picker.clearSearch": "ניקוי החיפוש",
    "app.dashboard.picker.noResults": "אין מערכות שתואמות לחיפוש.",
  },
  hi: {
    "app.dashboard.picker.change": "सिस्टम बदलें",
    "app.dashboard.picker.previous": "पिछले सिस्टम",
    "app.dashboard.picker.next": "अगले सिस्टम",
    "app.dashboard.picker.close": "डैशबोर्ड पर वापस जाएँ",
    "app.dashboard.picker.page": "पृष्ठ {page} / {pages}",
    "app.dashboard.picker.heading": "सिस्टम चुनें",
    "app.dashboard.picker.helper": "बातचीत जारी रखने के लिए एक सिस्टम चुनें।",
    "app.dashboard.picker.error":
      "डैशबोर्ड का बदलाव सहेजा नहीं जा सका। फिर से कोशिश करें।",
    "app.dashboard.picker.busy":
      "दृश्य बदलने से पहले वर्तमान उत्तर या अनुमति पूरी करें।",
    "app.dashboard.picker.search": "सिस्टम खोजें",
    "app.dashboard.picker.searchPlaceholder": "सिस्टम नाम से खोजें",
    "app.dashboard.picker.resultCount":
      "{total} में से {filtered} सिस्टम दिख रहे हैं।",
    "app.dashboard.picker.clearSearch": "खोज साफ़ करें",
    "app.dashboard.picker.noResults": "आपकी खोज से कोई सिस्टम मेल नहीं खाता।",
  },
} as const satisfies Record<
  Locale,
  Record<SystemsPickerTranslationKey, string>
>;

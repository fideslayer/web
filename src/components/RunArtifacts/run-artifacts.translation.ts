// cspell:disable
import { useTranslation } from "../../i18n";

const EN = {
  "ui.runArtifacts.open": "Open",
  "ui.runArtifacts.newTab": "opens in a new tab",
  "ui.runArtifacts.missing": "Missing",
  "ui.runArtifacts.loading": "Loading file…",
  "ui.runArtifacts.loadFailed": "This file did not load.",
  "ui.runArtifacts.listLoading": "Loading evidence files…",
  "ui.runArtifacts.listFailed": "Some evidence files did not load.",
  "ui.runArtifacts.cause.signedOut":
    "Sign in to see this file, then reload the page.",
  "ui.runArtifacts.cause.refused":
    "You do not have access to this file. Ask the workspace owner to check your access, then reload.",
  "ui.runArtifacts.cause.noWorkspace":
    "Choose a workspace to see this file, then reload the page.",
  "ui.runArtifacts.cause.missing":
    "The registry has no record of this file. Run the check again to record it.",
  "ui.runArtifacts.cause.offline":
    "No connection reached the registry. Check your connection, then reload the page.",
  "ui.runArtifacts.cause.server":
    "The registry had a problem with this file. Reload the page in a few minutes.",
  "ui.runArtifacts.cause.broken":
    "The file arrived but cannot be shown. Use Open to view it, or run the check again.",
  "ui.runArtifacts.traceCode": "Trace code {code}",
  "ui.runArtifacts.cheer": "The rest of this run is still here.",
};

const TRANSLATIONS: Record<string, typeof EN> = {
  en: EN,
  es: {
    "ui.runArtifacts.open": "Abrir",
    "ui.runArtifacts.newTab": "se abre en una pestaña nueva",
    "ui.runArtifacts.missing": "Falta",
    "ui.runArtifacts.loading": "Cargando archivo…",
    "ui.runArtifacts.loadFailed": "Este archivo no se cargó.",
    "ui.runArtifacts.listLoading": "Cargando archivos de evidencia…",
    "ui.runArtifacts.listFailed":
      "Algunos archivos de evidencia no se cargaron.",
    "ui.runArtifacts.cause.signedOut":
      "Inicie sesión para ver este archivo y luego vuelva a cargar la página.",
    "ui.runArtifacts.cause.refused":
      "No tiene acceso a este archivo. Pida al propietario del espacio de trabajo que revise su acceso y luego vuelva a cargar la página.",
    "ui.runArtifacts.cause.noWorkspace":
      "Elija un espacio de trabajo para ver este archivo y luego vuelva a cargar la página.",
    "ui.runArtifacts.cause.missing":
      "El registro no tiene este archivo. Ejecute la verificación otra vez para guardarlo.",
    "ui.runArtifacts.cause.offline":
      "No se pudo conectar con el registro. Revise su conexión y vuelva a cargar la página.",
    "ui.runArtifacts.cause.server":
      "El registro tuvo un problema con este archivo. Vuelva a cargar la página en unos minutos.",
    "ui.runArtifacts.cause.broken":
      "El archivo llegó, pero no se puede mostrar. Use Abrir para verlo o ejecute la verificación otra vez.",
    "ui.runArtifacts.traceCode": "Código de rastreo {code}",
    "ui.runArtifacts.cheer": "El resto de esta ejecución sigue aquí.",
  },
  he: {
    "ui.runArtifacts.open": "פתיחה",
    "ui.runArtifacts.newTab": "נפתח בלשונית חדשה",
    "ui.runArtifacts.missing": "חסר",
    "ui.runArtifacts.loading": "הקובץ בטעינה…",
    "ui.runArtifacts.loadFailed": "טעינת הקובץ נכשלה.",
    "ui.runArtifacts.listLoading": "קבצי הראיות בטעינה…",
    "ui.runArtifacts.listFailed": "חלק מקבצי הראיות לא נטענו.",
    "ui.runArtifacts.cause.signedOut":
      "היכנסו כדי לראות את הקובץ הזה, ואז טענו את העמוד מחדש.",
    "ui.runArtifacts.cause.refused":
      "אין לך גישה לקובץ הזה. בקשו מבעל סביבת העבודה לבדוק את הגישה שלך, ואז טענו את העמוד מחדש.",
    "ui.runArtifacts.cause.noWorkspace":
      "בחרו סביבת עבודה כדי לראות את הקובץ הזה, ואז טענו את העמוד מחדש.",
    "ui.runArtifacts.cause.missing":
      "לרישום אין את הקובץ הזה. הריצו את הבדיקה שוב כדי לשמור אותו.",
    "ui.runArtifacts.cause.offline":
      "לא הצלחנו להתחבר לרישום. בדקו את החיבור וטענו את העמוד מחדש.",
    "ui.runArtifacts.cause.server":
      "ברישום הייתה בעיה בקובץ הזה. טענו את העמוד מחדש בעוד כמה דקות.",
    "ui.runArtifacts.cause.broken":
      "הקובץ הגיע, אך אי אפשר להציג אותו. השתמשו ב'פתיחה' כדי לראות אותו, או הריצו את הבדיקה שוב.",
    "ui.runArtifacts.traceCode": "קוד מעקב {code}",
    "ui.runArtifacts.cheer": "שאר הריצה הזו עדיין כאן.",
  },
  hi: {
    "ui.runArtifacts.open": "खोलें",
    "ui.runArtifacts.newTab": "नए टैब में खुलता है",
    "ui.runArtifacts.missing": "अनुपलब्ध",
    "ui.runArtifacts.loading": "फ़ाइल लोड हो रही है…",
    "ui.runArtifacts.loadFailed": "यह फ़ाइल लोड नहीं हुई।",
    "ui.runArtifacts.listLoading": "साक्ष्य फ़ाइलें लोड हो रही हैं…",
    "ui.runArtifacts.listFailed": "कुछ साक्ष्य फ़ाइलें लोड नहीं हुईं।",
    "ui.runArtifacts.cause.signedOut":
      "यह फ़ाइल देखने के लिए साइन इन करें, फिर पेज फिर से लोड करें।",
    "ui.runArtifacts.cause.refused":
      "आपके पास इस फ़ाइल की पहुँच नहीं है। वर्कस्पेस के मालिक से अपनी पहुँच जाँचने को कहें, फिर पेज फिर से लोड करें।",
    "ui.runArtifacts.cause.noWorkspace":
      "यह फ़ाइल देखने के लिए वर्कस्पेस चुनें, फिर पेज फिर से लोड करें।",
    "ui.runArtifacts.cause.missing":
      "रजिस्ट्री में यह फ़ाइल नहीं है। इसे सहेजने के लिए जाँच फिर से चलाएँ।",
    "ui.runArtifacts.cause.offline":
      "रजिस्ट्री से कनेक्शन नहीं हो सका। अपना नेटवर्क जाँचें, फिर पेज फिर से लोड करें।",
    "ui.runArtifacts.cause.server":
      "इस फ़ाइल के लिए रजिस्ट्री में समस्या आई। कुछ मिनट बाद पेज फिर से लोड करें।",
    "ui.runArtifacts.cause.broken":
      'फ़ाइल आ गई, पर दिखाई नहीं जा सकती। देखने के लिए "खोलें" दबाएँ, या जाँच फिर से चलाएँ।',
    "ui.runArtifacts.traceCode": "ट्रेस कोड {code}",
    "ui.runArtifacts.cheer": "इस रन का बाकी हिस्सा अब भी यहाँ है।",
  },
};

// The value fills the one placeholder of a key: {step} or {code}.
export function useRunArtifactsText() {
  const { locale } = useTranslation();
  const dictionary = TRANSLATIONS[locale] ?? EN;
  return (key: keyof typeof EN, value = "") =>
    dictionary[key].replace(/\{(?:step|code)\}/, value);
}

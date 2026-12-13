import type { Locale } from "../../i18n/translation";

// Copy for the MCP approval screens. Only the lazy-loaded approval page imports this module,
// so these strings stay out of the shared bundle.
const en = {
  brand: "FidesLayer",
  noWorkspaceStatus: "No workspace",
  noWorkspaceTitle: "Create a workspace first",
  noWorkspaceDescription:
    "An agent gets access to one workspace. You have none yet. Create one, then connect the agent again.",
  noWorkspaceAction: "Create a workspace",
  workspacesLoading: "Checking your workspaces…",
  workspacesError: "We could not check your workspaces. Try again.",
  workspacesRetry: "Try again",
  approveLabel: "Approve agent access",
  limitedRecommended: "Limited is recommended",
  allowTitle: "Allow this app to use FidesLayer?",
  allowTitleNamed: "Allow {client} to use FidesLayer?",
  accessGoesTo: "Access goes to",
  accessGoesToNote: "Only an app running on this computer receives the access.",
  presetsLabel: "What it can do",
  presetLimited: "Limited",
  presetLimitedDescription:
    "Sees Flows, Runs, reports. Starts and finishes test runs. Staging and preview only.",
  presetSameAsYou: "Same as you",
  presetSameAsYouDescription: "Everything you can do. Follows your access.",
  sameAsYouRisk: "Includes production and approvals.",
  footerNote:
    "After Allow, you go back to the app. Remove access any time in Settings -> Connected agents.",
  footerNoteNamed:
    "After Allow, you go back to {client}. Remove access any time in Settings -> Connected agents.",
  deny: "Deny",
  allow: "Allow",
  invalidStatus: "Request not valid",
  invalidTitle: "This request cannot be approved",
  invalidDescription:
    "The app sent a request FidesLayer does not accept, so nothing was shared. Connect again from the app.",
};

export const MCP_AUTHORIZATION_COPY: Record<Locale, typeof en> = {
  en,
  es: {
    brand: "FidesLayer",
    noWorkspaceStatus: "Sin espacio de trabajo",
    noWorkspaceTitle: "Crea primero un espacio de trabajo",
    noWorkspaceDescription:
      "Un agente accede a un solo espacio de trabajo. Todavía no tienes ninguno. Crea uno y conecta el agente de nuevo.",
    noWorkspaceAction: "Crear un espacio de trabajo",
    workspacesLoading: "Revisando tus espacios de trabajo…",
    workspacesError:
      "No pudimos revisar tus espacios de trabajo. Inténtalo de nuevo.",
    workspacesRetry: "Reintentar",
    approveLabel: "Aprobar acceso del agente",
    limitedRecommended: "Se recomienda limitado",
    allowTitle: "¿Permitir que esta app use FidesLayer?",
    allowTitleNamed: "¿Permitir que {client} use FidesLayer?",
    accessGoesTo: "El acceso va a",
    accessGoesToNote:
      "Solo una app que se ejecuta en este equipo recibe el acceso.",
    presetsLabel: "Qué puede hacer",
    presetLimited: "Limitado",
    presetLimitedDescription:
      "Ve Flujos, Ejecuciones, informes. Inicia y termina pruebas. Solo staging y vista previa.",
    presetSameAsYou: "Igual que tú",
    presetSameAsYouDescription: "Todo lo que puedes hacer. Sigue tu acceso.",
    sameAsYouRisk: "Incluye producción y aprobaciones.",
    footerNote:
      "Después de Permitir, vuelves a la app. Puedes quitar el acceso en cualquier momento en Ajustes -> Agentes conectados.",
    footerNoteNamed:
      "Después de Permitir, vuelves a {client}. Puedes quitar el acceso en cualquier momento en Ajustes -> Agentes conectados.",
    deny: "Rechazar",
    allow: "Permitir",
    invalidStatus: "Solicitud no válida",
    invalidTitle: "Esta solicitud no se puede aprobar",
    invalidDescription:
      "La app envió una solicitud que FidesLayer no acepta, así que no se compartió nada. Vuelve a conectar desde la app.",
  },
  he: {
    brand: "FidesLayer",
    noWorkspaceStatus: "אין סביבת עבודה",
    noWorkspaceTitle: "יש ליצור קודם סביבת עבודה",
    noWorkspaceDescription:
      "סוכן מקבל גישה לסביבת עבודה אחת. עדיין אין לכם סביבת עבודה. יש ליצור אחת, ואז לחבר את הסוכן מחדש.",
    noWorkspaceAction: "יצירת סביבת עבודה",
    workspacesLoading: "בודק את סביבות העבודה שלכם…",
    workspacesError: "לא הצלחנו לבדוק את סביבות העבודה שלכם. נסו שוב.",
    workspacesRetry: "נסו שוב",
    approveLabel: "אישור גישת סוכן",
    limitedRecommended: "מומלץ: גישה מוגבלת",
    allowTitle: "לאשר לאפליקציה זו להשתמש ב-FidesLayer?",
    allowTitleNamed: "לאשר ל-{client} להשתמש ב-FidesLayer?",
    accessGoesTo: "הגישה מועברת אל",
    accessGoesToNote: "רק אפליקציה הפועלת במחשב זה מקבלת את הגישה.",
    presetsLabel: "מה הוא יכול לעשות",
    presetLimited: "מוגבלת",
    presetLimitedDescription:
      "רואה Flows, Runs, דוחות. מתחילה ומסיימת הרצות בדיקה. סביבת staging ותצוגה מקדימה בלבד.",
    presetSameAsYou: "זהה לכם",
    presetSameAsYouDescription: "כל מה שאתם יכולים לעשות. עוקב אחר הגישה שלכם.",
    sameAsYouRisk: "כולל ייצור ואישורים.",
    footerNote:
      "לאחר אישור, תחזרו לאפליקציה. אפשר להסיר את הגישה בכל עת ב-Settings -> Connected agents.",
    footerNoteNamed:
      "לאחר אישור, תחזרו ל-{client}. אפשר להסיר את הגישה בכל עת ב-Settings -> Connected agents.",
    deny: "דחייה",
    allow: "אישור",
    invalidStatus: "הבקשה אינה תקינה",
    invalidTitle: "לא ניתן לאשר בקשה זו",
    invalidDescription:
      "האפליקציה שלחה בקשה ש-FidesLayer אינו מקבל, ולכן לא שותף דבר. התחברו מחדש מתוך האפליקציה.",
  },
  hi: {
    brand: "FidesLayer",
    noWorkspaceStatus: "कोई वर्कस्पेस नहीं",
    noWorkspaceTitle: "पहले एक वर्कस्पेस बनाएँ",
    noWorkspaceDescription:
      "एजेंट को एक ही वर्कस्पेस की एक्सेस मिलती है। आपके पास अभी कोई नहीं है। एक बनाएँ, फिर एजेंट को फिर से कनेक्ट करें।",
    noWorkspaceAction: "वर्कस्पेस बनाएँ",
    workspacesLoading: "आपके वर्कस्पेस जाँचे जा रहे हैं…",
    workspacesError: "हम आपके वर्कस्पेस नहीं जाँच सके। फिर कोशिश करें।",
    workspacesRetry: "फिर कोशिश करें",
    approveLabel: "एजेंट एक्सेस स्वीकृत करें",
    limitedRecommended: "सीमित की सिफ़ारिश की जाती है",
    allowTitle: "क्या इस ऐप को FidesLayer उपयोग करने दें?",
    allowTitleNamed: "क्या {client} को FidesLayer उपयोग करने दें?",
    accessGoesTo: "एक्सेस इसे जाता है",
    accessGoesToNote: "इस कंप्यूटर पर चल रहा ऐप ही एक्सेस प्राप्त करता है।",
    presetsLabel: "यह क्या कर सकता है",
    presetLimited: "सीमित",
    presetLimitedDescription:
      "Flows, Runs, रिपोर्ट देखता है। टेस्ट रन शुरू और समाप्त करता है। केवल staging और preview।",
    presetSameAsYou: "आपके समान",
    presetSameAsYouDescription:
      "वह सब जो आप कर सकते हैं। आपकी एक्सेस का पालन करता है।",
    sameAsYouRisk: "प्रोडक्शन और अनुमोदन शामिल हैं।",
    footerNote:
      "अनुमति देने के बाद, आप ऐप पर वापस जाते हैं। Settings -> Connected agents में कभी भी एक्सेस हटाएँ।",
    footerNoteNamed:
      "अनुमति देने के बाद, आप {client} पर वापस जाते हैं। Settings -> Connected agents में कभी भी एक्सेस हटाएँ।",
    deny: "अस्वीकार करें",
    allow: "अनुमति दें",
    invalidStatus: "अनुरोध मान्य नहीं है",
    invalidTitle: "यह अनुरोध स्वीकृत नहीं किया जा सकता",
    invalidDescription:
      "ऐप ने ऐसा अनुरोध भेजा जिसे FidesLayer स्वीकार नहीं करता, इसलिए कुछ भी साझा नहीं हुआ। ऐप से फिर से कनेक्ट करें।",
  },
};

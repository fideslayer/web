// cspell:disable

export const RUNS_TRANSLATIONS = {
  en: {
    "ui.runs.title": "Runs",
    "ui.runs.showArchived": "Show archived ({count})",
    "ui.runs.none": "No runs yet.",
    "ui.runs.noActive": "No active runs.",
    "ui.runs.agent": "agent {score}",
    "ui.runs.archived": "archived",
    "ui.runs.flows": "Flows",
    "ui.runs.delete": "Delete run",
    "ui.runs.deleteConfirm":
      "Soft-delete this run? Its execution record and artifacts will be retained.",
    "ui.runs.executeLocal": "Run with my local agent",
    "ui.runs.executeRemote": "Run remotely (coming soon)",
    "ui.runs.remoteDisabled": "Remote execution is disabled for now",
  },
  hi: {
    "ui.runs.title": "चलता है",
    "ui.runs.showArchived": "संग्रहीत दिखाएँ ({count})",
    "ui.runs.none": "अभी तक कोई रन नहीं.",
    "ui.runs.noActive": "कोई सक्रिय रन नहीं.",
    "ui.runs.agent": "एजेंट {score}",
    "ui.runs.archived": "संग्रहीत",
    "ui.runs.flows": "प्रवाह",
    "ui.runs.delete": "रन हटाएं",
    "ui.runs.deleteConfirm":
      "क्या इस रन को सॉफ्ट-डिलीट करें? इसका निष्पादन रिकॉर्ड और आर्टिफैक्ट सुरक्षित रहेंगे।",
    "ui.runs.executeLocal": "मेरे स्थानीय एजेंट के साथ चलाएं",
    "ui.runs.executeRemote": "दूरस्थ रूप से चलाएं (जल्द आ रहा है)",
    "ui.runs.remoteDisabled": "दूरस्थ निष्पादन अभी अक्षम है",
  },
  es: {
    "ui.runs.title": "Ejecuciones",
    "ui.runs.showArchived": "Mostrar archivadas ({count})",
    "ui.runs.none": "Aún no hay ejecuciones.",
    "ui.runs.noActive": "No hay ejecuciones activas.",
    "ui.runs.agent": "agente {score}",
    "ui.runs.archived": "archivada",
    "ui.runs.flows": "Flujos",
    "ui.runs.delete": "Eliminar ejecución",
    "ui.runs.deleteConfirm":
      "¿Eliminar temporalmente esta ejecución? Se conservarán su registro y artefactos.",
    "ui.runs.executeLocal": "Ejecutar con mi agente local",
    "ui.runs.executeRemote": "Ejecutar de forma remota (próximamente)",
    "ui.runs.remoteDisabled":
      "La ejecución remota está deshabilitada por ahora",
  },
  he: {
    "ui.runs.title": "הרצות",
    "ui.runs.showArchived": "הצגת הרצות בארכיון ({count})",
    "ui.runs.none": "אין עדיין הרצות.",
    "ui.runs.noActive": "אין הרצות פעילות.",
    "ui.runs.agent": "סוכן {score}",
    "ui.runs.archived": "בארכיון",
    "ui.runs.flows": "זרימות",
    "ui.runs.delete": "מחיקת הרצה",
    "ui.runs.deleteConfirm":
      "למחוק את ההרצה באופן רך? רשומת ההרצה והארטיפקטים שלה יישמרו.",
    "ui.runs.executeLocal": "הפעל עם הסוכן המקומי שלי",
    "ui.runs.executeRemote": "הפעלה מרחוק (בקרוב)",
    "ui.runs.remoteDisabled": "הפעלה מרחוק מושבתת לעת עתה",
  },
} as const;

export type RunsTranslationKey = keyof typeof RUNS_TRANSLATIONS.en;

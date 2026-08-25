export const WORKSPACE_REPORT_FEEDBACK_TRANSLATIONS = {
  en: {
    "ui.workspaceReports.cancel": "Cancel",
    "ui.workspaceReports.confirmDelete": "Delete report",
    "ui.workspaceReports.deleteConfirmation":
      "Delete “{name}”? This cannot be undone.",
    "ui.workspaceReports.deleteFailed":
      "Could not delete the report. Try again.",
    "ui.workspaceReports.deleteSuccess": "Deleted “{name}”.",
    "ui.workspaceReports.loadFailed": "Reports could not be loaded",
    "ui.workspaceReports.loadFailedDescription":
      "Try again to load the workspace reports.",
    "ui.workspaceReports.retry": "Try again",
  },
  hi: {
    "ui.workspaceReports.cancel": "रद्द करें",
    "ui.workspaceReports.confirmDelete": "रिपोर्ट मिटाएं",
    "ui.workspaceReports.deleteConfirmation":
      "“{name}” मिटाएं? इसे पूर्ववत नहीं किया जा सकता।",
    "ui.workspaceReports.deleteFailed":
      "रिपोर्ट मिटाई नहीं जा सकी। फिर से कोशिश करें।",
    "ui.workspaceReports.deleteSuccess": "“{name}” मिटा दी गई।",
    "ui.workspaceReports.loadFailed": "रिपोर्ट लोड नहीं हो सकीं",
    "ui.workspaceReports.loadFailedDescription":
      "कार्यस्थान रिपोर्ट लोड करने के लिए फिर से कोशिश करें।",
    "ui.workspaceReports.retry": "फिर से कोशिश करें",
  },
  es: {
    "ui.workspaceReports.cancel": "Cancelar",
    "ui.workspaceReports.confirmDelete": "Eliminar informe",
    "ui.workspaceReports.deleteConfirmation":
      "¿Eliminar “{name}”? Esta acción no se puede deshacer.",
    "ui.workspaceReports.deleteFailed":
      "No se pudo eliminar el informe. Inténtalo de nuevo.",
    "ui.workspaceReports.deleteSuccess": "Se eliminó “{name}”.",
    "ui.workspaceReports.loadFailed": "No se pudieron cargar los informes",
    "ui.workspaceReports.loadFailedDescription":
      "Inténtalo de nuevo para cargar los informes del espacio de trabajo.",
    "ui.workspaceReports.retry": "Intentarlo de nuevo",
  },
  he: {
    "ui.workspaceReports.cancel": "ביטול",
    "ui.workspaceReports.confirmDelete": "מחיקת דוח",
    "ui.workspaceReports.deleteConfirmation":
      "למחוק את ״{name}״? לא ניתן לבטל פעולה זו.",
    "ui.workspaceReports.deleteFailed":
      "לא ניתן היה למחוק את הדוח. יש לנסות שוב.",
    "ui.workspaceReports.deleteSuccess": "הדוח ״{name}״ נמחק.",
    "ui.workspaceReports.loadFailed": "לא ניתן היה לטעון דוחות",
    "ui.workspaceReports.loadFailedDescription":
      "יש לנסות שוב כדי לטעון את דוחות סביבת העבודה.",
    "ui.workspaceReports.retry": "ניסיון חוזר",
  },
} as const;

export type WorkspaceReportFeedbackTranslationKey =
  keyof typeof WORKSPACE_REPORT_FEEDBACK_TRANSLATIONS.en;

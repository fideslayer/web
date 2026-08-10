// cspell:disable

export const WORKSPACE_REPORT_TRANSLATIONS = {
  en: {
    "ui.workspaceReports.eyebrow": "Workspace reports",
    "ui.workspaceReports.title": "Reports",
    "ui.workspaceReports.description":
      "Reusable report templates define the questions and evidence a Validation should collect.",
    "ui.workspaceReports.create": "Create report",
    "ui.workspaceReports.edit": "Edit report",
    "ui.workspaceReports.loading": "Loading report…",
    "ui.workspaceReports.noDescription": "No description",
    "ui.workspaceReports.delete": "Delete",
    "ui.workspaceReports.empty":
      "No workspace reports yet. Create one before starting a Validation.",
    "ui.workspaceReports.setup.eyebrow": "4. Report",
    "ui.workspaceReports.setup.help":
      "Choose at least one saved workspace Report. Its questions and evidence requirements are attached to the new Validation.",
    "ui.workspaceReports.setup.title": "Select reports",
    "ui.workspaceReports.setup.description":
      "Reports are reusable. Edit or create them outside this run setup.",
    "ui.workspaceReports.setup.availableAria": "Available workspace reports",
    "ui.workspaceReports.setup.defaultDescription": "Reusable report template",
    "ui.workspaceReports.setup.empty":
      "No workspace reports exist yet. Create a report before starting this Validation.",
    "ui.workspaceReports.form.name": "Report name",
    "ui.workspaceReports.form.description": "Description",
    "ui.workspaceReports.form.template": "Report template",
    "ui.workspaceReports.form.templateDescription":
      "Add the questions and evidence requirements this reusable report should collect.",
    "ui.workspaceReports.form.saving": "Saving report…",
    "ui.workspaceReports.form.save": "Save report",
  },
  es: {
    "ui.workspaceReports.eyebrow": "Informes del espacio de trabajo",
    "ui.workspaceReports.title": "Informes",
    "ui.workspaceReports.description":
      "Las plantillas de informe reutilizables definen las preguntas y la evidencia que debe recopilar una validación.",
    "ui.workspaceReports.create": "Crear informe",
    "ui.workspaceReports.edit": "Editar informe",
    "ui.workspaceReports.loading": "Cargando informe…",
    "ui.workspaceReports.noDescription": "Sin descripción",
    "ui.workspaceReports.delete": "Eliminar",
    "ui.workspaceReports.empty":
      "Aún no hay informes del espacio de trabajo. Crea uno antes de iniciar una validación.",
    "ui.workspaceReports.setup.eyebrow": "4. Informe",
    "ui.workspaceReports.setup.help":
      "Elige al menos un informe guardado del espacio de trabajo. Sus preguntas y requisitos de evidencia se adjuntan a la nueva validación.",
    "ui.workspaceReports.setup.title": "Seleccionar informes",
    "ui.workspaceReports.setup.description":
      "Los informes son reutilizables. Edítalos o créalos fuera de esta configuración de ejecución.",
    "ui.workspaceReports.setup.availableAria":
      "Informes disponibles del espacio de trabajo",
    "ui.workspaceReports.setup.defaultDescription":
      "Plantilla de informe reutilizable",
    "ui.workspaceReports.setup.empty":
      "Aún no hay informes del espacio de trabajo. Crea un informe antes de iniciar esta validación.",
    "ui.workspaceReports.form.name": "Nombre del informe",
    "ui.workspaceReports.form.description": "Descripción",
    "ui.workspaceReports.form.template": "Plantilla del informe",
    "ui.workspaceReports.form.templateDescription":
      "Añade las preguntas y los requisitos de evidencia que debe recopilar este informe reutilizable.",
    "ui.workspaceReports.form.saving": "Guardando informe…",
    "ui.workspaceReports.form.save": "Guardar informe",
  },
  he: {
    "ui.workspaceReports.eyebrow": "דוחות סביבת העבודה",
    "ui.workspaceReports.title": "דוחות",
    "ui.workspaceReports.description":
      "תבניות דוח לשימוש חוזר מגדירות את השאלות והראיות שוולידציה צריכה לאסוף.",
    "ui.workspaceReports.create": "יצירת דוח",
    "ui.workspaceReports.edit": "עריכת דוח",
    "ui.workspaceReports.loading": "טוען דוח…",
    "ui.workspaceReports.noDescription": "ללא תיאור",
    "ui.workspaceReports.delete": "מחיקה",
    "ui.workspaceReports.empty":
      "אין עדיין דוחות בסביבת העבודה. יש ליצור אחד לפני תחילת ולידציה.",
    "ui.workspaceReports.setup.eyebrow": "4. דוח",
    "ui.workspaceReports.setup.help":
      "יש לבחור לפחות דוח שמור אחד מסביבת העבודה. השאלות ודרישות הראיות שלו מצורפות לוולידציה החדשה.",
    "ui.workspaceReports.setup.title": "בחירת דוחות",
    "ui.workspaceReports.setup.description":
      "דוחות הם לשימוש חוזר. יש לערוך או ליצור אותם מחוץ להגדרת ההרצה הזו.",
    "ui.workspaceReports.setup.availableAria": "דוחות זמינים בסביבת העבודה",
    "ui.workspaceReports.setup.defaultDescription": "תבנית דוח לשימוש חוזר",
    "ui.workspaceReports.setup.empty":
      "אין עדיין דוחות בסביבת העבודה. יש ליצור דוח לפני תחילת הוולידציה הזו.",
    "ui.workspaceReports.form.name": "שם הדוח",
    "ui.workspaceReports.form.description": "תיאור",
    "ui.workspaceReports.form.template": "תבנית דוח",
    "ui.workspaceReports.form.templateDescription":
      "יש להוסיף את השאלות ודרישות הראיות שהדוח הזה לשימוש חוזר צריך לאסוף.",
    "ui.workspaceReports.form.saving": "שומר דוח…",
    "ui.workspaceReports.form.save": "שמירת דוח",
  },
} as const;

export type WorkspaceReportTranslationKey =
  keyof typeof WORKSPACE_REPORT_TRANSLATIONS.en;

// cspell:disable

export const SYSTEMS_OVERVIEW_TRANSLATIONS = {
  en: {
    "ui.systemsOverview.eyebrow": "Systems overview",
    "ui.systemsOverview.title":
      "Manage every FidesLayer System from one dashboard",
    "ui.systemsOverview.description":
      "Create a System, open its scoped Flows and Runs, or manage the environments that decide whether that System is active in validations.",
    "ui.systemsOverview.actions": "System dashboard actions",
    "ui.systemsOverview.create": "Create system",
    "ui.systemsOverview.manage": "Manage or disable systems",
    "ui.systemsOverview.summary": "Systems summary",
    "ui.systemsOverview.systems": "Systems",
    "ui.systemsOverview.environments": "Environments",
    "ui.systemsOverview.flows": "Flows",
    "ui.systemsOverview.needsSetup": "Needs setup",
    "ui.systemsOverview.productBoundaries": "Product/site boundaries",
    "ui.systemsOverview.runnableTargets": "Runnable targets",
    "ui.systemsOverview.scopedChecks": "Checks scoped to Systems",
    "ui.systemsOverview.missingSetup": "Missing Flows or Environments",
    "ui.systemsOverview.list": "Systems list",
    "ui.systemsOverview.system": "System",
    "ui.systemsOverview.setupNeeded": "Setup needed",
    "ui.systemsOverview.active": "Active",
    "ui.systemsOverview.openDashboard": "Open dashboard",
    "ui.systemsOverview.manageDisable": "Manage / disable",
    "ui.systemsOverview.emptyTitle": "No Systems yet",
    "ui.systemsOverview.emptyDescription":
      "Create your first System to define the product/site boundary FidesLayer should validate.",
  },
  es: {
    "ui.systemsOverview.eyebrow": "Resumen de sistemas",
    "ui.systemsOverview.title":
      "Gestiona cada sistema de FidesLayer desde un panel",
    "ui.systemsOverview.description":
      "Crea un sistema, abre sus flujos y ejecuciones, o gestiona los entornos que determinan si participa en las validaciones.",
    "ui.systemsOverview.actions": "Acciones del panel de sistemas",
    "ui.systemsOverview.create": "Crear sistema",
    "ui.systemsOverview.manage": "Gestionar o desactivar sistemas",
    "ui.systemsOverview.summary": "Resumen de sistemas",
    "ui.systemsOverview.systems": "Sistemas",
    "ui.systemsOverview.environments": "Entornos",
    "ui.systemsOverview.flows": "Flujos",
    "ui.systemsOverview.needsSetup": "Necesita configuración",
    "ui.systemsOverview.productBoundaries": "Límites de producto/sitio",
    "ui.systemsOverview.runnableTargets": "Objetivos ejecutables",
    "ui.systemsOverview.scopedChecks": "Comprobaciones por sistema",
    "ui.systemsOverview.missingSetup": "Faltan flujos o entornos",
    "ui.systemsOverview.list": "Lista de sistemas",
    "ui.systemsOverview.system": "Sistema",
    "ui.systemsOverview.setupNeeded": "Configuración necesaria",
    "ui.systemsOverview.active": "Activo",
    "ui.systemsOverview.openDashboard": "Abrir panel",
    "ui.systemsOverview.manageDisable": "Gestionar / desactivar",
    "ui.systemsOverview.emptyTitle": "Aún no hay sistemas",
    "ui.systemsOverview.emptyDescription":
      "Crea tu primer sistema para definir el límite de producto/sitio que FidesLayer debe validar.",
  },
  he: {
    "ui.systemsOverview.eyebrow": "סקירת מערכות",
    "ui.systemsOverview.title": "ניהול כל מערכות FidesLayer מלוח בקרה אחד",
    "ui.systemsOverview.description":
      "יצירת מערכת, פתיחת הזרימות וההרצות שלה, או ניהול הסביבות שקובעות אם המערכת פעילה בוולידציות.",
    "ui.systemsOverview.actions": "פעולות לוח המערכות",
    "ui.systemsOverview.create": "יצירת מערכת",
    "ui.systemsOverview.manage": "ניהול או השבתת מערכות",
    "ui.systemsOverview.summary": "סיכום מערכות",
    "ui.systemsOverview.systems": "מערכות",
    "ui.systemsOverview.environments": "סביבות",
    "ui.systemsOverview.flows": "זרימות",
    "ui.systemsOverview.needsSetup": "נדרשת הגדרה",
    "ui.systemsOverview.productBoundaries": "גבולות מוצר/אתר",
    "ui.systemsOverview.runnableTargets": "יעדים להרצה",
    "ui.systemsOverview.scopedChecks": "בדיקות לפי מערכת",
    "ui.systemsOverview.missingSetup": "חסרות זרימות או סביבות",
    "ui.systemsOverview.list": "רשימת מערכות",
    "ui.systemsOverview.system": "מערכת",
    "ui.systemsOverview.setupNeeded": "נדרשת הגדרה",
    "ui.systemsOverview.active": "פעילה",
    "ui.systemsOverview.openDashboard": "פתיחת לוח הבקרה",
    "ui.systemsOverview.manageDisable": "ניהול / השבתה",
    "ui.systemsOverview.emptyTitle": "אין עדיין מערכות",
    "ui.systemsOverview.emptyDescription":
      "יש ליצור את המערכת הראשונה כדי להגדיר את גבול המוצר/האתר ש־FidesLayer צריך לבדוק.",
  },
} as const;

export type SystemsOverviewTranslationKey =
  keyof typeof SYSTEMS_OVERVIEW_TRANSLATIONS.en;

// cspell:disable

export const FLOW_TRANSLATIONS = {
  en: {
    "ui.flow.new": "New flow",
    "ui.flow.systemId": "System ID",
    "ui.flow.nameOptional": "Name (optional)",
    "ui.flow.goalPlaceholder":
      "Goal in plain language, e.g. “Sign up and reach the dashboard”",
    "ui.flow.authHintOptional": "Auth hint (optional)",
    "ui.flow.agentCount": "Agent count (1-3, default 2)",
    "ui.flow.reportTemplate": "Report template",
    "ui.flow.reportTemplateDescription":
      "Build optional Report JSON by adding and dragging reusable blocks instead of editing raw JSON.",
    "ui.flow.creating": "Creating…",
    "ui.flow.create": "Create flow",
    "ui.flow.agentCountError": "Agent count must be an integer from 1 to 3",
  },
  es: {
    "ui.flow.new": "Nuevo flujo",
    "ui.flow.systemId": "ID del sistema",
    "ui.flow.nameOptional": "Nombre (opcional)",
    "ui.flow.goalPlaceholder":
      "Objetivo en lenguaje sencillo, p. ej. “Regístrate y llega al panel”",
    "ui.flow.authHintOptional": "Pista de autenticación (opcional)",
    "ui.flow.agentCount": "Número de agentes (1-3, predeterminado 2)",
    "ui.flow.reportTemplate": "Plantilla del informe",
    "ui.flow.reportTemplateDescription":
      "Crea JSON opcional para el informe añadiendo y arrastrando bloques reutilizables en lugar de editar JSON directamente.",
    "ui.flow.creating": "Creando…",
    "ui.flow.create": "Crear flujo",
    "ui.flow.agentCountError":
      "El número de agentes debe ser un entero entre 1 y 3",
  },
  he: {
    "ui.flow.new": "זרימה חדשה",
    "ui.flow.systemId": "מזהה מערכת",
    "ui.flow.nameOptional": "שם (אופציונלי)",
    "ui.flow.goalPlaceholder":
      "מטרה בשפה פשוטה, למשל: “הרשמה והגעה ללוח הבקרה”",
    "ui.flow.authHintOptional": "רמז לאימות (אופציונלי)",
    "ui.flow.agentCount": "מספר סוכנים (1–3, ברירת מחדל 2)",
    "ui.flow.reportTemplate": "תבנית דוח",
    "ui.flow.reportTemplateDescription":
      "בניית JSON אופציונלי לדוח באמצעות הוספה וגרירה של בלוקים לשימוש חוזר במקום עריכת JSON גולמי.",
    "ui.flow.creating": "יוצר…",
    "ui.flow.create": "יצירת זרימה",
    "ui.flow.agentCountError": "מספר הסוכנים חייב להיות מספר שלם בין 1 ל־3",
  },
} as const;

export type FlowTranslationKey = keyof typeof FLOW_TRANSLATIONS.en;

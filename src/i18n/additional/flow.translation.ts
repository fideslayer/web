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
    "ui.flow.created": "Flow created",
    "ui.flow.agentCountError": "Agent count must be an integer from 1 to 3",
  },
  hi: {
    "ui.flow.new": "नया प्रवाह",
    "ui.flow.systemId": "सिस्टम आईडी",
    "ui.flow.nameOptional": "नाम: (वैकल्पिक)",
    "ui.flow.goalPlaceholder":
      'स्पष्ट भाषा में लक्ष्य, उदा. "साइन अप करें और डैशबोर्ड तक पहुंचें"',
    "ui.flow.authHintOptional": "प्रामाणिक संकेत (वैकल्पिक)",
    "ui.flow.agentCount": "एजेंट संख्या (1-3, डिफ़ॉल्ट 2)",
    "ui.flow.reportTemplate": "रिपोर्ट टेम्पलेट",
    "ui.flow.reportTemplateDescription":
      "कच्चे JSON को संपादित करने के बजाय पुन: प्रयोज्य ब्लॉकों को जोड़कर और खींचकर वैकल्पिक रिपोर्ट JSON बनाएं।",
    "ui.flow.creating": "बनाया जा रहा है...",
    "ui.flow.create": "प्रवाह बनाएँ",
    "ui.flow.created": "प्रवाह बनाया गया",
    "ui.flow.agentCountError": "एजेंट की गिनती 1 से 3 तक पूर्णांक होनी चाहिए",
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
    "ui.flow.created": "Flujo creado",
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
    "ui.flow.created": "הזרימה נוצרה",
    "ui.flow.agentCountError": "מספר הסוכנים חייב להיות מספר שלם בין 1 ל־3",
  },
} as const;

export type FlowTranslationKey = keyof typeof FLOW_TRANSLATIONS.en;

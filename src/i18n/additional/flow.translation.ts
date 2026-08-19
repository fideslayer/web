// cspell:disable

export const FLOW_TRANSLATIONS = {
  en: {
    "ui.flow.new": "New flow",
    "ui.flow.systemId": "System ID",
    "ui.flow.nameOptional": "Name (optional)",
    "ui.flow.skill": "Skill",
    "ui.flow.mermaidSource": "Mermaid source",
    "ui.flow.mermaidHelp":
      "Use a flowchart or graph. Links, directives, and HTML are not supported.",
    "ui.flow.diagramPreview": "Diagram preview",
    "ui.flow.diagramAlternative":
      "The source below is also available as a text alternative.",
    "ui.flow.diagramRendering": "Rendering diagram…",
    "ui.flow.diagramLabel": "Flowchart diagram",
    "ui.flow.diagramSource": "Diagram source",
    "ui.flow.skillPlaceholder":
      "Reusable flow skill in plain language, e.g. “Sign up and reach the dashboard”",
    "ui.flow.creating": "Creating…",
    "ui.flow.create": "Create flow",
    "ui.flow.created": "Flow created",
    "ui.flow.loading": "Loading flow…",
    "ui.flow.notFound": "Flow not found",
    "ui.flow.name": "Name",
    "ui.flow.open": "Open flow",
    "ui.flow.save": "Save flow",
  },
  hi: {
    "ui.flow.new": "नया प्रवाह",
    "ui.flow.systemId": "सिस्टम आईडी",
    "ui.flow.nameOptional": "नाम: (वैकल्पिक)",
    "ui.flow.skill": "कौशल",
    "ui.flow.mermaidSource": "Mermaid स्रोत",
    "ui.flow.mermaidHelp":
      "Flowchart या graph का उपयोग करें। लिंक, निर्देश और HTML समर्थित नहीं हैं।",
    "ui.flow.diagramPreview": "Diagram preview",
    "ui.flow.diagramAlternative":
      "The source below is also available as a text alternative.",
    "ui.flow.diagramRendering": "Rendering diagram…",
    "ui.flow.diagramLabel": "Flowchart diagram",
    "ui.flow.diagramSource": "Diagram source",
    "ui.flow.skillPlaceholder":
      "सरल भाषा में पुन: प्रयोज्य फ्लो कौशल, जैसे डैशबोर्ड तक साइन अप करें",
    "ui.flow.creating": "बनाया जा रहा है...",
    "ui.flow.create": "प्रवाह बनाएँ",
    "ui.flow.created": "प्रवाह बनाया गया",
    "ui.flow.loading": "फ़्लो लोड हो रहा है…",
    "ui.flow.notFound": "फ़्लो नहीं मिला",
    "ui.flow.name": "नाम",
    "ui.flow.open": "प्रवाह खोलें",
    "ui.flow.save": "फ़्लो सहेजें",
  },
  es: {
    "ui.flow.new": "Nuevo flujo",
    "ui.flow.systemId": "ID del sistema",
    "ui.flow.nameOptional": "Nombre (opcional)",
    "ui.flow.skill": "Habilidad",
    "ui.flow.mermaidSource": "Código fuente de Mermaid",
    "ui.flow.mermaidHelp":
      "Usa un flowchart o graph. Los enlaces, directivas y HTML no son compatibles.",
    "ui.flow.diagramPreview": "Diagram preview",
    "ui.flow.diagramAlternative":
      "The source below is also available as a text alternative.",
    "ui.flow.diagramRendering": "Rendering diagram…",
    "ui.flow.diagramLabel": "Flowchart diagram",
    "ui.flow.diagramSource": "Diagram source",
    "ui.flow.skillPlaceholder":
      "Habilidad reutilizable del flujo en lenguaje sencillo, p. ej. “Regístrate y llega al panel”",
    "ui.flow.creating": "Creando…",
    "ui.flow.create": "Crear flujo",
    "ui.flow.created": "Flujo creado",
    "ui.flow.loading": "Cargando flujo…",
    "ui.flow.notFound": "Flujo no encontrado",
    "ui.flow.name": "Nombre",
    "ui.flow.open": "Abrir flujo",
    "ui.flow.save": "Guardar flujo",
  },
  he: {
    "ui.flow.new": "זרימה חדשה",
    "ui.flow.systemId": "מזהה מערכת",
    "ui.flow.nameOptional": "שם (אופציונלי)",
    "ui.flow.skill": "מיומנות",
    "ui.flow.mermaidSource": "מקור Mermaid",
    "ui.flow.mermaidHelp":
      "השתמשו ב-flowchart או graph. קישורים, הנחיות ו-HTML אינם נתמכים.",
    "ui.flow.diagramPreview": "Diagram preview",
    "ui.flow.diagramAlternative":
      "The source below is also available as a text alternative.",
    "ui.flow.diagramRendering": "Rendering diagram…",
    "ui.flow.diagramLabel": "Flowchart diagram",
    "ui.flow.diagramSource": "Diagram source",
    "ui.flow.skillPlaceholder":
      "מיומנות זרימה חוזרת בשפה פשוטה, למשל: הרשמה והגעה ללוח הבקרה",
    "ui.flow.creating": "יוצר…",
    "ui.flow.create": "יצירת זרימה",
    "ui.flow.created": "הזרימה נוצרה",
    "ui.flow.loading": "טוען זרימה…",
    "ui.flow.notFound": "הזרימה לא נמצאה",
    "ui.flow.name": "שם",
    "ui.flow.open": "פתיחת זרימה",
    "ui.flow.save": "שמור זרימה",
  },
} as const;

export type FlowTranslationKey = keyof typeof FLOW_TRANSLATIONS.en;

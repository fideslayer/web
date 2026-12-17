import { FLOW_COMMON_TRANSLATIONS_LOCALES } from "./flow-common.translation.locales";
import { FLOW_MERMAID_TRANSLATIONS_LOCALES } from "./flow-mermaid.translation.locales";

export const FLOW_TRANSLATIONS_LOCALES = {
  hi: {
    ...FLOW_COMMON_TRANSLATIONS_LOCALES.hi,
    ...FLOW_MERMAID_TRANSLATIONS_LOCALES.hi,
    "ui.flow.budgetCounting": "दिखाई देने वाली पंक्तियाँ गिनी जा रही हैं…",
    "ui.flow.budgetUnavailable":
      "फ़्लो का पूर्वावलोकन उपलब्ध नहीं है। मसौदा हटाए बिना फिर कोशिश करें।",
    "ui.flow.budgetHelp":
      "हर फ़्लो में एक व्यवहार और एक परिणाम रखें; अन्य फ़्लो को / से संदर्भित करें।",
    "ui.flow.budgetPreview": "छोटी स्क्रीन पर स्रोत पूर्वावलोकन (360px)",
    "ui.flow.budgetCount":
      "{count} / 20 दिखाई देने वाली पंक्तियाँ, खाली पंक्तियों सहित",
    "ui.flow.budgetError":
      "छोटी स्क्रीन के पूर्वावलोकन में निर्देश 20 पंक्तियों से अधिक हैं। इन्हें एक व्यवहार और एक परिणाम में बाँटें; दोबारा उपयोग योग्य फ़्लो को / से संदर्भित करें। आपका मसौदा सुरक्षित है।",
  },
  es: {
    ...FLOW_COMMON_TRANSLATIONS_LOCALES.es,
    ...FLOW_MERMAID_TRANSLATIONS_LOCALES.es,
    "ui.flow.budgetCounting": "Midiendo líneas visibles…",
    "ui.flow.budgetUnavailable":
      "La vista previa no está disponible. Vuelve a intentarlo sin descartar el borrador.",
    "ui.flow.budgetHelp":
      "Incluye un comportamiento y un resultado por flujo; reutiliza otros flujos con referencias /.",
    "ui.flow.budgetPreview":
      "Vista previa del texto en pantalla pequeña (360px)",
    "ui.flow.budgetCount":
      "{count} / 20 líneas visibles, incluidas las líneas vacías",
    "ui.flow.budgetError":
      "Las instrucciones superan las 20 líneas visibles en la vista previa. Divide el flujo en un comportamiento y un resultado; usa / para referenciar flujos reutilizables. Se ha conservado tu borrador.",
  },
  he: {
    ...FLOW_COMMON_TRANSLATIONS_LOCALES.he,
    ...FLOW_MERMAID_TRANSLATIONS_LOCALES.he,
    "ui.flow.budgetCounting": "מודדים שורות גלויות…",
    "ui.flow.budgetUnavailable":
      "תצוגת ה־Flow אינה זמינה. נסו שוב בלי למחוק את הטיוטה.",
    "ui.flow.budgetHelp":
      "בכל Flow התנהגות אחת ותוצאה אחת; אפשר להשתמש ב־Flows אחרים באמצעות הפניות /.",
    "ui.flow.budgetPreview": "תצוגת מקור למסך קטן (360px)",
    "ui.flow.budgetCount": "{count} / 20 שורות גלויות, כולל שורות ריקות",
    "ui.flow.budgetError":
      "ההוראות חורגות מ־20 שורות גלויות בתצוגה למסך קטן. פצלו להתנהגות אחת ותוצאה אחת, והפנו ל־Flows חוזרים באמצעות /. הטיוטה נשמרה.",
  },
};

import { literal } from "../type-assertions";
// cspell:disable

export const ONBOARDING_TRANSLATIONS = literal({
  en: {
    "app.layout.getStarted": "Get started",
    "onboarding.eyebrow": "First steps",
    "onboarding.title": "How do you want to set up FidesLayer?",
    "onboarding.description":
      "Choose a guided conversation with the agent or configure your first System yourself. You can switch paths at any time.",
    "onboarding.options": "Setup options",
    "onboarding.guided.title": "Go with the agent",
    "onboarding.guided.label": "01 · Guided",
    "onboarding.guided.description":
      "Describe what you want to validate. The agent will help you choose a System, shape the first Flow, and prepare the path to a Run.",
    "onboarding.guided.action": "Start with the agent",
    "onboarding.manual.title": "Set up manually",
    "onboarding.manual.label": "02 · Manual",
    "onboarding.manual.description":
      "Create your first System and define its product or site boundary yourself, then continue into Flows and Environments.",
    "onboarding.manual.action": "Open manual setup",
    "onboarding.note":
      "No irreversible action happens on this page. You will review setup details before anything is saved or run.",
    "onboarding.back": "Back to workspace",
    "onboarding.agentWelcome": "Hi! Let’s create your new System.",
    "onboarding.agentQuestion": "What is the name of the System?",
  },
  hi: {
    "app.layout.getStarted": "शुरू हो जाओ",
    "onboarding.eyebrow": "पहले कदम",
    "onboarding.title": "आप फ़िड्सलेयर कैसे स्थापित करना चाहते हैं?",
    "onboarding.description":
      "एजेंट के साथ निर्देशित बातचीत चुनें या अपना पहला सिस्टम स्वयं कॉन्फ़िगर करें। आप किसी भी समय पथ बदल सकते हैं.",
    "onboarding.options": "सेटअप विकल्प",
    "onboarding.guided.title": "एजेंट के साथ जाओ",
    "onboarding.guided.label": "01 · मार्गदर्शन किया गया",
    "onboarding.guided.description":
      "वर्णन करें कि आप क्या सत्यापित करना चाहते हैं. एजेंट आपको एक सिस्टम चुनने, पहले फ़्लो को आकार देने और रन के लिए पथ तैयार करने में मदद करेगा।",
    "onboarding.guided.action": "एजेंट से शुरुआत करें",
    "onboarding.manual.title": "मैन्युअल रूप से सेट करें",
    "onboarding.manual.label": "02 · मैनुअल",
    "onboarding.manual.description":
      "अपना पहला सिस्टम बनाएं और उसके उत्पाद या साइट की सीमा को स्वयं परिभाषित करें, फिर प्रवाह और वातावरण में आगे बढ़ें।",
    "onboarding.manual.action": "मैन्युअल सेटअप खोलें",
    "onboarding.note":
      "इस पृष्ठ पर कोई अपरिवर्तनीय कार्रवाई नहीं होती. कुछ भी सहेजने या चलाने से पहले आप सेटअप विवरण की समीक्षा करेंगे।",
    "onboarding.back": "कार्यक्षेत्र पर वापस जाएँ",
    "onboarding.agentWelcome": "नमस्ते! आइए अपना नया सिस्टम बनाएं।",
    "onboarding.agentQuestion": "सिस्टम का नाम क्या है?",
  },
  es: {
    "app.layout.getStarted": "Primeros pasos",
    "onboarding.eyebrow": "Primeros pasos",
    "onboarding.title": "¿Cómo quieres configurar FidesLayer?",
    "onboarding.description":
      "Elige una conversación guiada con el agente o configura tu primer sistema por tu cuenta. Puedes cambiar de ruta en cualquier momento.",
    "onboarding.options": "Opciones de configuración",
    "onboarding.guided.title": "Ir con el agente",
    "onboarding.guided.label": "01 · Guiado",
    "onboarding.guided.description":
      "Describe lo que quieres validar. El agente te ayudará a elegir un sistema, definir el primer flujo y preparar el camino hacia una ejecución.",
    "onboarding.guided.action": "Empezar con el agente",
    "onboarding.manual.title": "Configurar manualmente",
    "onboarding.manual.label": "02 · Manual",
    "onboarding.manual.description":
      "Crea tu primer sistema y define por tu cuenta el límite del producto o sitio; después continúa con los flujos y entornos.",
    "onboarding.manual.action": "Abrir configuración manual",
    "onboarding.note":
      "En esta página no ocurre ninguna acción irreversible. Revisarás los detalles antes de guardar o ejecutar algo.",
    "onboarding.back": "Volver al workspace",
    "onboarding.agentWelcome": "Hola. Vamos a crear tu nuevo sistema.",
    "onboarding.agentQuestion": "¿Cuál es el nombre del sistema?",
  },
  he: {
    "app.layout.getStarted": "מתחילים",
    "onboarding.eyebrow": "צעדים ראשונים",
    "onboarding.title": "איך תרצה/י להגדיר את FidesLayer?",
    "onboarding.description":
      "אפשר לבחור שיחה מודרכת עם הסוכן או להגדיר את המערכת הראשונה באופן ידני. ניתן להחליף מסלול בכל שלב.",
    "onboarding.options": "אפשרויות הגדרה",
    "onboarding.guided.title": "להתקדם עם הסוכן",
    "onboarding.guided.label": "01 · מודרך",
    "onboarding.guided.description":
      "תאר/י מה ברצונך לבדוק. הסוכן יעזור לבחור מערכת, לעצב את הזרימה הראשונה ולהכין את הדרך להרצה.",
    "onboarding.guided.action": "התחלה עם הסוכן",
    "onboarding.manual.title": "הגדרה ידנית",
    "onboarding.manual.label": "02 · ידני",
    "onboarding.manual.description":
      "יצירת המערכת הראשונה והגדרת גבול המוצר או האתר באופן ידני, ולאחר מכן המשך לזרימות ולסביבות.",
    "onboarding.manual.action": "פתיחת הגדרה ידנית",
    "onboarding.note":
      "אין בדף הזה פעולה בלתי הפיכה. פרטי ההגדרה ייבדקו לפני שמירה או הרצה.",
    "onboarding.back": "חזרה לסביבת העבודה",
    "onboarding.agentWelcome": "היי! בואו ניצור את המערכת החדשה שלך.",
    "onboarding.agentQuestion": "מה השם של המערכת?",
  },
});

export type OnboardingTranslationKey = keyof typeof ONBOARDING_TRANSLATIONS.en;

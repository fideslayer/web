import { literal } from "../type-assertions";
// cspell:disable
export const SETUP_DESCRIPTION_TRANSLATIONS = literal({
  en: {
    "wf.setup.changeDescription":
      "Name the validation, PR, branch, release candidate, or manual check this run should evaluate.",
    "wf.setup.environmentDescription":
      "Pick System → Environment. The selected Environment supplies the target URL and context.",
    "wf.setup.missionDescription":
      "Describe the user journey in plain language before choosing optional bundle details.",
    "wf.setup.flowsDescription":
      "Optionally run existing Flows against the same selected environment as a bundle.",
    "wf.setup.reportDescription":
      "Advanced: adjust the questions and evidence the validation owner should review.",
    "wf.setup.reviewDescription":
      "Confirm the receipt, missing fields, flow count, and evidence expectations before runtime starts.",
  },
  hi: {
    "wf.setup.changeDescription":
      "सत्यापन, पीआर, शाखा, रिलीज उम्मीदवार, या मैन्युअल जांच का नाम बताएं जिसका इस रन का मूल्यांकन करना चाहिए।",
    "wf.setup.environmentDescription":
      "सिस्टम चुनें → पर्यावरण। चयनित परिवेश लक्ष्य URL और संदर्भ प्रदान करता है।",
    "wf.setup.missionDescription":
      "वैकल्पिक बंडल विवरण चुनने से पहले उपयोगकर्ता की यात्रा का स्पष्ट भाषा में वर्णन करें।",
    "wf.setup.flowsDescription":
      "वैकल्पिक रूप से मौजूदा फ़्लो को उसी चयनित परिवेश के विरुद्ध बंडल के रूप में चलाएँ।",
    "wf.setup.reportDescription":
      "उन्नत: उन प्रश्नों और साक्ष्यों को समायोजित करें जिनकी सत्यापन स्वामी को समीक्षा करनी चाहिए।",
    "wf.setup.reviewDescription":
      "रनटाइम शुरू होने से पहले रसीद, लापता फ़ील्ड, प्रवाह गणना और साक्ष्य अपेक्षाओं की पुष्टि करें।",
  },
  es: {
    "wf.setup.changeDescription":
      "Nombra la validación, PR, rama, candidato o comprobación manual que debe evaluar esta ejecución.",
    "wf.setup.environmentDescription":
      "Elige Sistema → Entorno. El entorno seleccionado aporta la URL y el contexto.",
    "wf.setup.missionDescription":
      "Describe el recorrido del usuario en lenguaje claro antes de elegir detalles opcionales.",
    "wf.setup.flowsDescription":
      "Opcionalmente ejecuta flujos existentes contra el mismo entorno seleccionado.",
    "wf.setup.reportDescription":
      "Avanzado: ajusta las preguntas y evidencias que debe revisar el responsable.",
    "wf.setup.reviewDescription":
      "Confirma el recibo, campos faltantes, cantidad de flujos y evidencias esperadas antes del runtime.",
  },
  he: {
    "wf.setup.changeDescription":
      "תיאור האימות, ה־PR, הענף, המועמד להפצה או הבדיקה הידנית.",
    "wf.setup.environmentDescription":
      "בחירת מערכת ← סביבה. הסביבה שנבחרה מספקת את כתובת היעד וההקשר.",
    "wf.setup.missionDescription":
      "תארו את מסע המשתמש בשפה פשוטה לפני בחירת פרטים נוספים.",
    "wf.setup.flowsDescription":
      "אפשר להריץ Flows קיימים מול אותה סביבה שנבחרה כחבילה.",
    "wf.setup.reportDescription":
      "מתקדם: התאמת השאלות והראיות שעל בעל האימות לסקור.",
    "wf.setup.reviewDescription":
      "אשרו את הקבלה, השדות החסרים, מספר ה־Flows והראיות הצפויות לפני תחילת ה־runtime.",
  },
});
export type SetupDescriptionTranslationKey =
  keyof typeof SETUP_DESCRIPTION_TRANSLATIONS.en;

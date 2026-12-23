// cspell:disable

export const SYSTEM_ENFORCEMENT_TRANSLATIONS_LOCALES = {
  hi: {
    "ui.system.enforcementTitle": "प्रवर्तन",
    "ui.system.enforcementDescription":
      "हर पुल रिक्वेस्ट को अपने हेड कमिट के लिए FidesLayer रन चाहिए। बंद होने पर, FidesLayer बिना रन के हर पुल रिक्वेस्ट चेक को मंज़ूर कर देता है।",
    "ui.system.enforcementLabel": "पुल रिक्वेस्ट चेक लागू करें",
    "ui.system.enforcementStateOn": "वर्तमान स्थिति: चालू, हर पुल रिक्वेस्ट के लिए।",
    "ui.system.enforcementStateOff":
      "वर्तमान स्थिति: बंद। किसी भी पुल रिक्वेस्ट की जाँच नहीं होती।",
    "ui.system.enforcementSaved": "प्रवर्तन सेटिंग सहेजी गई।",
    "ui.system.enforcementError": "प्रवर्तन सेटिंग सहेजी नहीं जा सकी। फिर कोशिश करें।",
  },
  es: {
    "ui.system.enforcementTitle": "Cumplimiento",
    "ui.system.enforcementDescription":
      "Cada pull request necesita una ejecución de FidesLayer para su commit de cabeza. Si está desactivado, FidesLayer aprueba cada comprobación de pull request sin una ejecución.",
    "ui.system.enforcementLabel": "Exigir las comprobaciones de pull request",
    "ui.system.enforcementStateOn":
      "Estado actual: activado, para todas las pull requests.",
    "ui.system.enforcementStateOff":
      "Estado actual: desactivado. No se comprueba ninguna pull request.",
    "ui.system.enforcementSaved": "Cumplimiento guardado.",
    "ui.system.enforcementError":
      "No se pudo guardar el cumplimiento. Inténtalo de nuevo.",
  },
  he: {
    "ui.system.enforcementTitle": "אכיפה",
    "ui.system.enforcementDescription":
      "כל בקשת משיכה דורשת ריצה של FidesLayer עבור ה-head commit שלה. כשהאכיפה כבויה, FidesLayer מאשר כל בדיקת pull request בלי ריצה.",
    "ui.system.enforcementLabel": "אכוף בדיקות pull request",
    "ui.system.enforcementStateOn": "מצב נוכחי: פעילה, לכל בקשות המשיכה.",
    "ui.system.enforcementStateOff":
      "מצב נוכחי: כבויה. אף בקשת משיכה אינה נבדקת.",
    "ui.system.enforcementSaved": "האכיפה נשמרה.",
    "ui.system.enforcementError": "לא ניתן לשמור את האכיפה. נסו שוב.",
  },
};

// cspell:disable
// Texts for gate states: a refused gate and a status this page does not know.
export const COVERAGE_STATE_EN = {
  "ui.coverage.reasonGateFailed": "The gate failed for this commit.",
  "ui.coverage.reasonGateRejected":
    "A reviewer rejected the run for this commit.",
  "ui.coverage.reasonGateNotCovered": "This commit is not fully covered.",
  "ui.coverage.unknownTitle": "This page does not know the latest status",
  "ui.coverage.unknownBody":
    "The registry sent a status this page does not know yet. Reload the page to get the newest version.",
  "ui.coverage.reload": "Reload page",
};

export const COVERAGE_STATE_LOCALES: Record<string, Record<string, string>> = {
  es: {
    "ui.coverage.reasonGateFailed": "La compuerta falló para este commit.",
    "ui.coverage.reasonGateRejected":
      "Un revisor rechazó el run de este commit.",
    "ui.coverage.reasonGateNotCovered":
      "Este commit no está totalmente cubierto.",
    "ui.coverage.unknownTitle": "Esta página no conoce el estado más reciente",
    "ui.coverage.unknownBody":
      "El registro envió un estado que esta página aún no conoce. Recarga la página para obtener la versión más reciente.",
    "ui.coverage.reload": "Recargar la página",
  },
  he: {
    "ui.coverage.reasonGateFailed": "השער נכשל עבור ה-commit הזה.",
    "ui.coverage.reasonGateRejected": "סוקר דחה את הריצה של ה-commit הזה.",
    "ui.coverage.reasonGateNotCovered": "ה-commit הזה לא מכוסה במלואו.",
    "ui.coverage.unknownTitle": "הדף הזה לא מכיר את הסטטוס העדכני",
    "ui.coverage.unknownBody":
      "ה-registry שלח סטטוס שהדף הזה עדיין לא מכיר. צריך לטעון את הדף מחדש כדי לקבל את הגרסה העדכנית.",
    "ui.coverage.reload": "לטעון את הדף מחדש",
  },
  hi: {
    "ui.coverage.reasonGateFailed": "इस commit के लिए गेट विफल रहा।",
    "ui.coverage.reasonGateRejected":
      "एक समीक्षक ने इस commit का रन अस्वीकार किया।",
    "ui.coverage.reasonGateNotCovered": "यह commit पूरी तरह कवर नहीं है।",
    "ui.coverage.unknownTitle": "यह पेज नवीनतम स्थिति को नहीं पहचानता",
    "ui.coverage.unknownBody":
      "registry ने ऐसी स्थिति भेजी जिसे यह पेज अभी नहीं पहचानता। नया संस्करण पाने के लिए पेज फिर से लोड करें।",
    "ui.coverage.reload": "पेज फिर से लोड करें",
  },
};

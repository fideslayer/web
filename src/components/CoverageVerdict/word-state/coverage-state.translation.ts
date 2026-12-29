// cspell:disable
// Texts for gate states: a refused gate, a status this page does not know, and the read errors.
export const COVERAGE_STATE_EN = {
  "ui.coverage.reasonGateFailed": "The gate failed for this commit.",
  "ui.coverage.reasonGateRejected":
    "A reviewer rejected the run for this commit.",
  "ui.coverage.reasonGateNotCovered": "This commit is not fully covered.",
  "ui.coverage.unknownTitle": "This page does not know the latest status",
  "ui.coverage.unknownBody":
    "The registry sent a status this page does not know yet. Reload the page to get the newest version.",
  "ui.coverage.reload": "Reload page",
  "ui.coverage.errorForbiddenTitle": "You cannot see this verdict",
  "ui.coverage.errorForbiddenBody":
    "Ask the owner of this system for access, then try again.",
  "ui.coverage.accessRefused": "The registry refused access.",
  "ui.coverage.errorServerTitle": "The registry could not answer",
  "ui.coverage.gateForbiddenTitle": "This System cannot be opened",
  "ui.coverage.gateForbiddenBody":
    "It was removed, or your account cannot open it. Ask the owner of this system for access, or go to the home page to find your other Systems and runs.",
  "ui.coverage.gateForbiddenCheer": "Nothing is lost on your side.",
  "ui.coverage.gateForbiddenAction": "Go to the home page",
  "ui.coverage.errorNetworkTitle": "We could not reach the registry",
  "ui.coverage.errorNetworkBody": "Check your connection, then try again.",
  "ui.coverage.startFailedTitle": "Starting the missing runs failed",
  "ui.coverage.detailsFailedTitle": "The run details could not be loaded",
  "ui.coverage.refreshFailedTitle":
    "The run details could not be refreshed. They may be old.",
  "ui.coverage.errorNotFoundTitle":
    "The registry does not know this run or commit",
  "ui.coverage.errorNotFoundBody": "Check the link, then try again.",
  "ui.coverage.errorStatusBody":
    "The registry answered with status {status}. Try again in a moment.",
  "ui.coverage.answerUnreadable": "The answer could not be read.",
  "ui.coverage.accessMissing": "The page did not get access to the registry.",
  "ui.coverage.errorCheer": "Nothing is lost. We only need a second try.",
};

export const COVERAGE_STATE_LOCALES: Record<string, Record<string, string>> = {
  es: {
    "ui.coverage.reasonGateFailed": "La puerta falló para este commit.",
    "ui.coverage.reasonGateRejected":
      "Un revisor rechazó el run de este commit.",
    "ui.coverage.reasonGateNotCovered":
      "Este commit no está totalmente cubierto.",
    "ui.coverage.unknownTitle": "Esta página no conoce el estado más reciente",
    "ui.coverage.unknownBody":
      "El registro envió un estado que esta página aún no conoce. Recarga la página para obtener la versión más reciente.",
    "ui.coverage.reload": "Recargar la página",
    "ui.coverage.errorForbiddenTitle": "No puedes ver este veredicto",
    "ui.coverage.errorForbiddenBody":
      "Pide acceso al propietario de este sistema y vuelve a intentarlo.",
    "ui.coverage.accessRefused": "El registro rechazó el acceso.",
    "ui.coverage.errorServerTitle": "El registro no pudo responder",
    "ui.coverage.gateForbiddenTitle": "Este sistema no se puede abrir",
    "ui.coverage.gateForbiddenBody":
      "Se eliminó, o tu cuenta no puede abrirlo. Pide acceso al propietario de este sistema, o ve a la página de inicio para encontrar tus otros sistemas y ejecuciones.",
    "ui.coverage.gateForbiddenCheer": "De tu lado no se pierde nada.",
    "ui.coverage.gateForbiddenAction": "Ir a la página de inicio",
    "ui.coverage.errorNetworkTitle": "No pudimos conectar con el registro",
    "ui.coverage.errorNetworkBody": "Revisa tu conexión y vuelve a intentarlo.",
    "ui.coverage.startFailedTitle":
      "No se pudieron iniciar los runs que faltan",
    "ui.coverage.detailsFailedTitle":
      "No se pudieron cargar los detalles del run",
    "ui.coverage.refreshFailedTitle":
      "No se pudieron actualizar los detalles del run. Pueden ser antiguos.",
    "ui.coverage.errorNotFoundTitle":
      "El registro no conoce este run ni este commit",
    "ui.coverage.errorNotFoundBody": "Revisa el enlace y vuelve a intentarlo.",
    "ui.coverage.errorStatusBody":
      "El registro respondió con el estado {status}. Inténtalo de nuevo en un momento.",
    "ui.coverage.answerUnreadable": "No se pudo leer la respuesta.",
    "ui.coverage.accessMissing": "La página no obtuvo acceso al registro.",
    "ui.coverage.errorCheer":
      "No se perdió nada. Solo necesitamos un segundo intento.",
  },
  he: {
    "ui.coverage.reasonGateFailed": "השער נכשל עבור ה-commit הזה.",
    "ui.coverage.reasonGateRejected": "סוקר דחה את הריצה של ה-commit הזה.",
    "ui.coverage.reasonGateNotCovered": "ה-commit הזה לא מכוסה במלואו.",
    "ui.coverage.unknownTitle": "הדף הזה לא מכיר את הסטטוס העדכני",
    "ui.coverage.unknownBody":
      "ה-registry שלח סטטוס שהדף הזה עדיין לא מכיר. צריך לטעון את הדף מחדש כדי לקבל את הגרסה העדכנית.",
    "ui.coverage.reload": "לטעון את הדף מחדש",
    "ui.coverage.errorForbiddenTitle": "אין לך הרשאה לראות את פסק הדין הזה",
    "ui.coverage.errorForbiddenBody": "בקש גישה מבעל המערכת הזו, ואז נסה שוב.",
    "ui.coverage.accessRefused": "ה-registry סירב לגישה.",
    "ui.coverage.errorServerTitle": "ה-registry לא הצליח לענות",
    "ui.coverage.gateForbiddenTitle": "לא ניתן לפתוח את המערכת הזו",
    "ui.coverage.gateForbiddenBody":
      "היא הוסרה, או שהחשבון שלך לא יכול לפתוח אותה. בקש גישה מבעל המערכת הזו, או עבור לדף הבית כדי למצוא את המערכות וההרצות האחרות שלך.",
    "ui.coverage.gateForbiddenCheer": "מצדך לא אבד שום דבר.",
    "ui.coverage.gateForbiddenAction": "מעבר לדף הבית",
    "ui.coverage.errorNetworkTitle": "לא הצלחנו להתחבר ל-registry",
    "ui.coverage.errorNetworkBody": "בדוק את החיבור, ואז נסה שוב.",
    "ui.coverage.startFailedTitle": "הפעלת הריצות החסרות נכשלה",
    "ui.coverage.detailsFailedTitle": "לא הצלחנו לטעון את פרטי הריצה",
    "ui.coverage.refreshFailedTitle":
      "לא הצלחנו לרענן את פרטי הריצה. ייתכן שהם ישנים.",
    "ui.coverage.errorNotFoundTitle":
      "ה-registry לא מכיר את הריצה או ה-commit הזה",
    "ui.coverage.errorNotFoundBody": "בדוק את הקישור, ואז נסה שוב.",
    "ui.coverage.errorStatusBody":
      "ה-registry ענה עם סטטוס {status}. אפשר לנסות שוב בעוד רגע.",
    "ui.coverage.answerUnreadable": "לא ניתן היה לקרוא את התשובה.",
    "ui.coverage.accessMissing": "הדף לא קיבל גישה ל-registry.",
    "ui.coverage.errorCheer": "שום דבר לא אבד. אנחנו רק צריכים ניסיון שני.",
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
    "ui.coverage.errorForbiddenTitle": "आप यह निर्णय नहीं देख सकते",
    "ui.coverage.errorForbiddenBody":
      "इस सिस्टम के मालिक से पहुँच माँगें, फिर फिर से कोशिश करें।",
    "ui.coverage.accessRefused": "registry ने पहुँच से इनकार किया।",
    "ui.coverage.errorServerTitle": "registry जवाब नहीं दे सका",
    "ui.coverage.gateForbiddenTitle": "इस सिस्टम को नहीं खोला जा सकता",
    "ui.coverage.gateForbiddenBody":
      "यह हटा दिया गया है, या आपका खाता इसे नहीं खोल सकता। इस सिस्टम के मालिक से पहुँच माँगें, या अपने दूसरे सिस्टम और रन खोजने के लिए होम पेज पर जाएं।",
    "ui.coverage.gateForbiddenCheer": "आपकी ओर से कुछ भी नहीं खोया है।",
    "ui.coverage.gateForbiddenAction": "होम पेज पर जाएं",
    "ui.coverage.errorNetworkTitle": "हम registry तक नहीं पहुँच सके",
    "ui.coverage.errorNetworkBody": "अपना कनेक्शन जाँचें, फिर फिर से कोशिश करें।",
    "ui.coverage.startFailedTitle": "गायब रन शुरू करना विफल रहा",
    "ui.coverage.detailsFailedTitle": "run का विवरण लोड नहीं हो सका",
    "ui.coverage.refreshFailedTitle":
      "run का विवरण रीफ़्रेश नहीं हो सका। यह पुराना हो सकता है।",
    "ui.coverage.errorNotFoundTitle": "registry इस run या commit को नहीं जानता",
    "ui.coverage.errorNotFoundBody": "लिंक जाँचें, फिर फिर से कोशिश करें।",
    "ui.coverage.errorStatusBody":
      "registry ने स्थिति {status} के साथ जवाब दिया। थोड़ी देर में फिर कोशिश करें।",
    "ui.coverage.answerUnreadable": "जवाब पढ़ा नहीं जा सका।",
    "ui.coverage.accessMissing": "यह पेज registry तक पहुँच नहीं पा सका।",
    "ui.coverage.errorCheer": "कुछ भी खोया नहीं है। हमें बस एक और कोशिश चाहिए।",
  },
};

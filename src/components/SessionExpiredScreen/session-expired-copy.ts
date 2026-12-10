import type { Locale } from "../../i18n/translation";

// Copy for the session-expired screen. It lives in the lazy-loaded screen module,
// so these strings stay out of the shared bundle.
// ponytail: idle_days stays generic: the design placeholder has no value yet.
export const SESSION_EXPIRED_COPY: Record<
  Locale,
  {
    action: string;
    afterSignIn: string;
    detail: string;
    differentAccount: string;
    masthead: string;
    section: string;
    title: string;
    whyParagraphs: string[];
    whyTrigger: string;
  }
> = {
  en: {
    afterSignIn: "After sign-in",
    action: "Sign in again",
    detail:
      "For your security, FidesLayer signs you out after a period without activity. Your runs and approvals are safe.",
    differentAccount: "Use a different account",
    masthead: "Sign in",
    section: "Signed out",
    title: "You were signed out",
    whyParagraphs: [
      "A FidesLayer session can approve releases and see test evidence. A short session limits the damage if a device is lost or shared.",
      "FidesLayer signs you out after a period without activity, and after 30 days in total.",
      "Signing in again takes one email link or code.",
    ],
    whyTrigger: "Why do sessions expire?",
  },
  es: {
    afterSignIn: "Después de iniciar sesión",
    action: "Inicia sesión de nuevo",
    detail:
      "Por tu seguridad, FidesLayer cierra la sesión tras un periodo sin actividad. Tus ejecuciones y aprobaciones están a salvo.",
    differentAccount: "Usar otra cuenta",
    masthead: "Iniciar sesión",
    section: "Sesión cerrada",
    title: "Se cerró tu sesión",
    whyParagraphs: [
      "Una sesión de FidesLayer puede aprobar lanzamientos y ver las pruebas. Una sesión corta limita el daño si un dispositivo se pierde o se comparte.",
      "FidesLayer cierra la sesión tras un periodo sin actividad, y tras 30 días en total.",
      "Volver a iniciar sesión requiere un solo enlace o código por correo.",
    ],
    whyTrigger: "¿Por qué caducan las sesiones?",
  },
  hi: {
    afterSignIn: "साइन इन के बाद",
    action: "फिर से साइन इन करें",
    detail:
      "सुरक्षा के लिए, निष्क्रियता की एक अवधि के बाद FidesLayer आपको साइन आउट कर देता है। आपके रन और अनुमोदन सुरक्षित हैं।",
    differentAccount: "किसी दूसरे खाते का उपयोग करें",
    masthead: "साइन इन",
    section: "सत्र समाप्त",
    title: "आपको साइन आउट कर दिया गया है",
    whyParagraphs: [
      "FidesLayer सत्र से रिलीज़ को मंज़ूरी दी जा सकती है और परीक्षण के प्रमाण देखे जा सकते हैं। छोटा सत्र तब नुकसान सीमित करता है जब कोई डिवाइस खो जाए या साझा हो।",
      "निष्क्रियता की एक अवधि के बाद, और कुल 30 दिनों के बाद, FidesLayer आपको साइन आउट कर देता है।",
      "फिर से साइन इन करने में एक ईमेल लिंक या कोड लगता है।",
    ],
    whyTrigger: "सत्र क्यों समाप्त होते हैं?",
  },
  he: {
    afterSignIn: "אחרי הכניסה",
    action: "כניסה מחדש",
    detail:
      "לשם אבטחה, FidesLayer מנתק את הכניסה לאחר תקופה ללא פעילות. ההרצות והאישורים שלך שמורים.",
    differentAccount: "שימוש בחשבון אחר",
    masthead: "כניסה",
    section: "מנותק",
    title: "הכניסה לחשבון הסתיימה",
    whyParagraphs: [
      "הפעלה של FidesLayer יכולה לאשר שחרורים ולראות ראיות בדיקה. הפעלה קצרה מגבילה את הנזק אם מכשיר אובד או משותף.",
      "FidesLayer מנתק את הכניסה לאחר תקופה ללא פעילות, ואחרי 30 יום בסך הכול.",
      "כניסה מחדש דורשת קישור או קוד אחד במייל.",
    ],
    whyTrigger: "למה הפעלות פגות?",
  },
};

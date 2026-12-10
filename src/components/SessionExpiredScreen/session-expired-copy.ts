import type { Locale } from "../../i18n/translation";

// Copy for the session-expired screen. It lives in the lazy-loaded screen module,
// so these strings stay out of the shared bundle.
export const SESSION_EXPIRED_COPY: Record<
  Locale,
  {
    action: string;
    detail: string;
    differentAccount: string;
    masthead: string;
    section: string;
    title: string;
    whyDetail: string;
    whyTrigger: string;
  }
> = {
  en: {
    action: "Sign in again",
    detail:
      "For your security, FidesLayer signs you out after a period without activity. Your runs and approvals are safe.",
    differentAccount: "Use a different account",
    masthead: "Sign in",
    section: "Signed out",
    title: "You were signed out",
    whyDetail:
      "Sessions end after a period without activity, or when your sign-in is no longer valid.",
    whyTrigger: "Why do sessions expire?",
  },
  es: {
    action: "Inicia sesión de nuevo",
    detail:
      "Por tu seguridad, FidesLayer cierra la sesión tras un periodo sin actividad. Tus ejecuciones y aprobaciones están a salvo.",
    differentAccount: "Usar otra cuenta",
    masthead: "Iniciar sesión",
    section: "Sesión cerrada",
    title: "Se cerró tu sesión",
    whyDetail:
      "Las sesiones terminan tras un periodo sin actividad o cuando el inicio de sesión ya no es válido.",
    whyTrigger: "¿Por qué caducan las sesiones?",
  },
  hi: {
    action: "फिर से साइन इन करें",
    detail:
      "सुरक्षा के लिए, निष्क्रियता की एक अवधि के बाद FidesLayer आपको साइन आउट कर देता है। आपके रन और अनुमोदन सुरक्षित हैं।",
    differentAccount: "किसी दूसरे खाते का उपयोग करें",
    masthead: "साइन इन",
    section: "सत्र समाप्त",
    title: "आपको साइन आउट कर दिया गया है",
    whyDetail:
      "निष्क्रियता की अवधि के बाद, या जब आपका साइन-इन मान्य नहीं रहता, तब सत्र समाप्त हो जाते हैं।",
    whyTrigger: "सत्र क्यों समाप्त होते हैं?",
  },
  he: {
    action: "כניסה מחדש",
    detail:
      "לשם אבטחה, FidesLayer מנתק את הכניסה לאחר תקופה ללא פעילות. ההרצות והאישורים שלך שמורים.",
    differentAccount: "שימוש בחשבון אחר",
    masthead: "כניסה",
    section: "מנותק",
    title: "הכניסה לחשבון הסתיימה",
    whyDetail:
      "הפעלות מסתיימות לאחר תקופה ללא פעילות, או כאשר הכניסה כבר אינה תקפה.",
    whyTrigger: "למה הפעלות פגות?",
  },
};

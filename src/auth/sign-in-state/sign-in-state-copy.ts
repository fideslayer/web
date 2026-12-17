import type { Locale } from "../../i18n";

// Figma D7 copy: state A (first visit) and state B (welcome back). Like the other sign-in
// copy, it lives beside the lazy sign-in view, not in the shared translation table.
type SignInStateText = { title: string; detail: string; hint: string };

export type SignInStateCopy = {
  lastUsed: string;
  // Shown in the empty email field.
  placeholder: string;
  "first-visit": SignInStateText;
  "welcome-back": SignInStateText;
};

export const SIGN_IN_STATE_COPY: Record<Locale, SignInStateCopy> = {
  en: {
    lastUsed: "Last used",
    placeholder: "you@company.com",
    "first-visit": {
      title: "Welcome to FidesLayer",
      detail:
        "New here? Enter your email. We create your account the first time.",
      hint: "Use your work email. We send a link or a code. No password.",
    },
    "welcome-back": {
      title: "Welcome back",
      detail: "Sign in again with the email you used last time.",
      hint: "Not you? Clear the field and use another email.",
    },
  },
  es: {
    lastUsed: "Último uso",
    placeholder: "you@company.com",
    "first-visit": {
      title: "Bienvenido a FidesLayer",
      detail:
        "¿Nuevo aquí? Escribe tu correo. Creamos tu cuenta la primera vez.",
      hint: "Usa tu correo de trabajo. Te enviamos un enlace o un código. Sin contraseña.",
    },
    "welcome-back": {
      title: "Bienvenido de nuevo",
      detail: "Inicia sesión otra vez con el correo que usaste la última vez.",
      hint: "¿No eres tú? Borra el campo y usa otro correo.",
    },
  },
  he: {
    lastUsed: "בשימוש לאחרונה",
    placeholder: "you@company.com",
    "first-visit": {
      title: "ברוכים הבאים ל־FidesLayer",
      detail:
        "חדש/ה כאן? יש להזין את כתובת האימייל שלך. נפתח עבורך חשבון בפעם הראשונה.",
      hint: "יש להשתמש באימייל של העבודה. נשלח קישור או קוד. ללא סיסמה.",
    },
    "welcome-back": {
      title: "שמחים לראותך שוב",
      detail: "יש להתחבר שוב עם האימייל שבו השתמשת בפעם האחרונה.",
      hint: "לא אתה/את? יש לנקות את השדה ולהשתמש בכתובת אחרת.",
    },
  },
  hi: {
    lastUsed: "पिछली बार इस्तेमाल किया",
    placeholder: "you@company.com",
    "first-visit": {
      title: "FidesLayer में स्वागत है",
      detail: "यहाँ नए हैं? अपना ईमेल डालें। पहली बार हम आपका खाता बनाते हैं।",
      hint: "अपना वर्क ईमेल इस्तेमाल करें। हम लिंक या कोड भेजते हैं। कोई पासवर्ड नहीं।",
    },
    "welcome-back": {
      title: "फिर से स्वागत है",
      detail: "पिछली बार इस्तेमाल किए गए ईमेल से फिर से साइन इन करें।",
      hint: "आप नहीं हैं? फ़ील्ड खाली करें और कोई और ईमेल इस्तेमाल करें।",
    },
  },
};

import { useTranslation } from "../../i18n";
import type { Locale } from "../../i18n/translation";

export type EmailCodeCopy = typeof EN;

const EN = {
  step: "Code",
  title: "Check your email",
  detail: "Enter the six-digit code we sent to continue.",
  label: "Verification code",
  digitLabel: "Digit {index} of six",
  sentTo: "Code sent to {email}",
  spamHint: "It may take a few seconds to arrive. Check your spam folder too.",
  checking: "Checking your code…",
  sentAgain: "New code sent to {email}.",
  wrong: "That code is not valid. Check it and try again.",
  expired: "This code expired. Send a new code.",
  tooMany: "Too many tries. Wait a few minutes or use a different email.",
  genericError: "We could not check your code. Try again.",
  resend: "Resend code",
  resendIn: "Resend in {seconds} s",
  sendNew: "Send a new code",
  differentEmail: "Use a different email",
};

const ES: EmailCodeCopy = {
  step: "Código",
  title: "Revisa tu correo",
  detail: "Introduce el código de seis dígitos que enviamos para continuar.",
  label: "Código de verificación",
  digitLabel: "Dígito {index} de seis",
  sentTo: "Código enviado a {email}",
  spamHint:
    "Puede tardar unos segundos en llegar. Revisa también la carpeta de spam.",
  checking: "Comprobando tu código…",
  sentAgain: "Nuevo código enviado a {email}.",
  wrong: "Ese código no es válido. Revísalo e inténtalo de nuevo.",
  expired: "Este código caducó. Envía uno nuevo.",
  tooMany: "Demasiados intentos. Espera unos minutos o usa otro correo.",
  genericError: "No pudimos comprobar tu código. Inténtalo de nuevo.",
  resend: "Reenviar código",
  resendIn: "Reenviar en {seconds} s",
  sendNew: "Enviar un código nuevo",
  differentEmail: "Usar otro correo electrónico",
};

const HE: EmailCodeCopy = {
  step: "קוד",
  title: "יש לבדוק את האימייל",
  detail: "יש להזין את הקוד בן שש הספרות שנשלח כדי להמשיך.",
  label: "קוד אימות",
  digitLabel: "ספרה {index} מתוך שש",
  sentTo: "הקוד נשלח אל {email}",
  spamHint: "הקוד עשוי להגיע תוך כמה שניות. יש לבדוק גם בתיקיית הספאם.",
  checking: "בודק את הקוד…",
  sentAgain: "נשלח קוד חדש אל {email}.",
  wrong: "הקוד אינו תקין. יש לבדוק ולנסות שוב.",
  expired: "הקוד פג תוקף. יש לשלוח קוד חדש.",
  tooMany:
    "יותר מדי ניסיונות. יש להמתין כמה דקות או להשתמש בכתובת אימייל אחרת.",
  genericError: "לא הצלחנו לבדוק את הקוד. יש לנסות שוב.",
  resend: "שליחת קוד מחדש",
  resendIn: "שליחה מחדש בעוד {seconds} שניות",
  sendNew: "שליחת קוד חדש",
  differentEmail: "שימוש בכתובת אימייל אחרת",
};

const HI: EmailCodeCopy = {
  step: "कोड",
  title: "अपना ईमेल जांचें",
  detail: "जारी रखने के लिए हमारे द्वारा भेजा गया छह अंकों का कोड दर्ज करें।",
  label: "सत्यापन कोड",
  digitLabel: "छह में से अंक {index}",
  sentTo: "कोड भेजा गया {email} पर",
  spamHint: "इसे आने में कुछ सेकंड लग सकते हैं. अपना स्पैम फ़ोल्डर भी जांचें.",
  checking: "आपका कोड जांचा जा रहा है…",
  sentAgain: "{email} पर नया कोड भेजा गया।",
  wrong: "यह कोड मान्य नहीं है। जांचें और फिर से प्रयास करें।",
  expired: "यह कोड समाप्त हो गया है। नया कोड भेजें।",
  tooMany: "बहुत अधिक प्रयास। कुछ मिनट प्रतीक्षा करें या कोई दूसरा ईमेल उपयोग करें।",
  genericError: "हम आपका कोड जांच नहीं सके। फिर से प्रयास करें।",
  resend: "पुन: कोड भेजे",
  resendIn: "{seconds} सेकंड में पुन: भेजें",
  sendNew: "नया कोड भेजें",
  differentEmail: "किसी भिन्न ईमेल का उपयोग करें",
};

const COPY_EMAIL_CODE: Record<Locale, EmailCodeCopy> = {
  en: EN,
  es: ES,
  he: HE,
  hi: HI,
};

/** Copy for the signed-in user's locale. Only the EmailCodeEntry files import this module. */
export function useEmailCodeCopy(): EmailCodeCopy {
  const { locale } = useTranslation();
  return COPY_EMAIL_CODE[locale];
}

/** Fills {name} placeholders in a copy template. Unknown names stay as written. */
export function fill(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    String(values[name] ?? match),
  );
}

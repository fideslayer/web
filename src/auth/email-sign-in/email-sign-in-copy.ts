import type { Locale } from "../../i18n";

// Copy for the email sign-in screens. Lives outside the shared translation table so it
// loads only with the lazy sign-in view. "{email}" is filled by fillEmail.
export type EmailSignInCopy = {
  section: string;
  sendingDetail: string;
  code: string;
  send: string;
  codeHint: string;
  linkHint: string;
  sendingButton: string;
  sendAgain: string;
  sending: string;
  sendError: string;
  codeError: string;
  sentTo: string;
  checkInboxStep: string;
  checkInboxTitle: string;
  checkInboxDetail: string;
  spam: string;
  openInbox: string;
  otherInboxes: string;
  differentEmail: string;
  emailPlaceholder: string;
};

export const EMAIL_SIGN_IN_COPY: Record<Locale, EmailSignInCopy> = {
  en: {
    section: "Sign in",
    sendingDetail: "We send a sign-in link to your email. No password.",
    code: "Email me a code",
    send: "Email me a link",
    codeHint: "Type a 6-digit code here.",
    linkHint: "Opens a link in your inbox.",
    sendingButton: "Sending...",
    sendAgain: "Send sign-in link",
    sending: "Sending link to {email}",
    sendError: "We could not send the link. Check the address and try again.",
    codeError: "We could not send the code. Try again.",
    sentTo: "Link sent to {email}",
    checkInboxStep: "Check inbox",
    checkInboxTitle: "Check your email",
    checkInboxDetail:
      "We sent a sign-in link to {email}. It may take a few seconds to arrive.",
    spam: "Check your spam folder too.",
    openInbox: "Open inbox",
    otherInboxes: "Other inboxes",
    differentEmail: "Use a different email",
    emailPlaceholder: "name@company.com",
  },
  es: {
    section: "Iniciar sesión",
    sendingDetail:
      "Enviamos un enlace de inicio de sesión a tu correo. Sin contraseña.",
    code: "Enviarme un código",
    send: "Enviarme un enlace",
    codeHint: "Escribe aquí un código de 6 dígitos.",
    linkHint: "Abre un enlace en tu bandeja.",
    sendingButton: "Enviando...",
    sendAgain: "Enviar enlace de inicio de sesión",
    sending: "Enviando enlace a {email}",
    sendError:
      "No pudimos enviar el enlace. Revisa la dirección e inténtalo de nuevo.",
    codeError: "No pudimos enviar el código. Inténtalo de nuevo.",
    sentTo: "Enlace enviado a {email}",
    checkInboxStep: "Revisar bandeja",
    checkInboxTitle: "Revisa tu correo",
    checkInboxDetail:
      "Enviamos un enlace de inicio de sesión a {email}. Puede tardar unos segundos en llegar.",
    spam: "Revisa también la carpeta de spam.",
    openInbox: "Abrir bandeja",
    otherInboxes: "Otras bandejas",
    differentEmail: "Usar otro correo",
    emailPlaceholder: "name@company.com",
  },
  he: {
    section: "כניסה",
    sendingDetail: "אנחנו שולחים קישור כניסה לאימייל שלך. ללא סיסמה.",
    code: "שליחת קוד באימייל",
    send: "שליחת קישור באימייל",
    codeHint: "מקלידים כאן קוד בן 6 ספרות.",
    linkHint: "פותח קישור בתיבת הדואר שלך.",
    sendingButton: "שולח...",
    sendAgain: "שליחת קישור כניסה",
    sending: "שולח קישור אל {email}",
    sendError: "לא הצלחנו לשלוח את הקישור. יש לבדוק את הכתובת ולנסות שוב.",
    codeError: "לא הצלחנו לשלוח את הקוד. יש לנסות שוב.",
    sentTo: "הקישור נשלח אל {email}",
    checkInboxStep: "בדיקת תיבת הדואר",
    checkInboxTitle: "יש לבדוק את האימייל",
    checkInboxDetail:
      "שלחנו קישור כניסה אל {email}. ייתכן שייקח כמה שניות עד שיגיע.",
    spam: "יש לבדוק גם בתיקיית הספאם.",
    openInbox: "פתיחת תיבת הדואר",
    otherInboxes: "תיבות דואר אחרות",
    differentEmail: "שימוש בכתובת אחרת",
    emailPlaceholder: "name@company.com",
  },
  hi: {
    section: "साइन इन",
    sendingDetail: "हम आपके ईमेल पर साइन-इन लिंक भेज रहे हैं। कोई पासवर्ड नहीं।",
    code: "मुझे कोड ईमेल करें",
    send: "मुझे लिंक ईमेल करें",
    codeHint: "यहाँ 6 अंकों का कोड लिखें।",
    linkHint: "आपके इनबॉक्स में एक लिंक खोलता है।",
    sendingButton: "भेजा जा रहा है...",
    sendAgain: "साइन-इन लिंक भेजें",
    sending: "{email} को लिंक भेजा जा रहा है",
    sendError: "हम लिंक नहीं भेज सके। पता जाँचें और फिर से प्रयास करें।",
    codeError: "हम कोड नहीं भेज सके। फिर से प्रयास करें।",
    sentTo: "{email} को लिंक भेजा गया",
    checkInboxStep: "इनबॉक्स जाँचें",
    checkInboxTitle: "अपना ईमेल जाँचें",
    checkInboxDetail:
      "हमने {email} पर साइन-इन लिंक भेजा है। इसे पहुँचने में कुछ सेकंड लग सकते हैं।",
    spam: "अपना स्पैम फ़ोल्डर भी जाँचें।",
    openInbox: "इनबॉक्स खोलें",
    otherInboxes: "अन्य इनबॉक्स",
    differentEmail: "किसी और ईमेल का उपयोग करें",
    emailPlaceholder: "name@company.com",
  },
};

export function fillEmail(template: string, email: string) {
  return template.replaceAll("{email}", email);
}

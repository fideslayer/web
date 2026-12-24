import type { Locale } from "../../i18n";

// Copy for the email sign-in screens. Lives outside the shared translation table so it
// loads only with the lazy sign-in view. "{email}" is filled by fillEmail.
export type EmailSignInCopy = {
  section: string;
  sendingDetail: string;
  code: string;
  send: string;
  sendingButton: string;
  sendAgain: string;
  sending: string;
  sendError: string;
  codeError: string;
  sentTo: string;
  checkInboxStep: string;
  checkInboxTitle: string;
  stepSent: string;
  stepClick: string;
  stepSignedIn: string;
  stepDone: string;
  checkInboxDetail: string;
  spam: string;
  openInbox: string;
  openInboxHint: string;
  differentEmail: string;
  emailPlaceholder: string;
};

export const EMAIL_SIGN_IN_COPY: Record<Locale, EmailSignInCopy> = {
  en: {
    section: "Sign in",
    sendingDetail: "We send a sign-in link to your email. No password.",
    code: "Email me a code",
    send: "Email me a link",
    sendingButton: "Sending...",
    sendAgain: "Send sign-in link",
    sending: "Sending link to {email}",
    sendError: "We could not send the link. Check the address and try again.",
    codeError: "We could not send the code. Try again.",
    sentTo: "Link sent to {email}",
    checkInboxStep: "Check inbox",
    checkInboxTitle: "Almost signed in",
    stepSent: "Link sent",
    stepClick: "Click the link in your email",
    stepSignedIn: "Signed in",
    stepDone: "Done",
    checkInboxDetail: "Click the link we sent to {email}",
    spam: "It may take a few seconds to arrive. Check your spam folder too.",
    openInbox: "Open inbox",
    openInboxHint:
      "If nothing opens, open your mail app and look for our email.",
    differentEmail: "Use a different email",
    emailPlaceholder: "name@company.com",
  },
  es: {
    section: "Iniciar sesión",
    sendingDetail:
      "Enviamos un enlace de inicio de sesión a tu correo. Sin contraseña.",
    code: "Enviarme un código",
    send: "Enviarme un enlace",
    sendingButton: "Enviando...",
    sendAgain: "Enviar enlace de inicio de sesión",
    sending: "Enviando enlace a {email}",
    sendError:
      "No pudimos enviar el enlace. Revisa la dirección e inténtalo de nuevo.",
    codeError: "No pudimos enviar el código. Inténtalo de nuevo.",
    sentTo: "Enlace enviado a {email}",
    checkInboxStep: "Revisar bandeja",
    checkInboxTitle: "Ya casi estás dentro",
    stepSent: "Enlace enviado",
    stepClick: "Haz clic en el enlace del correo",
    stepSignedIn: "Sesión iniciada",
    stepDone: "Completado",
    checkInboxDetail: "Haz clic en el enlace que enviamos a {email}",
    spam: "Puede tardar unos segundos en llegar. Revisa también la carpeta de spam.",
    openInbox: "Abrir bandeja",
    openInboxHint:
      "Si no se abre nada, abre tu aplicación de correo y busca nuestro mensaje.",
    differentEmail: "Usar otro correo",
    emailPlaceholder: "name@company.com",
  },
  he: {
    section: "כניסה",
    sendingDetail: "אנחנו שולחים קישור כניסה לאימייל שלך. ללא סיסמה.",
    code: "שליחת קוד באימייל",
    send: "שליחת קישור באימייל",
    sendingButton: "שולח...",
    sendAgain: "שליחת קישור כניסה",
    sending: "שולח קישור אל {email}",
    sendError: "לא הצלחנו לשלוח את הקישור. יש לבדוק את הכתובת ולנסות שוב.",
    codeError: "לא הצלחנו לשלוח את הקוד. יש לנסות שוב.",
    sentTo: "הקישור נשלח אל {email}",
    checkInboxStep: "בדיקת תיבת הדואר",
    checkInboxTitle: "כמעט בפנים",
    stepSent: "הקישור נשלח",
    stepClick: "יש ללחוץ על הקישור באימייל",
    stepSignedIn: "מחוברים",
    stepDone: "הושלם",
    checkInboxDetail: "יש ללחוץ על הקישור ששלחנו אל {email}",
    spam: "ייתכן שייקח כמה שניות עד שיגיע. יש לבדוק גם בתיקיית הספאם.",
    openInbox: "פתיחת תיבת הדואר",
    openInboxHint:
      "אם שום דבר לא נפתח, יש לפתוח את אפליקציית הדואר ולחפש את ההודעה שלנו.",
    differentEmail: "שימוש בכתובת אחרת",
    emailPlaceholder: "name@company.com",
  },
  hi: {
    section: "साइन इन",
    sendingDetail: "हम आपके ईमेल पर साइन-इन लिंक भेज रहे हैं। कोई पासवर्ड नहीं।",
    code: "मुझे कोड ईमेल करें",
    send: "मुझे लिंक ईमेल करें",
    sendingButton: "भेजा जा रहा है...",
    sendAgain: "साइन-इन लिंक भेजें",
    sending: "{email} को लिंक भेजा जा रहा है",
    sendError: "हम लिंक नहीं भेज सके। पता जाँचें और फिर से प्रयास करें।",
    codeError: "हम कोड नहीं भेज सके। फिर से प्रयास करें।",
    sentTo: "{email} को लिंक भेजा गया",
    checkInboxStep: "इनबॉक्स जाँचें",
    checkInboxTitle: "साइन इन लगभग पूरा",
    stepSent: "लिंक भेजा गया",
    stepClick: "अपने ईमेल में लिंक पर क्लिक करें",
    stepSignedIn: "साइन इन पूरा",
    stepDone: "पूरा हुआ",
    checkInboxDetail: "{email} पर भेजे गए लिंक पर क्लिक करें",
    spam: "इसे पहुँचने में कुछ सेकंड लग सकते हैं। अपना स्पैम फ़ोल्डर भी जाँचें।",
    openInbox: "इनबॉक्स खोलें",
    openInboxHint: "अगर कुछ नहीं खुलता, तो अपना मेल ऐप खोलें और हमारा ईमेल देखें।",
    differentEmail: "किसी और ईमेल का उपयोग करें",
    emailPlaceholder: "name@company.com",
  },
};

export function fillEmail(template: string, email: string) {
  return template.replaceAll("{email}", email);
}

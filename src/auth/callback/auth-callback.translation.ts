export const AUTH_CALLBACK_TRANSLATIONS = {
  en: {
    "app.auth.error.body":
      "We could not verify your sign-in. Sign out, then try again.",
    "app.auth.error.section": "Error",
    "app.auth.error.status":
      "The sign-in did not complete at the identity provider.",
    "app.auth.callback.detail":
      "We’re securely confirming your session and will take you to your workspace automatically.",
    "app.auth.callback.privacy":
      "Your verification code and sign-in details are never shown on this page.",
    "app.auth.callback.step.establishSession": "Establishing secure session",
    "app.auth.callback.step.openWorkspace": "Opening your workspace",
    "app.auth.callback.step.verifyIdentity": "Confirming your identity",
    "app.auth.callback.title": "Finishing your sign-in",
    "app.auth.checkingSession.progress": "Sign-in progress",
    "app.auth.checkingSession.session": "Session",
    "app.auth.checkingSession.signIn": "Sign in",
    "app.brand.name": "FidesLayer",
    "app.auth.magicLink.openInbox": "Open your inbox",
    "app.auth.magicLink.send": "Email me a sign-in link",
    "app.auth.magicLink.sent":
      "Check your email. Open the sign-in link in this browser to continue.",
  },
  es: {
    "app.auth.error.body":
      "No pudimos verificar tu inicio de sesión. Cierra la sesión y vuelve a intentarlo.",
    "app.auth.error.section": "Error",
    "app.auth.error.status":
      "El inicio de sesión no se completó en el proveedor de identidad.",
    "app.auth.callback.detail":
      "Estamos confirmando tu sesión de forma segura y te llevaremos a tu espacio de trabajo automáticamente.",
    "app.auth.callback.privacy":
      "Tu código de verificación y los datos de inicio de sesión nunca se muestran en esta página.",
    "app.auth.callback.step.establishSession":
      "Estableciendo una sesión segura",
    "app.auth.callback.step.openWorkspace": "Abriendo tu espacio de trabajo",
    "app.auth.callback.step.verifyIdentity": "Confirmando tu identidad",
    "app.auth.callback.title": "Finalizando tu inicio de sesión",
    "app.auth.checkingSession.progress": "Progreso de inicio de sesión",
    "app.auth.checkingSession.session": "Sesión",
    "app.auth.checkingSession.signIn": "Iniciar sesión",
    "app.brand.name": "FidesLayer",
    "app.auth.magicLink.openInbox": "Abre tu bandeja de entrada",
    "app.auth.magicLink.send": "Enviarme un enlace de inicio de sesión",
    "app.auth.magicLink.sent":
      "Revisa tu correo. Abre el enlace de inicio de sesión en este navegador para continuar.",
  },
  he: {
    "app.auth.error.body":
      "לא הצלחנו לאמת את הכניסה שלך. יש להתנתק ולנסות שוב.",
    "app.auth.error.section": "שגיאה",
    "app.auth.error.status": "הכניסה לא הושלמה אצל ספק הזהות.",
    "app.auth.callback.detail":
      "אנחנו מאמתים את ההפעלה שלך באופן מאובטח ונעביר אותך לסביבת העבודה באופן אוטומטי.",
    "app.auth.callback.privacy":
      "קוד האימות ופרטי הכניסה שלך לעולם אינם מוצגים בדף הזה.",
    "app.auth.callback.step.establishSession": "יוצר הפעלה מאובטחת",
    "app.auth.callback.step.openWorkspace": "פותח את סביבת העבודה שלך",
    "app.auth.callback.step.verifyIdentity": "מאמת את הזהות שלך",
    "app.auth.callback.title": "מסיים את הכניסה שלך",
    "app.auth.checkingSession.progress": "התקדמות הכניסה",
    "app.auth.checkingSession.session": "הפעלה",
    "app.auth.checkingSession.signIn": "כניסה",
    "app.brand.name": "FidesLayer",
    "app.auth.magicLink.openInbox": "פתיחת תיבת הדואר",
    "app.auth.magicLink.send": "שליחת קישור כניסה באימייל",
    "app.auth.magicLink.sent":
      "יש לבדוק את האימייל. יש לפתוח את קישור הכניסה בדפדפן הזה כדי להמשיך.",
  },
  hi: {
    "app.auth.error.body":
      "हम आपके साइन-इन की पुष्टि नहीं कर सके। साइन आउट करें और फिर से प्रयास करें।",
    "app.auth.error.section": "त्रुटि",
    "app.auth.error.status": "पहचान प्रदाता पर साइन-इन पूरा नहीं हुआ।",
    "app.auth.callback.detail":
      "हम आपके सत्र की सुरक्षित रूप से पुष्टि कर रहे हैं और आपको अपने-आप आपके कार्यस्थान पर ले जाएंगे।",
    "app.auth.callback.privacy":
      "आपका सत्यापन कोड और साइन-इन विवरण इस पेज पर कभी नहीं दिखाए जाते।",
    "app.auth.callback.step.establishSession":
      "सुरक्षित सत्र स्थापित किया जा रहा है",
    "app.auth.callback.step.openWorkspace": "आपका कार्यस्थान खोला जा रहा है",
    "app.auth.callback.step.verifyIdentity": "आपकी पहचान की पुष्टि हो रही है",
    "app.auth.callback.title": "आपका साइन-इन पूरा हो रहा है",
    "app.auth.checkingSession.progress": "साइन-इन प्रगति",
    "app.auth.checkingSession.session": "सत्र",
    "app.auth.checkingSession.signIn": "साइन इन",
    "app.brand.name": "FidesLayer",
    "app.auth.magicLink.openInbox": "अपना इनबॉक्स खोलें",
    "app.auth.magicLink.send": "मुझे साइन-इन लिंक ईमेल करें",
    "app.auth.magicLink.sent":
      "अपना ईमेल देखें। जारी रखने के लिए साइन-इन लिंक इसी ब्राउज़र में खोलें।",
  },
} as const;

export type AuthCallbackTranslationKey =
  keyof (typeof AUTH_CALLBACK_TRANSLATIONS)["en"];

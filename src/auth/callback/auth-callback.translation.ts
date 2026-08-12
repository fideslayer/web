import { literal } from "../../type-assertions";
export const AUTH_CALLBACK_TRANSLATIONS = literal({
  en: {
    "app.auth.callback.detail":
      "We’re securely confirming your session and will take you to your workspace automatically.",
    "app.auth.callback.privacy":
      "Your verification code and sign-in details are never shown on this page.",
    "app.auth.callback.step.establishSession": "Establishing secure session",
    "app.auth.callback.step.openWorkspace": "Opening your workspace",
    "app.auth.callback.step.verifyIdentity": "Confirming your identity",
    "app.auth.callback.title": "Finishing your sign-in",
  },
  es: {
    "app.auth.callback.detail":
      "Estamos confirmando tu sesión de forma segura y te llevaremos a tu espacio de trabajo automáticamente.",
    "app.auth.callback.privacy":
      "Tu código de verificación y los datos de inicio de sesión nunca se muestran en esta página.",
    "app.auth.callback.step.establishSession":
      "Estableciendo una sesión segura",
    "app.auth.callback.step.openWorkspace": "Abriendo tu espacio de trabajo",
    "app.auth.callback.step.verifyIdentity": "Confirmando tu identidad",
    "app.auth.callback.title": "Finalizando tu inicio de sesión",
  },
  he: {
    "app.auth.callback.detail":
      "אנחנו מאמתים את ההפעלה שלך באופן מאובטח ונעביר אותך לסביבת העבודה באופן אוטומטי.",
    "app.auth.callback.privacy":
      "קוד האימות ופרטי הכניסה שלך לעולם אינם מוצגים בדף הזה.",
    "app.auth.callback.step.establishSession": "יוצר הפעלה מאובטחת",
    "app.auth.callback.step.openWorkspace": "פותח את סביבת העבודה שלך",
    "app.auth.callback.step.verifyIdentity": "מאמת את הזהות שלך",
    "app.auth.callback.title": "מסיים את הכניסה שלך",
  },
  hi: {
    "app.auth.callback.detail":
      "हम आपके सत्र की सुरक्षित रूप से पुष्टि कर रहे हैं और आपको अपने-आप आपके कार्यस्थान पर ले जाएंगे।",
    "app.auth.callback.privacy":
      "आपका सत्यापन कोड और साइन-इन विवरण इस पेज पर कभी नहीं दिखाए जाते।",
    "app.auth.callback.step.establishSession":
      "सुरक्षित सत्र स्थापित किया जा रहा है",
    "app.auth.callback.step.openWorkspace": "आपका कार्यस्थान खोला जा रहा है",
    "app.auth.callback.step.verifyIdentity": "आपकी पहचान की पुष्टि हो रही है",
    "app.auth.callback.title": "आपका साइन-इन पूरा हो रहा है",
  },
});

export type AuthCallbackTranslationKey =
  keyof (typeof AUTH_CALLBACK_TRANSLATIONS)["en"];
